import { getDb } from './db';

/** A validated uploaded file, ready to store. */
export type Attachment = { filename: string; mime: string; data: Uint8Array };
export type AttachmentInfo = { id: number; request_id: number; kind: string; filename: string; mime: string; size: number; created_at: string };

export const CV_MAX_BYTES = 5 * 1024 * 1024;
export const CV_ACCEPT = '.pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document';

const TYPES: { ext: string; mime: string; magic: number[] }[] = [
  { ext: 'pdf', mime: 'application/pdf', magic: [0x25, 0x50, 0x44, 0x46] }, // %PDF
  { ext: 'docx', mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', magic: [0x50, 0x4b, 0x03, 0x04] }, // zip
  { ext: 'doc', mime: 'application/msword', magic: [0xd0, 0xcf, 0x11, 0xe0] }, // OLE2
];

/**
 * Read a required CV from a form. The type is decided from the file's own bytes
 * (not the browser-supplied type) and must match its extension.
 */
export async function readCv(form: FormData, key = 'cv'): Promise<Attachment | { error: string }> {
  const file = form.get(key);
  if (!(file instanceof File) || file.size === 0) return { error: 'Upload your CV (PDF or Word document).' };
  if (file.size > CV_MAX_BYTES) return { error: 'Your CV must be 5 MB or smaller.' };
  const data = new Uint8Array(await file.arrayBuffer());
  const ext = (file.name.split('.').pop() ?? '').toLowerCase();
  const type = TYPES.find((t) => t.ext === ext && t.magic.every((b, i) => data[i] === b));
  if (!type) return { error: 'Your CV must be a PDF or Word document (.pdf, .doc or .docx).' };
  const base = file.name.replace(/\.[^.]*$/, '').replace(/[^\w\- ().]+/g, '_').trim().slice(0, 80) || 'cv';
  return { filename: `${base}.${type.ext}`, mime: type.mime, data };
}

export function listAttachments(requestId: number): AttachmentInfo[] {
  return getDb()!
    .prepare('SELECT id, request_id, kind, filename, mime, size, created_at FROM attachments WHERE request_id = ? ORDER BY id')
    .all(requestId) as AttachmentInfo[];
}

export function getAttachment(id: number): (AttachmentInfo & { data: Uint8Array }) | undefined {
  return getDb()!.prepare('SELECT * FROM attachments WHERE id = ?').get(id) as (AttachmentInfo & { data: Uint8Array }) | undefined;
}

export const formatSize = (n: number) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);
