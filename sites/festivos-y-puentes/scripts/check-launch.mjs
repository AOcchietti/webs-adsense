// Comprobación previa al lanzamiento y a la solicitud de AdSense.
// Uso: SITE_URL=https://tudominio.es PUBLIC_TITULAR=... npm run check:launch
// (o con las mismas variables definidas en Cloudflare Pages).
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const errors = [];
const warns = [];
const env = process.env;

if (!env.SITE_URL || env.SITE_URL.includes('example.com')) errors.push('SITE_URL no está definido con tu dominio propio.');
else if (/\.(pages\.dev|vercel\.app|github\.io|netlify\.app)/.test(env.SITE_URL))
  errors.push('SITE_URL usa un subdominio gratuito: AdSense pide un dominio propio.');

for (const k of ['PUBLIC_TITULAR', 'PUBLIC_NIF', 'PUBLIC_DOMICILIO', 'PUBLIC_CONTACT_EMAIL']) {
  if (!env[k]) errors.push(`${k} (datos obligatorios del aviso legal y la privacidad).`);
}
if (!env.PUBLIC_ADSENSE_CLIENT) warns.push('PUBLIC_ADSENSE_CLIENT vacío: el sitio no mostrará anuncios ni generará ads.txt.');
else if (!/^ca-pub-\d{16}$/.test(env.PUBLIC_ADSENSE_CLIENT)) errors.push('PUBLIC_ADSENSE_CLIENT debe tener el formato ca-pub-0000000000000000.');

const data = JSON.parse(readFileSync(new URL('../src/data/festivos-2027.json', import.meta.url), 'utf8'));
if (/debe cotejarse/.test(data.verificacion))
  errors.push('Los festivos autonómicos aún no están cotejados con el anexo del BOE (campo "verificacion" en src/data/festivos-2027.json).');

// Si existe dist/, busca textos pendientes en el HTML generado
const dist = new URL('../dist/', import.meta.url).pathname;
if (existsSync(dist)) {
  const walk = (dir) => readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') ? [p] : [];
  });
  const pend = walk(dist).filter((f) => readFileSync(f, 'utf8').includes('[PENDIENTE'));
  if (pend.length) errors.push(`${pend.length} páginas generadas contienen [PENDIENTE]. Recompila tras definir las variables.`);
} else {
  warns.push('No hay carpeta dist/: ejecuta npm run build para revisar también el HTML.');
}

for (const w of warns) console.log(`Aviso: ${w}`);
for (const e of errors) console.log(`Falta: ${e}`);
if (errors.length) {
  console.log(`\n${errors.length} cosas por resolver antes de lanzar.`);
  process.exit(1);
}
console.log('Listo para lanzar.');
