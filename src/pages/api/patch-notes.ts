import type { APIRoute } from 'astro';
import { publishedPatchNotes } from '../../server/patchNotes';
export const prerender = false;

/** Published patch notes for one game, merged into its static page by client script. */
export const GET: APIRoute = ({ locals, url }) => {
  if (!locals.accountsEnabled) return Response.json({ notes: [] }, { status: 503 });
  return Response.json({ notes: publishedPatchNotes(url.searchParams.get('product') ?? '') });
};
