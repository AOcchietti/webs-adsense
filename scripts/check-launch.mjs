// Comprobación antes de publicar y de solicitar AdSense.
// Usa las mismas variables que el despliegue (ROOT_DOMAIN, PUBLIC_*).
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { SITES } from '../shared/network.js';

const env = process.env;
const errores = [];
const avisos = [];

if (!env.ROOT_DOMAIN) avisos.push('ROOT_DOMAIN no está definido: se usa infocurioso.com por defecto.');
if (env.ROOT_DOMAIN && /\.(pages\.dev|vercel\.app|github\.io|netlify\.app)$/.test(env.ROOT_DOMAIN))
  errores.push('ROOT_DOMAIN es un subdominio gratuito: AdSense pide un dominio propio.');

for (const k of ['PUBLIC_TITULAR', 'PUBLIC_NIF', 'PUBLIC_DOMICILIO', 'PUBLIC_CONTACT_EMAIL']) {
  if (!env[k]) errores.push(`Falta ${k} (obligatorio en el aviso legal y la privacidad).`);
}
if (!env.PUBLIC_ADSENSE_CLIENT) avisos.push('PUBLIC_ADSENSE_CLIENT vacío: no habrá anuncios ni ads.txt.');
else if (!/^ca-pub-\d{16}$/.test(env.PUBLIC_ADSENSE_CLIENT)) errores.push('PUBLIC_ADSENSE_CLIENT debe ser ca-pub- seguido de 16 cifras.');

const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') ? [p] : [];
  });

for (const s of SITES) {
  const dist = new URL(`../dist/${s.id}/`, import.meta.url).pathname;
  if (!existsSync(dist)) {
    avisos.push(`${s.id}: sin compilar (npm run build).`);
    continue;
  }
  const paginas = walk(dist);
  const pend = paginas.filter((f) => readFileSync(f, 'utf8').includes('[PENDIENTE'));
  if (pend.length) errores.push(`${s.id}: ${pend.length} páginas con [PENDIENTE]. Recompila tras definir las variables.`);
  if (paginas.length < 6) avisos.push(`${s.id}: solo ${paginas.length} páginas; AdSense valora más contenido.`);
}

for (const a of avisos) console.log(`Aviso: ${a}`);
for (const e of errores) console.log(`Falta: ${e}`);
if (errores.length) {
  console.log(`\n${errores.length} cosas por resolver antes de publicar.`);
  process.exit(1);
}
console.log('Listo para publicar.');
