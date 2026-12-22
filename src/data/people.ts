/**
 * People shown on the Leadership and Team pages.
 */

export type Person = {
  name: string;
  role: string;
  group: 'board' | 'executive' | 'corporate';
  bio?: string;
  responsibilities?: string[];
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
    name: 'Oliver Wang',
    role: 'Chief Executive Officer',
    group: 'executive',
    bio: 'Oliver leads BAI Studio day to day, working with product teams and corporate services to deliver the strategy agreed by the board.',
    responsibilities: ['Day-to-day leadership of the company', 'Delivery of the board-approved strategy', 'Accountable to the board for company performance'],
  },
  {
    name: 'James Chidwick',
    role: 'Board Director',
    group: 'board',
    responsibilities: ['Independent challenge and oversight', 'Risk, audit and compliance review'],
  },
  {
    name: 'Zhang Huang',
    role: 'Board Director',
    group: 'board',
    responsibilities: ['Governance and stakeholder interests', 'Review of major decisions and investments'],
  },
  {
    name: 'Tom',
    role: 'Privacy team',
    group: 'corporate',
    responsibilities: ['Data deletion schedules and retention', 'Handling data protection requests'],
  },
  {
    name: 'Jake',
    role: 'Privacy team',
    group: 'corporate',
    responsibilities: ['Data protection requests and enquiries', 'Liaison with product teams, including Travelut'],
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
    name: 'Glow team',
    product: 'glow',
    remit: 'Designs, builds and runs Glow on Roblox, from gameplay systems to community events.',
    roles: ['Game director', 'Gameplay scripting (Luau)', 'World & level design', 'Community management'],
  },
  {
    name: 'WANTED team',
    product: 'wanted',
    remit: 'Designs, builds and runs WANTED on Roblox, from driving and police pursuits to game balance and updates.',
    roles: ['Game director', 'Gameplay scripting (Luau)', 'World & vehicle design', 'Community management'],
  },
  {
    name: 'Corporate services',
    product: null,
    remit: 'Provides legal, privacy, finance, people, security and infrastructure support to every product team.',
    roles: ['Legal & compliance', 'Data protection', 'Finance & administration', 'Engineering infrastructure'],
  },
] as const;
