import type { APIRoute } from 'astro';
import { destroySession } from '../../server/auth';
export const prerender = false;

export const POST: APIRoute = ({ cookies, locals, redirect }) => {
  if (locals.accountsEnabled) destroySession(cookies);
  return redirect('/', 303);
};
