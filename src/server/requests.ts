import { getDb, tx } from './db';
import type { SessionUser } from './auth';
import { teamFor, type Category, type Status } from './roles';
import type { Attachment } from './attachments';

export type RequestRow = {
  id: number;
  user_id: number;
  category: Category;
  product: string | null;
  team: string;
  subject: string;
  status: Status;
  posting_id: number | null;
  created_at: string;
  updated_at: string;
  requester_name?: string;
  requester_email?: string;
  posting_title?: string | null;
  message_count?: number;
};

export type MessageRow = {
  id: number;
  author_id: number | null;
  author_name: string | null;
  from_staff: number;
  body: string;
  created_at: string;
};

const now = () => new Date().toISOString();

export function createRequest(
  user: SessionUser,
  input: { category: Category; product?: string | null; subject: string; body: string; postingId?: number | null },
  attachment?: Attachment
): number {
  if (user.banned) throw new Error('Banned accounts cannot submit requests.');
  const db = getDb()!;
  return tx(db, () => {
    const t = now();
    const res = db
      .prepare(
        `INSERT INTO requests (user_id, category, product, team, subject, posting_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(user.id, input.category, input.product ?? null, teamFor(input.category, input.product), input.subject, input.postingId ?? null, t, t);
    const id = Number(res.lastInsertRowid);
    db.prepare('INSERT INTO messages (request_id, author_id, from_staff, body, created_at) VALUES (?, ?, 0, ?, ?)').run(id, user.id, input.body, t);
    if (attachment) {
      db.prepare('INSERT INTO attachments (request_id, kind, filename, mime, size, data, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .run(id, 'cv', attachment.filename, attachment.mime, attachment.data.length, attachment.data, t);
    }
    return id;
  });
}

const BASE = `
  SELECT r.*, u.name AS requester_name, u.email AS requester_email, p.title AS posting_title,
         (SELECT COUNT(*) FROM messages m WHERE m.request_id = r.id) AS message_count
  FROM requests r
  JOIN users u ON u.id = r.user_id
  LEFT JOIN postings p ON p.id = r.posting_id`;

export function listOwnRequests(userId: number): RequestRow[] {
  return getDb()!.prepare(`${BASE} WHERE r.user_id = ? ORDER BY r.updated_at DESC`).all(userId) as RequestRow[];
}

/** Requests a staff member can see: all for admins, otherwise their team's. */
export function listTeamRequests(user: SessionUser, status?: string): RequestRow[] {
  const where: string[] = [];
  const args: (string | number)[] = [];
  if (user.role !== 'admin') {
    where.push('r.team = ?');
    args.push(user.role);
  }
  if (status === 'active') where.push("r.status IN ('open','in_progress','awaiting_user')");
  else if (status) {
    where.push('r.status = ?');
    args.push(status);
  }
  const sql = `${BASE} ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY CASE r.status WHEN 'open' THEN 0 WHEN 'in_progress' THEN 1 WHEN 'awaiting_user' THEN 2 ELSE 3 END, r.updated_at DESC LIMIT 500`;
  return getDb()!.prepare(sql).all(...args) as RequestRow[];
}

export function getRequest(id: number): RequestRow | undefined {
  return getDb()!.prepare(`${BASE} WHERE r.id = ?`).get(id) as RequestRow | undefined;
}

export const isRequester = (user: SessionUser, r: RequestRow) => r.user_id === user.id;
export const canHandle = (user: SessionUser, r: RequestRow) => user.role === 'admin' || (user.staff && r.team === user.role);
export const canView = (user: SessionUser, r: RequestRow) => isRequester(user, r) || canHandle(user, r);

export function getMessages(requestId: number): MessageRow[] {
  return getDb()!
    .prepare(
      `SELECT m.id, m.author_id, u.name AS author_name, m.from_staff, m.body, m.created_at
       FROM messages m LEFT JOIN users u ON u.id = m.author_id WHERE m.request_id = ? ORDER BY m.created_at, m.id`
    )
    .all(requestId) as MessageRow[];
}

/** Add a reply. Staff replies may set a status; requester replies reopen the request. */
export function addReply(user: SessionUser, r: RequestRow, body: string, asStaff: boolean, status?: Status) {
  if (user.banned && !asStaff) throw new Error('Banned accounts cannot reply to requests.');
  const db = getDb()!;
  tx(db, () => {
    const t = now();
    db.prepare('INSERT INTO messages (request_id, author_id, from_staff, body, created_at) VALUES (?, ?, ?, ?, ?)').run(r.id, user.id, asStaff ? 1 : 0, body, t);
    const next: Status = asStaff ? (status ?? 'awaiting_user') : r.status === 'closed' ? 'closed' : 'open';
    db.prepare('UPDATE requests SET status = ?, updated_at = ? WHERE id = ?').run(next, t, r.id);
  });
}

export function setStatus(id: number, status: Status) {
  getDb()!.prepare('UPDATE requests SET status = ?, updated_at = ? WHERE id = ?').run(status, now(), id);
}

export function teamCounts(user: SessionUser): Record<string, number> {
  const rows = getDb()!
    .prepare(`SELECT status, COUNT(*) AS n FROM requests ${user.role === 'admin' ? '' : 'WHERE team = ?'} GROUP BY status`)
    .all(...(user.role === 'admin' ? [] : [user.role])) as { status: string; n: number }[];
  return Object.fromEntries(rows.map((r) => [r.status, r.n]));
}
