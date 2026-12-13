import type { APIRoute } from 'astro';
import { listPosts } from '../../server/content';
export const prerender = false;

/** Published admin-written posts, merged into the static newsroom by client script. */
export const GET: APIRoute = ({ locals }) => {
  if (!locals.accountsEnabled) return Response.json({ posts: [] }, { status: 503 });
  const posts = listPosts().map((p) => ({
    title: p.title,
    summary: p.summary,
    category: p.category,
    product: p.product,
    date: p.published_at ?? p.created_at,
    url: `/news/post/${p.slug}`,
  }));
  return Response.json({ posts });
};
