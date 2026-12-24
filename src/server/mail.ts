/**
 * Outgoing email over SMTP. Enabled only when SMTP_URL and MAIL_FROM are set;
 * without them the site works as before and sends nothing.
 */
import nodemailer, { type Transporter } from 'nodemailer';
import { site } from '../data/site';
import { getDb } from './db';
import { STATUSES, type Status } from './roles';

let transport: Transporter | undefined;

export const emailEnabled = () => Boolean(process.env.SMTP_URL?.trim() && process.env.MAIL_FROM?.trim());

/** Links use a configured address, never the request's Host header, which a sender could forge. */
const link = (path: string) => new URL(path, process.env.SITE_URL?.trim() || site.url).toString();

/** Sends in the background: pages never wait for, or fail because of, the mail server. */
function send(to: string, subject: string, paragraphs: string[]) {
  if (!emailEnabled()) return;
  transport ??= nodemailer.createTransport(process.env.SMTP_URL!.trim());
  transport
    .sendMail({ from: process.env.MAIL_FROM, to, subject, text: [...paragraphs, site.name].join('\n\n') })
    .catch((err: Error) => console.error('[mail] Could not send email:', err.message));
}

export function sendPasswordReset(to: string, token: string) {
  send(to, `Reset your ${site.name} password`, [
    `Someone asked to reset the password for your ${site.name} account. To choose a new password, open this link within one hour:`,
    link(`/account/reset?token=${token}`),
    'If this wasn’t you, ignore this email. Your password won’t change.',
  ]);
}

export function sendPasswordChanged(to: string) {
  send(to, `Your ${site.name} password was changed`, [
    `The password for your ${site.name} account was just changed, and you have been signed out everywhere.`,
    `If this wasn’t you, reset it now: ${link('/account/forgot')}`,
  ]);
}

export function sendVerificationCode(to: string, code: string, minutes: number) {
  send(to, `Your ${site.name} verification code`, [
    `Your verification code is ${code}. It works once, for ${minutes} minutes.`,
    `Don’t share this code with anyone. ${site.name} will never ask you for it.`,
    `If you didn’t ask for this code, someone may know your password. Change it now: ${link('/account/forgot')}`,
  ]);
}

export function sendTwoFactorChanged(to: string, what: string) {
  send(to, `Security change to your ${site.name} account`, [
    `${what} for your ${site.name} account.`,
    `If you didn’t expect this, reset your password now: ${link('/account/forgot')}`,
  ]);
}

/** Tell the requester about a staff reply or status change, without including the message itself. */
export function notifyRequester(request: { id: number; user_id: number }, change: { reply: true } | { status: Status }) {
  const user = getDb()!.prepare('SELECT email, notify_email FROM users WHERE id = ?').get(request.user_id) as
    | { email: string; notify_email: number }
    | undefined;
  if (!user?.notify_email) return;
  const reply = 'reply' in change;
  send(user.email, reply ? `New reply to your request #${request.id}` : `Update on your request #${request.id}`, [
    reply ? `Our team has replied to your request #${request.id}.` : `Your request #${request.id} is now marked “${STATUSES[change.status]}”.`,
    `View it in your account: ${link(`/account/requests/${request.id}`)}`,
    'You can turn these emails off in your account settings.',
  ]);
}
