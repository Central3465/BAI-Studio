/** Account tiers. `user` is a member of the public; every other role is staff. */
export const ROLES = {
  user: 'Member',
  admin: 'Administrator',
  legal: 'Legal',
  privacy: 'Privacy',
  careers: 'People & careers',
  travelut: 'Travelut team',
  headway: 'Headway team',
  jamtime: 'JamTime team',
  glow: 'Glow team',
  wanted: 'WANTED team',
  'escape-baron-von-toast': 'Escape Baron Von Toast team',
} as const;

export type Role = keyof typeof ROLES;
export const isRole = (r: unknown): r is Role => typeof r === 'string' && r in ROLES;
export const isStaff = (role: string) => role !== 'user';

/** Teams that requests can be routed to. `admin` handles general and business enquiries. */
export const TEAM_LABELS: Record<string, string> = {
  admin: 'Administration',
  legal: 'Legal',
  privacy: 'Privacy',
  careers: 'People & careers',
  travelut: 'Travelut team',
  headway: 'Headway team',
  jamtime: 'JamTime team',
  glow: 'Glow team',
  wanted: 'WANTED team',
  'escape-baron-von-toast': 'Escape Baron Von Toast team',
};

export const CATEGORIES = {
  general: 'General enquiry',
  business: 'Business enquiry',
  support: 'Product support',
  privacy: 'Privacy & data protection',
  legal: 'Legal',
  careers: 'Careers',
} as const;
export type Category = keyof typeof CATEGORIES;
export const isCategory = (c: unknown): c is Category => typeof c === 'string' && c in CATEGORIES;

export const PRODUCTS = {
  travelut: 'Travelut',
  headway: 'Headway',
  jamtime: 'JamTime',
  glow: 'Glow',
  wanted: 'WANTED',
  'escape-baron-von-toast': 'Escape Baron Von Toast',
} as const;
export const isProduct = (p: unknown): p is keyof typeof PRODUCTS => typeof p === 'string' && p in PRODUCTS;

/** Which team handles a request. */
export function teamFor(category: Category, product?: string | null): string {
  switch (category) {
    case 'support':
      return product && isProduct(product) ? product : 'admin';
    case 'privacy':
    case 'legal':
    case 'careers':
      return category;
    default:
      return 'admin';
  }
}

export const STATUSES = {
  open: 'Open',
  in_progress: 'In progress',
  awaiting_user: 'Awaiting your reply',
  resolved: 'Resolved',
  closed: 'Closed',
} as const;
export type Status = keyof typeof STATUSES;
export const isStatus = (s: unknown): s is Status => typeof s === 'string' && s in STATUSES;

/** Staff-facing wording for statuses. */
export const STAFF_STATUS: Record<Status, string> = { ...STATUSES, awaiting_user: 'Awaiting requester' };
