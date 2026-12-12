/**
 * Product portfolio. Links set to `null` have not been confirmed and are
 * rendered as "coming soon" rather than as guessed URLs.
 */

export type ProductLink = { label: string; href: string };

export type Product = {
  slug: string;
  name: string;
  category: string;
  summary: string;
  status: 'Live' | 'Beta' | 'Open source' | 'In development';
  /** CSS custom property values for the product's complementary identity. */
  theme: { accent: string; accentInk: string; tint: string };
  icon: string;
  highlights: string[];
  links: ProductLink[];
};

export const products: Product[] = [
  {
    slug: 'travelut',
    name: 'Travelut',
    category: 'Public transport technology',
    summary:
      'A community-oriented public transport app with live departures, journey planning and features built for transport enthusiasts.',
    status: 'Live',
    theme: { accent: '#C2410C', accentInk: '#ffffff', tint: '#FFF4ED' },
    icon: 'bus',
    highlights: ['Live bus and train departures', 'Journey planning', 'Community bus photography', 'Optional Travelut Plus'],
    links: [
      { label: 'Visit travelut.app', href: 'https://www.travelut.app' },
      { label: 'Source on GitHub', href: 'https://github.com/Central3465/Travelut' },
    ],
  },
  {
    slug: 'headway',
    name: 'Headway',
    category: 'Open-source transport information',
    summary:
      'A free, open-source platform that brings together TfL, Countdown predictions and bustimes.org data into one clear view of London’s buses.',
    status: 'Open source',
    theme: { accent: '#047857', accentInk: '#ffffff', tint: '#ECFDF5' },
    icon: 'route',
    highlights: ['TfL and Countdown data', 'bustimes.org integration', 'Bus headway visualisation', 'Copyleft licensed'],
    links: [{ label: 'Source on GitHub', href: 'https://github.com/Central3465/Headway' }],
  },
  {
    slug: 'jamtime',
    name: 'JamTime',
    category: 'Music practice technology',
    summary:
      'An open-source, local-first practice tracker that detects when you play using on-device audio analysis — your data never has to leave your machine.',
    status: 'Open source',
    theme: { accent: '#6D28D9', accentInk: '#ffffff', tint: '#F5F3FF' },
    icon: 'music',
    highlights: ['Automatic practice detection', 'On-device audio analysis', 'SQLite local storage', 'Cross-platform'],
    links: [{ label: 'Source on GitHub', href: 'https://github.com/Central3465/jamatime' }],
  },
  {
    slug: 'glowroot-hollow',
    name: 'Glowroot Hollow',
    category: 'Roblox game',
    summary:
      'An exploration and collecting adventure on Roblox. Gather magical orbs, evade the Glooms and help save the dying tree at the heart of the Hollow.',
    status: 'Beta',
    theme: { accent: '#8A5A0F', accentInk: '#ffffff', tint: '#FBF6EA' },
    icon: 'sprout',
    highlights: ['Exploration and collecting', 'Survival-inspired gameplay', 'Special abilities', 'Beta updates'],
    links: [],
  },
];

export const getProduct = (slug: string) => {
  const p = products.find((x) => x.slug === slug);
  if (!p) throw new Error(`Unknown product: ${slug}`);
  return p;
};

/** Roblox experience URL for Glowroot Hollow. Null until confirmed. */
export const glowrootRobloxUrl: string | null = null;

/** Magic Interactive external website. Null until confirmed. */
export const magicInteractiveUrl: string | null = null;
