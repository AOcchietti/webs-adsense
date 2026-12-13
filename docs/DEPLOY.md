# Publicar las 10 webs

Una vez configurado, cada `git push` a `main` compila, prueba y publica todo. También se recompila cada día.

## 1. Dar acceso a Claude al repositorio (para que suba el código)

Instala la app de Claude en GitHub: https://github.com/apps/claude/installations/select_target → cuenta
**AOcchietti** → repositorio `webs-adsense`.

## 2. Comprar el dominio

Cloudflare → Domain Registration → Register Domains → `infocurioso.com` (o el nombre que elijas).
Cloudflare vende al precio de coste y deja el dominio ya listo para usar. Si eliges otro nombre, cámbialo
solo en la variable `ROOT_DOMAIN` (paso 4).

### Alternativa: usar a2wdstudio.com (sin comprar dominio)

Pon `ROOT_DOMAIN=a2wdstudio.com` y `PORTADA_SUB=cuandotoca` (paso 4). Las webs quedan en `cuandotoca.a2wdstudio.com`,
`eclipse.a2wdstudio.com`, etc., y la web de la agencia sigue en la raíz: el script nunca toca un nombre que ya apunta a
otra cosa.

- Si los DNS de a2wdstudio.com **no** están en Cloudflare, el flujo de publicación imprime los 10 registros CNAME que hay
  que crear en el proveedor del dominio.
- Si los pasas a Cloudflare, revisa antes que se copian **todos** los registros (los de GitHub Pages y los del correo
  info@a2wdstudio.com): si falta alguno, se cae la web o el correo.
- AdSense: el sitio que se da de alta es `a2wdstudio.com`, y el `ads.txt` tiene que estar en `a2wdstudio.com/ads.txt`,
  es decir, en el repositorio de la web de la agencia.

## 3. Crear el token de Cloudflare

Cloudflare → My Profile → API Tokens → Create Token → Custom token, con estos permisos:

- Account → **Cloudflare Pages** → Edit
- Zone → **DNS** → Edit (zona: tu dominio)
- Zone → **Zone** → Read (zona: tu dominio)

Copia también tu **Account ID** (aparece en la portada del panel de Cloudflare, a la derecha).

## 4. Guardar la configuración en GitHub

Repositorio → Settings → Secrets and variables → Actions.

**Secrets** (pestaña Secrets):

| Nombre | Valor |
|--------|-------|
| `CLOUDFLARE_API_TOKEN` | el token del paso 3 |
| `CLOUDFLARE_ACCOUNT_ID` | tu Account ID |

**Variables** (pestaña Variables):

| Nombre | Ejemplo | Obligatoria |
|--------|---------|-------------|
| `ROOT_DOMAIN` | `infocurioso.com` | Sí |
| `PUBLIC_TITULAR` | Nombre y apellidos o empresa | Sí |
| `PUBLIC_NIF` | 12345678Z | Sí |
| `PUBLIC_DOMICILIO` | Calle, ciudad | Sí |
| `PUBLIC_CONTACT_EMAIL` | hola@infocurioso.com | Sí |
| `PUBLIC_ADSENSE_CLIENT` | `ca-pub-0000000000000000` | Cuando AdSense te lo dé |
| `PUBLIC_CF_ANALYTICS_TOKEN` | token de Web Analytics | Opcional |
| `PAGES_PREFIX` | `ct` | Opcional (prefijo de los proyectos) |
| `PORTADA_SUB` | `cuandotoca` | Solo si la raíz del dominio ya tiene otra web |

## 5. Lanzar

GitHub → Actions → «Publicar webs» → Run workflow. El flujo:

1. Instala, pasa los 69 tests y compila las 10 webs.
2. `scripts/cf-setup.mjs` crea en Cloudflare los proyectos de Pages (`ct-portada`, `ct-festivos`…), les asigna
   el dominio o subdominio y crea los registros DNS. Si algo ya existe, no lo toca.
3. `scripts/deploy.mjs` sube cada web a su proyecto.

Los certificados HTTPS tardan unos minutos en activarse la primera vez.

## 6. Google Search Console

https://search.google.com/search-console → Añadir propiedad → **Dominio** → `infocurioso.com`. Añade el registro
TXT en Cloudflare → DNS. Una propiedad de dominio cubre todos los subdominios. Envía el sitemap de cada web:
`https://infocurioso.com/sitemap-index.xml`, `https://eclipse.infocurioso.com/sitemap-index.xml`, etc.

## Comprobaciones

```bash
ROOT_DOMAIN=infocurioso.com PUBLIC_TITULAR=... PUBLIC_NIF=... PUBLIC_DOMICILIO=... PUBLIC_CONTACT_EMAIL=... npm run build
ROOT_DOMAIN=infocurioso.com PUBLIC_TITULAR=... PUBLIC_NIF=... PUBLIC_DOMICILIO=... PUBLIC_CONTACT_EMAIL=... npm run check:launch
CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... ROOT_DOMAIN=infocurioso.com node scripts/cf-setup.mjs --dry-run
```

## En Windows con VS Code

Instala Node.js 22 LTS, clona el repo con GitKraken, abre la carpeta en VS Code y en la terminal:
`npm install` y luego `$env:SITE_ID="eclipse"; npx astro dev` (PowerShell).
