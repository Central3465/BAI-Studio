import type { APIRoute } from 'astro';
import { listPostings, postingToPublic } from '../../server/content';
export const prerender = false;

/** Open postings created by admins, merged into the static careers page by client script. */
export const GET: APIRoute = ({ locals }) => {
  if (!locals.accountsEnabled) return Response.json({ postings: [] }, { status: 503 });
  return Response.json({ postings: listPostings().map(postingToPublic) });
};
