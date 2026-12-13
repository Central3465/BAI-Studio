import type { APIRoute } from 'astro';
export const prerender = false;

/** Lets static pages discover whether accounts are available and who is signed in. */
export const GET: APIRoute = ({ locals }) =>
  Response.json({
    enabled: locals.accountsEnabled,
    user: locals.user ? { name: locals.user.name, role: locals.user.role, staff: locals.user.staff } : null,
  });
