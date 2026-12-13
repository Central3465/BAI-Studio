import crypto from 'node:crypto';
import type { AstroCookies } from 'astro';
import { getDb } from './db';
import { isStaff, type Role } from './roles';

export const SESSION_COOKIE = 'bai_session';
const SESSION_DAYS = 30;

export type SessionUser = { id: number; email: string; name: string; role: Role; staff: boolean; banned: boolean };

// ---------- Passwords (scrypt, from node:crypto) ----------
const N = 16384, R = 8, P = 1, KEYLEN = 64;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, KEYLEN, { N, r: R, p: P });
  return `scrypt$${N}$${salt.toString('base64')}$${hash.toString('base64')}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [alg, n, saltB64, hashB64] = stored.split('$');
  if (alg !== 'scrypt' || !saltB64 || !hashB64) return false;
  const expected = Buffer.from(hashB64, 'base64');
  const actual = crypto.scryptSync(password, Buffer.from(saltB64, 'base64'), expected.length, { N: Number(n), r: R, p: P });
  return crypto.timingSafeEqual(expected, actual);
}

// A fixed hash to compare against when an email is unknown, so timing doesn't reveal which emails exist.
let dummyHash: string | undefined;
const DUMMY_HASH = () => (dummyHash ??= hashPassword(crypto.randomBytes(16).toString('hex')));

// ---------- Sessions ----------
const sha256 = (s: string) => crypto.createHash('sha256').update(s).digest('hex');

export function createSession(userId: number, cookies: AstroCookies, secure: boolean) {
  const db = getDb()!;
  const token = crypto.randomBytes(32).toString('base64url');
  const expires = new Date(Date.now() + SESSION_DAYS * 864e5);
  db.prepare('INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)').run(sha256(token), userId, expires.toISOString());
  cookies.set(SESSION_COOKIE, token, { path: '/', httpOnly: true, sameSite: 'lax', secure, expires });
}

export function getSessionUser(token: string): SessionUser | null {
  const db = getDb();
  if (!db) return null;
  const row = db
    .prepare(
      `SELECT u.id, u.email, u.name, u.role, u.banned_at, s.expires_at FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id = ?`
    )
    .get(sha256(token)) as { id: number; email: string; name: string; role: Role; banned_at: string | null; expires_at: string } | undefined;
  if (!row) return null;
  if (new Date(row.expires_at) < new Date()) {
    db.prepare('DELETE FROM sessions WHERE id = ?').run(sha256(token));
    return null;
  }
  return { id: row.id, email: row.email, name: row.name, role: row.role, staff: isStaff(row.role), banned: row.banned_at !== null };
}

export function destroySession(cookies: AstroCookies) {
  const token = cookies.get(SESSION_COOKIE)?.value;
  if (token) getDb()?.prepare('DELETE FROM sessions WHERE id = ?').run(sha256(token));
  cookies.delete(SESSION_COOKIE, { path: '/' });
}

export function pruneExpiredSessions() {
  getDb()?.prepare("DELETE FROM sessions WHERE expires_at < ?").run(new Date().toISOString());
}

// ---------- Accounts ----------
/** Emails listed in ADMIN_EMAILS (comma-separated) become administrators. */
const adminEmails = () =>
  (process.env.ADMIN_EMAILS ?? '').split(',').map((e) => e.trim().toLowerCase()).filter(Boolean);

export function registerUser(name: string, email: string, password: string): { id: number } | { error: string } {
  const db = getDb()!;
  if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(email)) {
    return { error: 'An account with that email address already exists.' };
  }
  const role = adminEmails().includes(email.toLowerCase()) ? 'admin' : 'user';
  const res = db.prepare('INSERT INTO users (email, name, password_hash, role) VALUES (?, ?, ?, ?)').run(email, name, hashPassword(password), role);
  return { id: Number(res.lastInsertRowid) };
}

export function authenticate(email: string, password: string): number | null {
  const db = getDb()!;
  const row = db.prepare('SELECT id, password_hash, role FROM users WHERE email = ?').get(email) as
    | { id: number; password_hash: string; role: string }
    | undefined;
  if (!row) {
    verifyPassword(password, DUMMY_HASH());
    return null;
  }
  if (!verifyPassword(password, row.password_hash)) return null;
  if (row.role === 'user' && adminEmails().includes(email.toLowerCase())) {
    db.prepare("UPDATE users SET role = 'admin' WHERE id = ?").run(row.id);
  }
  return row.id;
}

// ---------- Rate limiting (in-memory, per IP + action) ----------
const attempts = new Map<string, { count: number; reset: number }>();
export function rateLimited(key: string, max = 10, windowMs = 15 * 60_000): boolean {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.reset < now) {
    attempts.set(key, { count: 1, reset: now + windowMs });
    if (attempts.size > 5000) for (const [k, v] of attempts) if (v.reset < now) attempts.delete(k);
    return false;
  }
  entry.count++;
  return entry.count > max;
}

/** Only allow same-site relative redirect targets. */
export function safeNext(next: string | null | undefined, fallback = '/account'): string {
  return next && next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/\\') ? next : fallback;
}
