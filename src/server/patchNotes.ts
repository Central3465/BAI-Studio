/** Admin-managed game patch notes stored in SQLite. */
import { getDb } from './db';
import { games } from '../data/products';
import { changeKinds, type PatchNote } from '../data/patchNotes';
import { field, type Errors } from './forms';

export type PatchNoteInput = { product: string; version: string; title: string; released_on: string; changes: string; published: boolean };
export type PatchNoteRow = Omit<PatchNoteInput, 'published'> & { id: number; published: number; updated_at: string };

export const emptyPatchNote = (): PatchNoteInput => ({
  product: games[0].slug, version: '', title: '', released_on: new Date().toISOString().slice(0, 10), changes: '', published: true,
});

/** One change per line, e.g. "Fixed: Cars no longer fall through the bridge". Null if a line has no valid type. */
export function parseChanges(src: string): PatchNote['changes'] | null {
  const out: PatchNote['changes'] = [];
  for (const line of src.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)) {
    const [, label, text] = /^(?:[-*•]\s*)?(\w+)\s*:\s*(.+)$/.exec(line) ?? [];
    const kind = changeKinds.find((k) => k.toLowerCase() === label?.toLowerCase());
    if (!kind) return null;
    out.push({ kind, text });
  }
  return out;
}

export function readPatchNote(form: FormData): { input: PatchNoteInput; errors: Errors } {
  const input: PatchNoteInput = {
    product: field(form, 'product', 30),
    version: field(form, 'version', 20).replace(/^v(?=\d)/i, ''),
    title: field(form, 'title', 150),
    released_on: field(form, 'released_on', 10),
    changes: field(form, 'changes', 10000),
    published: form.get('published') === '1',
  };
  const errors: Errors = {};
  if (!games.some((g) => g.slug === input.product)) errors.product = 'Choose a game.';
  if (!input.version) errors.version = 'Enter a version, such as 1.2.0.';
  if (!input.title) errors.title = 'Enter a title.';
  const date = new Date(`${input.released_on}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.released_on) || Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== input.released_on) errors.released_on = 'Enter a valid date.';
  const changes = parseChanges(input.changes);
  if (!changes) errors.changes = `Start every line with ${changeKinds.map((k) => `“${k}:”`).join(', ')}.`;
  else if (!changes.length) errors.changes = 'Add at least one change.';
  return { input, errors };
}

const now = () => new Date().toISOString();
const values = (i: PatchNoteInput) => [i.product, i.version, i.title, i.released_on, i.changes, i.published ? 1 : 0, now()];

export const listPatchNotes = () =>
  getDb()!.prepare('SELECT * FROM patch_notes ORDER BY released_on DESC, id DESC').all() as PatchNoteRow[];

export const publishedPatchNotes = (product: string): PatchNote[] =>
  (getDb()!.prepare('SELECT * FROM patch_notes WHERE product = ? AND published = 1 ORDER BY released_on DESC, id DESC').all(product) as PatchNoteRow[])
    .map((r) => ({ version: r.version, date: r.released_on, title: r.title, changes: parseChanges(r.changes) ?? [] }));

export const getPatchNote = (id: number) => getDb()!.prepare('SELECT * FROM patch_notes WHERE id = ?').get(id) as PatchNoteRow | undefined;

export const createPatchNote = (input: PatchNoteInput) =>
  getDb()!.prepare('INSERT INTO patch_notes (product, version, title, released_on, changes, published, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)').run(...values(input));

export const updatePatchNote = (id: number, input: PatchNoteInput) =>
  getDb()!.prepare('UPDATE patch_notes SET product = ?, version = ?, title = ?, released_on = ?, changes = ?, published = ?, updated_at = ? WHERE id = ?').run(...values(input), id);

export const deletePatchNote = (id: number) => getDb()!.prepare('DELETE FROM patch_notes WHERE id = ?').run(id);
