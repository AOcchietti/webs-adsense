# Despliegue: GitHub + Cloudflare Pages + dominio propio

Tiempo estimado: 20–30 minutos la primera vez.

## 1. Repositorio en GitHub

1. Crea un repositorio vacío (puede ser privado): por ejemplo `AOcchietti/webs-adsense`, sin README.
2. Avisa a Claude: con acceso al repo, sube el código. O súbelo tú desde esta carpeta:
   ```bash
   git remote add origin https://github.com/AOcchietti/webs-adsense.git
   git push -u origin main
   ```

## 2. Dominio

1. Cloudflare → Domain Registration → Register Domains. Busca el nombre y cómpralo (precio de coste, ~10 €/año para `.com`).
2. Si lo compras en otro registrador, añade el dominio en Cloudflare (Add a site, plan Free) y cambia los nameservers
   en tu registrador por los que te indique Cloudflare.

## 3. Cloudflare Pages

1. Cloudflare → Workers & Pages → Create → Pages → Connect to Git → elige el repositorio.
2. Configuración de compilación:
   - Framework preset: **Astro**
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Root directory: `sites/festivos-y-puentes`
3. Variables de entorno: las de la tabla de `docs/ADSENSE.md` (como mínimo `SITE_URL` y `NODE_VERSION=22`).
4. Save and Deploy. Tendrás una URL `*.pages.dev` para revisar.
5. Custom domains → Set up a custom domain → tu dominio. Cloudflare crea el registro DNS y el certificado HTTPS.
6. Añade también `www` y redirígelo al dominio principal (Rules → Redirect Rules).

Cada `git push` a `main` vuelve a desplegar automáticamente.

## 4. Google Search Console

1. https://search.google.com/search-console → Añadir propiedad → **Dominio**.
2. Copia el registro TXT y añádelo en Cloudflare → DNS. Verifica.
3. Sitemaps → envía `sitemap-index.xml`.

## 5. Comprobar antes de solicitar AdSense

```bash
cd sites/festivos-y-puentes
npm install
npm test
SITE_URL=https://tudominio.es PUBLIC_TITULAR="..." PUBLIC_NIF="..." PUBLIC_DOMICILIO="..." PUBLIC_CONTACT_EMAIL="..." npm run build
SITE_URL=https://tudominio.es PUBLIC_TITULAR="..." PUBLIC_NIF="..." PUBLIC_DOMICILIO="..." PUBLIC_CONTACT_EMAIL="..." npm run check:launch
```

## Trabajar en local (Windows + VS Code)

1. Instala Node.js 22 LTS desde https://nodejs.org.
2. Clona el repo con GitKraken y ábrelo en VS Code.
3. Terminal en `sites/festivos-y-puentes`: `npm install` y luego `npm run dev`. Abre http://localhost:4321.
   En desarrollo verás recuadros punteados donde irán los anuncios.
