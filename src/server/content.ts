/** Admin-managed news posts and career postings stored in SQLite. */
import { getDb } from './db';

export type PostRow = {
  id: number;
  slug: string;
  title: string;
  summary: string;
  body: string;
  category: string;
  product: string | null;
  published: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  author_name?: string | null;
};

export type PostingRow = {
  id: number;
  title: string;
  department: string;
  team: string | null;
  type: string;
  location: string;
  summary: string;
  responsibilities: string;
  requirements: string;
  closing_date: string | null;
  status: 'open' | 'closed';
  created_at: string;
  updated_at: string;
};

const now = () => new Date().toISOString();

export const slugify = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'post';

function uniqueSlug(base: string, ignoreId?: number) {
  const db = getDb()!;
  let slug = base;
  for (let i = 2; db.prepare('SELECT 1 FROM posts WHERE slug = ? AND id IS NOT ?').get(slug, ignoreId ?? null); i++) slug = `${base}-${i}`;
  return slug;
}

// ---------- Posts ----------
export type PostInput = { title: string; summary: string; body: string; category: string; product: string | null; published: boolean };

export function listPosts(includeDrafts = false): PostRow[] {
  return getDb()!
    .prepare(
      `SELECT p.*, u.name AS author_name FROM posts p LEFT JOIN users u ON u.id = p.author_id
       ${includeDrafts ? '' : 'WHERE p.published = 1'} ORDER BY COALESCE(p.published_at, p.created_at) DESC`
    )
    .all() as PostRow[];
}

export const getPost = (id: number) => getDb()!.prepare('SELECT * FROM posts WHERE id = ?').get(id) as PostRow | undefined;
export const getPostBySlug = (slug: string) =>
  getDb()!.prepare('SELECT p.*, u.name AS author_name FROM posts p LEFT JOIN users u ON u.id = p.author_id WHERE slug = ?').get(slug) as PostRow | undefined;

export function createPost(input: PostInput, authorId: number): PostRow {
  const t = now();
  const slug = uniqueSlug(slugify(input.title));
  const res = getDb()!
    .prepare(
      `INSERT INTO posts (slug, title, summary, body, category, product, published, published_at, author_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(slug, input.title, input.summary, input.body, input.category, input.product, input.published ? 1 : 0, input.published ? t : null, authorId, t, t);
  return getPost(Number(res.lastInsertRowid))!;
}

export function updatePost(id: number, input: PostInput) {
  const existing = getPost(id);
  if (!existing) return;
  const t = now();
  const publishedAt = input.published ? existing.published_at ?? t : existing.published_at;
  getDb()!
    .prepare(`UPDATE posts SET title = ?, summary = ?, body = ?, category = ?, product = ?, published = ?, published_at = ?, updated_at = ? WHERE id = ?`)
    .run(input.title, input.summary, input.body, input.category, input.product, input.published ? 1 : 0, publishedAt, t, id);
}

export const deletePost = (id: number) => getDb()!.prepare('DELETE FROM posts WHERE id = ?').run(id);

// ---------- Postings ----------
export type PostingInput = Omit<PostingRow, 'id' | 'status' | 'created_at' | 'updated_at'>;

export function listPostings(openOnly = true): PostingRow[] {
  const today = new Date().toISOString().slice(0, 10);
  return getDb()!
    .prepare(
      openOnly
        ? `SELECT * FROM postings WHERE status = 'open' AND (closing_date IS NULL OR closing_date >= ?) ORDER BY created_at DESC`
        : `SELECT * FROM postings ORDER BY status = 'closed', created_at DESC`
    )
    .all(...(openOnly ? [today] : [])) as PostingRow[];
}

export const getPosting = (id: number) => getDb()!.prepare('SELECT * FROM postings WHERE id = ?').get(id) as PostingRow | undefined;

export const isPostingOpen = (p: PostingRow) =>
  p.status === 'open' && (!p.closing_date || p.closing_date >= new Date().toISOString().slice(0, 10));

export function createPosting(input: PostingInput, userId: number): number {
  const t = now();
  const res = getDb()!
    .prepare(
      `INSERT INTO postings (title, department, team, type, location, summary, responsibilities, requirements, closing_date, created_by, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(input.title, input.department, input.team, input.type, input.location, input.summary, input.responsibilities, input.requirements, input.closing_date, userId, t, t);
  return Number(res.lastInsertRowid);
}

export function updatePosting(id: number, input: PostingInput) {
  getDb()!
    .prepare(
      `UPDATE postings SET title = ?, department = ?, team = ?, type = ?, location = ?, summary = ?, responsibilities = ?, requirements = ?, closing_date = ?, updated_at = ? WHERE id = ?`
    )
    .run(input.title, input.department, input.team, input.type, input.location, input.summary, input.responsibilities, input.requirements, input.closing_date, now(), id);
}

export const setPostingStatus = (id: number, status: 'open' | 'closed') =>
  getDb()!.prepare('UPDATE postings SET status = ?, updated_at = ? WHERE id = ?').run(status, now(), id);

export const deletePosting = (id: number) => getDb()!.prepare('DELETE FROM postings WHERE id = ?').run(id);

export const lines = (s: string) => s.split('\n').map((l) => l.replace(/^[-*•]\s*/, '').trim()).filter(Boolean);

/** Public JSON shape for postings (also used by the careers page script). */
export const postingToPublic = (p: PostingRow) => ({
  id: `db-${p.id}`,
  title: p.title,
  department: p.department,
  team: p.team ?? undefined,
  type: p.type,
  location: p.location,
  summary: p.summary,
  responsibilities: lines(p.responsibilities),
  requirements: lines(p.requirements),
  closingDate: p.closing_date ?? undefined,
  applyUrl: `/account/apply/${p.id}`,
});
