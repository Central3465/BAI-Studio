/**
 * SQLite database (Node's built-in `node:sqlite`, no native dependency).
 *
 * Accounts and every server feature are enabled only when DATABASE_URL is set,
 * e.g. DATABASE_URL=file:./data/bai.db. Without it, getDb() returns null and the
 * public site keeps working as a static site.
 */
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

let db: DatabaseSync | null | undefined;

/** Resolve DATABASE_URL (file:…, sqlite:… or a bare path) to a filesystem path. */
export function databasePath(url = process.env.DATABASE_URL): string | null {
  const raw = url?.trim();
  if (!raw) return null;
  return raw.replace(/^sqlite:(\/\/)?/, '').replace(/^file:(\/\/)?/, '') || null;
}

const MIGRATIONS: string[] = [
  // v1 — initial schema
  `
  CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE sessions (
    id TEXT PRIMARY KEY,                 -- SHA-256 of the cookie token
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX sessions_user ON sessions(user_id);

  CREATE TABLE postings (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    department TEXT NOT NULL,
    team TEXT,
    type TEXT NOT NULL,
    location TEXT NOT NULL,
    summary TEXT NOT NULL,
    responsibilities TEXT NOT NULL DEFAULT '',
    requirements TEXT NOT NULL DEFAULT '',
    closing_date TEXT,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','closed')),
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE requests (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category TEXT NOT NULL,
    product TEXT,
    team TEXT NOT NULL,
    subject TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open',
    posting_id INTEGER REFERENCES postings(id) ON DELETE SET NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX requests_user ON requests(user_id);
  CREATE INDEX requests_team ON requests(team, status);

  CREATE TABLE messages (
    id INTEGER PRIMARY KEY,
    request_id INTEGER NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
    author_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    from_staff INTEGER NOT NULL DEFAULT 0,
    body TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX messages_request ON messages(request_id);

  CREATE TABLE posts (
    id INTEGER PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    body TEXT NOT NULL,
    category TEXT NOT NULL,
    product TEXT,
    published INTEGER NOT NULL DEFAULT 0,
    published_at TEXT,
    author_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  `,
  // v2 — account bans and file attachments (CVs)
  `
  ALTER TABLE users ADD COLUMN banned_at TEXT;
  ALTER TABLE users ADD COLUMN ban_reason TEXT;

  CREATE TABLE attachments (
    id INTEGER PRIMARY KEY,
    request_id INTEGER NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
    kind TEXT NOT NULL DEFAULT 'cv',
    filename TEXT NOT NULL,
    mime TEXT NOT NULL,
    size INTEGER NOT NULL,
    data BLOB NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX attachments_request ON attachments(request_id);
  `,
  // v3 — Glowroot Hollow renamed to Glow
  `
  UPDATE users SET role = 'glow' WHERE role = 'glowroot-hollow';
  UPDATE requests SET product = 'glow' WHERE product = 'glowroot-hollow';
  UPDATE requests SET team = 'glow' WHERE team = 'glowroot-hollow';
  UPDATE postings SET team = REPLACE(team, 'Glowroot Hollow', 'Glow') WHERE team LIKE '%Glowroot Hollow%';
  UPDATE posts SET product = 'glow' WHERE product = 'glowroot-hollow';
  `,
  // v4 — email preferences, password resets and game patch notes
  `
  ALTER TABLE users ADD COLUMN notify_email INTEGER NOT NULL DEFAULT 1;

  CREATE TABLE password_resets (
    id TEXT PRIMARY KEY,                 -- SHA-256 of the emailed token
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TEXT NOT NULL
  );
  CREATE INDEX password_resets_user ON password_resets(user_id);

  CREATE TABLE patch_notes (
    id INTEGER PRIMARY KEY,
    product TEXT NOT NULL,
    version TEXT NOT NULL,
    title TEXT NOT NULL,
    released_on TEXT NOT NULL,
    changes TEXT NOT NULL,               -- one "Kind: text" per line
    published INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL
  );
  CREATE INDEX patch_notes_product ON patch_notes(product, published);
  `,
  // v5 — two-factor authentication (authenticator app and email codes)
  `
  ALTER TABLE users ADD COLUMN totp_secret TEXT;                       -- base32; NULL when the app is off
  ALTER TABLE users ADD COLUMN totp_last_step INTEGER NOT NULL DEFAULT 0; -- stops a code being used twice
  ALTER TABLE users ADD COLUMN email_2fa INTEGER NOT NULL DEFAULT 0;

  CREATE TABLE two_factor_challenges (   -- password accepted, second step outstanding
    id TEXT PRIMARY KEY,                 -- SHA-256 of the cookie token
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TEXT NOT NULL
  );
  CREATE INDEX two_factor_challenges_user ON two_factor_challenges(user_id);

  CREATE TABLE two_factor_pending (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    purpose TEXT NOT NULL,               -- sign-in, setup-email or setup-app
    value TEXT NOT NULL,                 -- SHA-256 of an emailed code, or a new app's secret
    expires_at TEXT NOT NULL,
    PRIMARY KEY (user_id, purpose)
  );
  `,
];

function migrate(d: DatabaseSync) {
  const { user_version } = d.prepare('PRAGMA user_version').get() as { user_version: number };
  for (let v = user_version; v < MIGRATIONS.length; v++) {
    d.exec('BEGIN');
    try {
      d.exec(MIGRATIONS[v]);
      d.exec(`PRAGMA user_version = ${v + 1}`);
      d.exec('COMMIT');
    } catch (err) {
      d.exec('ROLLBACK');
      throw err;
    }
  }
}

/** The shared database connection, or null when accounts are disabled. */
export function getDb(): DatabaseSync | null {
  if (db !== undefined) return db;
  const file = databasePath();
  if (!file) return (db = null);
  try {
    if (file !== ':memory:') fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
    const d = new DatabaseSync(file);
    d.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');
    migrate(d);
    db = d;
  } catch (err) {
    console.error('[db] Could not open database; accounts are disabled.', err);
    db = null;
  }
  return db;
}

export const accountsEnabled = () => getDb() !== null;

/** Run a function inside a transaction. */
export function tx<T>(d: DatabaseSync, fn: () => T): T {
  d.exec('BEGIN');
  try {
    const out = fn();
    d.exec('COMMIT');
    return out;
  } catch (err) {
    d.exec('ROLLBACK');
    throw err;
  }
}
