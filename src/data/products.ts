/**
 * Product portfolio. Links set to `null` have not been confirmed and are
 * hidden rather than replaced with guessed URLs.
 */

export type ProductLink = { label: string; href: string };

export type OgImage = { src: string; width: number; height: number; alt: string };

export type Product = {
  slug: string;
  name: string;
  category: string;
  summary: string;
  status: 'Live' | 'Beta' | 'Open source' | 'In development' | 'New' | 'Paused';
  /** CSS custom property values for the product's complementary identity. */
  theme: { accent: string; accentInk: string; tint: string };
  icon: string;
  highlights: string[];
  links: ProductLink[];
  /** Lists the product on /games. */
  game?: boolean;
  /** For games: where to play. Leave unset while a game is private or its link is unconfirmed. */
  playUrl?: string;
  /** For paused products: shown wherever the product is promoted. */
  pausedNote?: string;
  /** Social preview image in /public, if the product has its own. */
  ogImage?: OgImage;
};

/** Roblox experience URLs. Glow was formerly called Glowroot Hollow. */
export const glowRobloxUrl = 'https://www.roblox.com/games/85870653760592/Glow';
/** Private while WANTED is revamped. To relaunch, restore `playUrl`, `links` and `status` below. */
export const wantedRobloxUrl = 'https://www.roblox.com/games/118180891967097/WANTED';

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
    slug: 'glow',
    name: 'Glow',
    category: 'Roblox game',
    summary:
      'A survival horror game on Roblox. The light is fading and something is hunting in the shadows. Collect magical orbs, survive the Glooms and save the last tree.',
    status: 'Beta',
    theme: { accent: '#8A5A0F', accentInk: '#ffffff', tint: '#FBF6EA' },
    icon: 'ghost',
    highlights: ['Survival horror', 'Hunted by the Glooms', 'Special abilities', 'Beta updates'],
    links: [{ label: 'Play on Roblox', href: glowRobloxUrl }],
    game: true,
    playUrl: glowRobloxUrl,
    ogImage: { src: '/og/glow.jpg', width: 768, height: 400, alt: 'Glow: Survive the Hollow. A dying tree with one last light stands over a dark forest full of watching eyes.' },
  },
  {
    slug: 'wanted',
    name: 'WANTED',
    category: 'Roblox game',
    summary:
      'An open-city chase game on Roblox. Steal cars, build a bounty and outrun the police in eight-minute free-for-all rounds where the most cash wins.',
    status: 'Paused',
    theme: { accent: '#B91C1C', accentInk: '#ffffff', tint: '#FEF2F2' },
    icon: 'car',
    highlights: ['Five-star police pursuits', 'Player bounties', 'PC, mobile and gamepad', 'Cosmetic-only shop'],
    links: [],
    game: true,
    pausedNote:
      'WANTED is paused and has been made private while we revamp it. Some of its features were rushed, so we’re taking the time to rework them properly. It can’t be played on Roblox for now.',
    ogImage: { src: '/og/wanted.jpg', width: 768, height: 403, alt: 'A red car speeding away from police cars in WANTED' },
  },
  {
    slug: 'escape-baron-von-toast',
    name: 'Escape Baron Von Toast',
    category: 'Roblox game',
    summary: 'Our newest Roblox game. Can you escape Baron Von Toast?',
    status: 'New',
    theme: { accent: '#9A3412', accentInk: '#ffffff', tint: '#FFF7ED' },
    icon: 'sparkle',
    highlights: ['New on Roblox'],
    links: [],
    game: true,
  },
];

/** Paused games are listed last. */
export const games = products
  .filter((p) => p.game)
  .sort((a, b) => Number(a.status === 'Paused') - Number(b.status === 'Paused'));

export const getProduct = (slug: string) => {
  const p = products.find((x) => x.slug === slug);
  if (!p) throw new Error(`Unknown product: ${slug}`);
  return p;
};

/** Magic Interactive external website. Null until confirmed. */
export const magicInteractiveUrl: string | null = null;
