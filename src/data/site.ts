/**
 * Central company configuration.
 *
 * Everything that is a fact about the company (names, addresses, registration
 * details, contact channels) lives here so it can be confirmed and updated in
 * one place. Values set to `null` are deliberately unpublished: the UI renders
 * a clearly marked "to be confirmed" state instead of inventing a value.
 */

export const site = {
  name: 'BAI Studio',
  legalName: null as string | null, // e.g. "BAI Studio Ltd" — confirm before publishing
  url: 'https://bai.studio',
  tagline: 'A UK technology company building and stewarding independent software products.',
  description:
    'BAI Studio is a UK-based parent technology company that develops, maintains and oversees a portfolio of independent software products — from public transport technology to open-source and privacy-first tools.',
  country: 'United Kingdom',
  founded: null as string | null,

  /** Registration details. Leave null until confirmed; never guess. */
  registration: {
    companyNumber: null as string | null,
    registeredIn: 'England and Wales' as string | null,
    registeredOffice: null as string | null,
    vatNumber: null as string | null,
    icoRegistration: null as string | null,
  },

  /**
   * Contact channels. These addresses must be confirmed as live mailboxes
   * before launch. Change them here and every page updates.
   */
  contact: {
    general: 'hello@bai.studio',
    business: 'business@bai.studio',
    support: 'support@bai.studio',
    careers: 'careers@bai.studio',
    privacy: 'privacy@bai.studio',
    legal: 'legal@bai.studio',
  },

  social: {
    github: 'https://github.com/Central3465',
  },

  /** Date the current policy documents were last reviewed (ISO). */
  policiesUpdated: '2026-12-12',
};

export type NavLink = { label: string; href: string; description?: string };
export type NavGroup = { label: string; href: string; children?: NavLink[] };

export const primaryNav: NavGroup[] = [
  {
    label: 'Company',
    href: '/about',
    children: [
      { label: 'About us', href: '/about', description: 'Who we are and how we work' },
      { label: 'Leadership & governance', href: '/leadership', description: 'Board, CEO and accountability' },
      { label: 'Our team', href: '/team', description: 'The people behind our products' },
      { label: 'Magic Interactive', href: '/magic-interactive', description: 'Our independent sister company' },
    ],
  },
  {
    label: 'Products',
    href: '/products',
    children: [
      { label: 'Travelut', href: '/products/travelut', description: 'Public transport, made easier' },
      { label: 'Headway', href: '/products/headway', description: 'Open-source transport information' },
      { label: 'JamTime', href: '/products/jamtime', description: 'Local-first music practice tracking' },
      { label: 'Glowroot Hollow', href: '/products/glowroot-hollow', description: 'Roblox adventure — in beta' },
      { label: 'All products', href: '/products', description: 'The full portfolio' },
    ],
  },
  { label: 'News', href: '/news' },
  { label: 'Careers', href: '/careers' },
  { label: 'Support us', href: '/support' },
];

export const footerNav: { heading: string; links: NavLink[] }[] = [
  {
    heading: 'Company',
    links: [
      { label: 'About us', href: '/about' },
      { label: 'Leadership & governance', href: '/leadership' },
      { label: 'Our team', href: '/team' },
      { label: 'Careers', href: '/careers' },
      { label: 'News', href: '/news' },
      { label: 'Contact', href: '/contact' },
    ],
  },
  {
    heading: 'Products',
    links: [
      { label: 'Travelut', href: '/products/travelut' },
      { label: 'Headway', href: '/products/headway' },
      { label: 'JamTime', href: '/products/jamtime' },
      { label: 'Glowroot Hollow', href: '/products/glowroot-hollow' },
      { label: 'Magic Interactive', href: '/magic-interactive' },
    ],
  },
  {
    heading: 'Legal',
    links: [
      { label: 'Legal information', href: '/legal' },
      { label: 'Privacy policy', href: '/legal/privacy' },
      { label: 'Cookie policy', href: '/legal/cookies' },
      { label: 'Terms and conditions', href: '/legal/terms' },
      { label: 'Data protection', href: '/legal/data-protection' },
      { label: 'Open-source licensing', href: '/legal/open-source' },
    ],
  },
];

export const legalPages: NavLink[] = [
  { label: 'Legal information', href: '/legal' },
  { label: 'Privacy policy', href: '/legal/privacy' },
  { label: 'Cookie policy', href: '/legal/cookies' },
  { label: 'Terms and conditions', href: '/legal/terms' },
  { label: 'Data protection', href: '/legal/data-protection' },
  { label: 'Open-source licensing', href: '/legal/open-source' },
];

/** Shared corporate functions provided by BAI Studio to every product. */
export const corporateFunctions = [
  { icon: 'scale', title: 'Legal & compliance', text: 'Contracts, licensing, terms of service and regulatory compliance for every product.' },
  { icon: 'shield', title: 'Privacy & data protection', text: 'UK GDPR governance, privacy notices, data protection impact assessments and rights requests.' },
  { icon: 'users', title: 'People & recruitment', text: 'Hiring, onboarding, internships and volunteer programmes across product teams.' },
  { icon: 'building', title: 'Finance & administration', text: 'Budgeting, payments, subscriptions and the administration that keeps products running.' },
  { icon: 'server', title: 'Engineering & infrastructure', text: 'Shared hosting, tooling, CI/CD and engineering standards that products build upon.' },
  { icon: 'layers', title: 'Product management', text: 'Roadmaps, research and delivery practice that help each product team ship well.' },
  { icon: 'lock', title: 'Security & operations', text: 'Security review, incident response, monitoring and reliable technical operations.' },
] as const;

export const values = [
  { title: 'Built to last', text: 'We maintain what we ship. Products are stewarded for the long term, not launched and abandoned.' },
  { title: 'Privacy by default', text: 'We collect the minimum data needed, prefer local-first designs and explain our choices plainly.' },
  { title: 'Open where it matters', text: 'We publish source code where openness serves users and communities, and we honour licence obligations.' },
  { title: 'Community-minded', text: 'Our products are shaped by the people who use them — enthusiasts, musicians, players and contributors.' },
];
