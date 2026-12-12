/**
 * People shown on Leadership and Team pages.
 *
 * Only details that have been provided are published. Entries with
 * `placeholder: true` are vacant or not-yet-announced positions and are
 * rendered with a clearly marked placeholder card. Do not add names,
 * photographs, qualifications or biographies that have not been confirmed.
 */

export type Person = {
  name: string;
  role: string;
  group: 'board' | 'executive' | 'product' | 'corporate';
  bio?: string;
  responsibilities?: string[];
  placeholder?: boolean;
};

export const people: Person[] = [
  {
    name: 'Hanlin Bai',
    role: 'Founder & Chair of the Board',
    group: 'board',
    bio: 'Hanlin founded BAI Studio and is its largest shareholder. As Chair, Hanlin leads the board of directors, sets the company’s long-term direction and holds the executive team to account.',
    responsibilities: ['Leads the board of directors', 'Long-term strategy and portfolio direction', 'Oversight of the Chief Executive'],
  },
  {
    name: 'Chief Executive Officer',
    role: 'CEO — profile to be published',
    group: 'executive',
    placeholder: true,
    responsibilities: ['Day-to-day leadership of the company', 'Delivery of the board-approved strategy', 'Accountable to the board for company performance'],
  },
  {
    name: 'Board director',
    role: 'Director — profile to be published',
    group: 'board',
    placeholder: true,
    responsibilities: ['Independent challenge and oversight', 'Risk, audit and compliance review'],
  },
  {
    name: 'Board director',
    role: 'Director — profile to be published',
    group: 'board',
    placeholder: true,
    responsibilities: ['Governance and stakeholder interests', 'Review of major decisions and investments'],
  },
];

/** Teams responsible for products and shared functions. */
export const teams = [
  {
    name: 'Travelut team',
    product: 'travelut',
    remit: 'Builds and operates the Travelut app, its data integrations, community features and the Travelut Plus subscription.',
    roles: ['Product lead', 'Mobile & web engineering', 'Transport data integration', 'Community moderation'],
  },
  {
    name: 'Headway maintainers',
    product: 'headway',
    remit: 'Maintains the Headway codebase, reviews community contributions and keeps transport data sources working.',
    roles: ['Lead maintainer', 'Open-source contributors', 'Data source integration'],
  },
  {
    name: 'JamTime team',
    product: 'jamtime',
    remit: 'Develops the cross-platform JamTime app and its on-device practice detection.',
    roles: ['Lead developer', 'Audio analysis', 'Desktop & mobile builds'],
  },
  {
    name: 'Glowroot Hollow team',
    product: 'glowroot-hollow',
    remit: 'Designs, builds and runs Glowroot Hollow on Roblox, from gameplay systems to community events.',
    roles: ['Game director', 'Gameplay scripting (Luau)', 'World & level design', 'Community management'],
  },
  {
    name: 'Corporate services',
    product: null,
    remit: 'Provides legal, privacy, finance, people, security and infrastructure support to every product team.',
    roles: ['Legal & compliance', 'Data protection', 'Finance & administration', 'Engineering infrastructure'],
  },
] as const;
