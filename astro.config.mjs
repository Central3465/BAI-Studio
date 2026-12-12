// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://bai.studio',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
});
