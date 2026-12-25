/**
 * Two-factor authentication: an authenticator app, codes by email, or both.
 *
 * After a correct password, accounts with 2FA get a short-lived challenge cookie instead
 * of a session. The session is created only once the challenge is completed.
 */
import crypto from 'node:crypto';
import type { AstroCookies } from 'astro';
import qrcode from 'qrcode-generator';
import { site } from '../data/site';
import { rateLimited, sha256 } from './auth';
import { getDb, tx } from './db';
import { sendTwoFactorChanged, sendVerificationCode } from './mail';
import { matchTotp, newTotpSecret, totpUri } from './totp';

export const CHALLENGE_COOKIE = 'bai_2fa';
const CHALLENGE_MINUTES = 10;
const CODE_MINUTES = 10;
const SETUP_MINUTES = 15;

export type Method = 'app' | 'email';
export const isMethod = (m: unknown): m is Method => m === 'app' || m === 'email';
const METHOD_LABELS: Record<Method, string> = { app: 'Authenticator app', email: 'Email code' };

const inMinutes = (n: number) => new Date(Date.now() + n * 60_000);

/** The methods an account has turned on, preferred first. */
export function twoFactorMethods(userId: number): Method[] {
  const row = getDb()!.prepare('SELECT totp_secret, email_2fa FROM users WHERE id = ?').get(userId) as
    | { totp_secret: string | null; email_2fa: number }
    | undefined;
  return [...(row?.totp_secret ? (['app'] as const) : []), ...(row?.email_2fa ? (['email'] as const) : [])];
}

// ---------- Pending codes and secrets (one per account and purpose) ----------
type Purpose = 'sign-in' | 'setup-email' | 'setup-app';

function putPending(userId: number, purpose: Purpose, value: string, minutes: number) {
  getDb()!
    .prepare('INSERT OR REPLACE INTO two_factor_pending (user_id, purpose, value, expires_at) VALUES (?, ?, ?, ?)')
    .run(userId, purpose, value, inMinutes(minutes).toISOString());
}

function getPending(userId: number, purpose: Purpose): string | null {
  const row = getDb()!
    .prepare('SELECT value FROM two_factor_pending WHERE user_id = ? AND purpose = ? AND expires_at > ?')
    .get(userId, purpose, new Date().toISOString()) as { value: string } | undefined;
  return row?.value ?? null;
}

const clearPending = (userId: number, purpose: Purpose) =>
  getDb()!.prepare('DELETE FROM two_factor_pending WHERE user_id = ? AND purpose = ?').run(userId, purpose);

/** Emails a new code, replacing any earlier one. Returns false if too many were sent recently. */
export function sendEmailCode(userId: number, purpose: 'sign-in' | 'setup-email'): boolean {
  if (rateLimited(`2fa-send:${userId}`, 5)) return false;
  const { email } = getDb()!.prepare('SELECT email FROM users WHERE id = ?').get(userId) as { email: string };
  const code = String(crypto.randomInt(1_000_000)).padStart(6, '0');
  putPending(userId, purpose, sha256(code), CODE_MINUTES);
  sendVerificationCode(email, code, CODE_MINUTES);
  return true;
}

/** Checks an emailed code and uses it up. */
function takeEmailCode(userId: number, purpose: 'sign-in' | 'setup-email', code: string): boolean {
  const expected = getPending(userId, purpose);
  if (!expected || !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sha256(code)))) return false;
  clearPending(userId, purpose);
  return true;
}

/** Checks an authenticator code against the account, refusing one that has already been used. */
function takeAppCode(userId: number, code: string): boolean {
  const db = getDb()!;
  const row = db.prepare('SELECT totp_secret, totp_last_step FROM users WHERE id = ?').get(userId) as
    | { totp_secret: string | null; totp_last_step: number }
    | undefined;
  const step = row?.totp_secret ? matchTotp(row.totp_secret, code) : null;
  if (step === null || step <= row!.totp_last_step) return false;
  db.prepare('UPDATE users SET totp_last_step = ? WHERE id = ?').run(step, userId);
  return true;
}

export type CheckResult = 'ok' | 'wrong' | 'limited';

// ---------- Signing in ----------
export function startChallenge(userId: number, cookies: AstroCookies, secure: boolean) {
  const token = crypto.randomBytes(32).toString('base64url');
  const expires = inMinutes(CHALLENGE_MINUTES);
  getDb()!.prepare('INSERT INTO two_factor_challenges (id, user_id, expires_at) VALUES (?, ?, ?)').run(sha256(token), userId, expires.toISOString());
  cookies.set(CHALLENGE_COOKIE, token, { path: '/', httpOnly: true, sameSite: 'lax', secure, expires });
}

/** The account that has passed the password step in this browser, if any. */
export function challengeUser(cookies: AstroCookies): { id: number; email: string } | null {
  const token = cookies.get(CHALLENGE_COOKIE)?.value;
  if (!token) return null;
  const row = getDb()!
    .prepare('SELECT u.id, u.email FROM two_factor_challenges c JOIN users u ON u.id = c.user_id WHERE c.id = ? AND c.expires_at > ?')
    .get(sha256(token), new Date().toISOString()) as { id: number; email: string } | undefined;
  return row ?? null;
}

export function endChallenge(cookies: AstroCookies) {
  const token = cookies.get(CHALLENGE_COOKIE)?.value;
  if (token) getDb()!.prepare('DELETE FROM two_factor_challenges WHERE id = ?').run(sha256(token));
  cookies.delete(CHALLENGE_COOKIE, { path: '/' });
}

/** The limit is per account, not per connection, so guesses can't be spread over many addresses. */
export function checkSignInCode(userId: number, method: Method, code: string): CheckResult {
  if (rateLimited(`2fa-check:${userId}`)) return 'limited';
  if (!twoFactorMethods(userId).includes(method)) return 'wrong';
  return (method === 'app' ? takeAppCode(userId, code) : takeEmailCode(userId, 'sign-in', code)) ? 'ok' : 'wrong';
}

// ---------- Turning methods on and off ----------
export const startAppSetup = (userId: number) => putPending(userId, 'setup-app', newTotpSecret(), SETUP_MINUTES);

/** The QR code and key for an authenticator app being set up, or null if there is none or it expired. */
export function appSetup(userId: number, email: string): { secret: string; size: number; path: string } | null {
  const secret = getPending(userId, 'setup-app');
  if (!secret) return null;
  const qr = qrcode(0, 'M');
  qr.addData(totpUri(secret, email, site.name));
  qr.make();
  const count = qr.getModuleCount();
  const quiet = 4; // the blank border that scanners need
  let path = '';
  for (let y = 0; y < count; y++) for (let x = 0; x < count; x++) if (qr.isDark(y, x)) path += `M${x + quiet} ${y + quiet}h1v1h-1z`;
  return { secret, size: count + quiet * 2, path };
}

export const emailSetupPending = (userId: number) => getPending(userId, 'setup-email') !== null;

/** Turns a method on once the person has proved that it works for them. */
export function confirmSetup(userId: number, method: Method, code: string): CheckResult {
  if (rateLimited(`2fa-setup:${userId}`)) return 'limited';
  const db = getDb()!;
  if (method === 'app') {
    const secret = getPending(userId, 'setup-app');
    const step = secret ? matchTotp(secret, code) : null;
    if (step === null) return 'wrong';
    db.prepare('UPDATE users SET totp_secret = ?, totp_last_step = ? WHERE id = ?').run(secret, step, userId);
    clearPending(userId, 'setup-app');
  } else {
    if (!takeEmailCode(userId, 'setup-email', code)) return 'wrong';
    db.prepare('UPDATE users SET email_2fa = 1 WHERE id = ?').run(userId);
  }
  notifyChange(userId, `${METHOD_LABELS[method]} two-factor authentication was turned on`);
  return 'ok';
}

export function turnOff(userId: number, method: Method) {
  getDb()!
    .prepare(method === 'app' ? 'UPDATE users SET totp_secret = NULL, totp_last_step = 0 WHERE id = ?' : 'UPDATE users SET email_2fa = 0 WHERE id = ?')
    .run(userId);
  notifyChange(userId, `${METHOD_LABELS[method]} two-factor authentication was turned off`);
}

/** For administrators helping someone who has lost access to their codes. */
export function resetTwoFactor(userId: number) {
  const db = getDb()!;
  tx(db, () => {
    db.prepare('UPDATE users SET totp_secret = NULL, totp_last_step = 0, email_2fa = 0 WHERE id = ?').run(userId);
    db.prepare('DELETE FROM two_factor_pending WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM two_factor_challenges WHERE user_id = ?').run(userId);
  });
  notifyChange(userId, 'Two-factor authentication was turned off by an administrator');
}

function notifyChange(userId: number, what: string) {
  sendTwoFactorChanged((getDb()!.prepare('SELECT email FROM users WHERE id = ?').get(userId) as { email: string }).email, what);
}
