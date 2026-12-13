import type { APIRoute } from 'astro';
import { getAttachment } from '../../../server/attachments';
import { getRequest, canView } from '../../../server/requests';
export const prerender = false;

/** Download an attachment. Only people who can view its request may fetch it. */
export const GET: APIRoute = ({ params, locals }) => {
  const { accountsEnabled, user } = locals;
  const id = Number(params.id);
  if (!accountsEnabled || !user || !Number.isInteger(id)) return new Response(null, { status: 404 });
  const att = getAttachment(id);
  const req = att && getRequest(att.request_id);
  if (!att || !req || !canView(user, req)) return new Response(null, { status: 404 });
  return new Response(Buffer.from(att.data), {
    headers: {
      'Content-Type': att.mime,
      'Content-Length': String(att.data.length),
      'Content-Disposition': `attachment; filename="${att.filename.replace(/"/g, '')}"; filename*=UTF-8''${encodeURIComponent(att.filename)}`,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'private, no-store',
      'Content-Security-Policy': "default-src 'none'; sandbox",
    },
  });
};
