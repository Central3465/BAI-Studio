import type { AstroGlobal } from 'astro';

/** For admin pages: returns a Response to short-circuit with, or null when allowed. */
export function requireAdmin(Astro: AstroGlobal): Response | null {
  const { accountsEnabled, user } = Astro.locals;
  if (!accountsEnabled) return null; // layout renders the "unavailable" state
  if (!user) return Astro.redirect(`/account/sign-in?next=${encodeURIComponent(Astro.url.pathname)}`, 303);
  if (user.role !== 'admin') return new Response(null, { status: 404 });
  return null;
}
