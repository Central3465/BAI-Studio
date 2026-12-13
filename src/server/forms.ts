/** Small helpers for reading and validating HTML form submissions. */
export function field(form: FormData, key: string, max = 500): string {
  const v = form.get(key);
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type Errors = Record<string, string>;

export const clientIp = (request: Request, fallback = 'unknown') =>
  request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || fallback;
