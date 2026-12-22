// @ts-check
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import sitemap from '@astrojs/sitemap';

// Public pages are prerendered to static HTML. Account, staff and admin pages
// opt out with `export const prerender = false` and run on the Node server,
// which only enables accounts when DATABASE_URL is set (see src/server/db.ts).
export default defineConfig({
  site: 'https://bai.studio',
  output: 'static',
  adapter: node({ mode: 'standalone' }),
  redirects: { '/products/glowroot-hollow': '/products/glow' },
  // Personal and staff-only pages stay out of the sitemap.
  integrations: [sitemap({ filter: (page) => !/^\/(account|admin|staff|api)(\/|$)/.test(new URL(page).pathname) })],
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  security: { checkOrigin: true },
});
