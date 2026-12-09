import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// SITE_URL se define en Cloudflare Pages (Settings → Environment variables).
// Ejemplo: https://festivosypuentes.es
const site = process.env.SITE_URL || 'https://example.com';

export default defineConfig({
  site,
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [sitemap()],
});
