import { defineMiddleware } from 'astro:middleware';
import { getDb } from './server/db';
import { SESSION_COOKIE, getSessionUser, pruneExpiredSessions } from './server/auth';

let lastPrune = 0;

export const onRequest = defineMiddleware(async (ctx, next) => {
  ctx.locals.accountsEnabled = false;
  ctx.locals.user = null;
  // Prerendered (static) pages never touch the database or cookies.
  if (ctx.isPrerendered) return next();

  const db = getDb();
  ctx.locals.accountsEnabled = db !== null;
  if (db) {
    const token = ctx.cookies.get(SESSION_COOKIE)?.value;
    if (token) ctx.locals.user = getSessionUser(token);
    if (Date.now() - lastPrune > 3_600_000) {
      lastPrune = Date.now();
      pruneExpiredSessions();
    }
  }

  const res = await next();
  try {
    // Account pages are personal: never cache them, and never frame them.
    res.headers.set('Cache-Control', 'private, no-store');
    res.headers.set('X-Frame-Options', 'DENY');
    res.headers.set('Referrer-Policy', 'same-origin');
    res.headers.set('X-Content-Type-Options', 'nosniff');
  } catch {
    /* immutable headers (e.g. some redirects) */
  }
  return res;
});
