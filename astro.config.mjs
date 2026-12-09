import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { fileURLToPath } from 'node:url';
import { getSite, urlOf } from './shared/network.js';

// Qué web se compila: SITE_ID=eclipse npx astro build (o dev).
const id = process.env.SITE_ID || 'festivos';
const site = getSite(id);
const here = (p) => fileURLToPath(new URL(p, import.meta.url));

// Páginas comunes a todas las webs (legales, 404, robots y ads.txt).
const comunes = {
  name: 'paginas-comunes',
  hooks: {
    'astro:config:setup': ({ injectRoute }) => {
      const rutas = {
        '/aviso-legal': 'aviso-legal.astro',
        '/privacidad': 'privacidad.astro',
        '/cookies': 'cookies.astro',
        '/contacto': 'contacto.astro',
        '/404': '404.astro',
        '/robots.txt': 'robots.txt.js',
        '/ads.txt': 'ads.txt.js',
      };
      for (const [pattern, file] of Object.entries(rutas)) {
        injectRoute({ pattern, entrypoint: here(`./shared/pages/${file}`) });
      }
    },
  },
};

export default defineConfig({
  site: urlOf(site),
  srcDir: `./sites/${id}`,
  publicDir: `./sites/${id}/public`,
  outDir: `./dist/${id}`,
  cacheDir: `./node_modules/.astro/${id}`,
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [comunes, sitemap({ filter: (page) => !page.endsWith('/404/') })],
  vite: {
    resolve: {
      alias: {
        '@site': here(`./sites/${id}`),
        '@shared': here('./shared'),
      },
    },
  },
});
