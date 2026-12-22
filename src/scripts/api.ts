import type { PatchNote } from '../data/patchNotes';

/**
 * Fetch helper for static pages that enhance themselves with server data.
 * `unavailable` means there is no server or accounts are disabled (404/503):
 * pages should silently keep their static content. `error` is a real failure.
 */
export type ApiResult<T> = { status: 'ok'; data: T } | { status: 'unavailable' } | { status: 'error' };

export async function getJson<T>(url: string, timeoutMs = 8000): Promise<ApiResult<T>> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { credentials: 'same-origin', headers: { Accept: 'application/json' }, signal: ctrl.signal });
    if (res.status === 404 || res.status === 503 || res.status === 405) return { status: 'unavailable' };
    if (!res.ok || !(res.headers.get('content-type') ?? '').includes('application/json')) {
      return { status: res.ok ? 'unavailable' : 'error' };
    }
    return { status: 'ok', data: (await res.json()) as T };
  } catch {
    return { status: 'error' };
  } finally {
    clearTimeout(timer);
  }
}

export const esc = (s: unknown) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export const formatDate = (d: string) =>
  new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export type ApiPost = { title: string; summary: string; category: string; product: string | null; date: string; url: string };

/** Same markup as NewsCard.astro (its styles are global). */
export const newsCardHtml = (p: ApiPost) => `
  <article class="card card--link news-card">
    <div class="news-card__meta">
      <span class="badge badge--plain">${esc(p.category)}</span>
      <time datetime="${esc(p.date)}">${esc(formatDate(p.date))}</time>
    </div>
    <h3><a class="card__link" href="${esc(p.url)}">${esc(p.title)}</a></h3>
    <p>${esc(p.summary)}</p>
  </article>`;

let session: Promise<ApiResult<{ enabled: boolean; user: { name: string; role: string; staff: boolean } | null }>> | undefined;
export const getSession = () => (session ??= getJson('/api/session'));

/** Shared by PatchNotes.astro at build time and its client script. */
export const patchNoteHtml = (n: PatchNote) => `
  <div class="patch__head">
    <span class="badge badge--plain mono">v${esc(n.version)}</span>
    <time class="mono small muted" datetime="${esc(n.date)}">${esc(formatDate(n.date))}</time>
  </div>
  <h4>${esc(n.title)}</h4>
  <ul class="patch__changes" role="list">
    ${n.changes.map((c) => `<li><span class="patch__kind patch__kind--${esc(c.kind.toLowerCase())}">${esc(c.kind)}</span> ${esc(c.text)}</li>`).join('')}
  </ul>`;
