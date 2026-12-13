// Sube cada web compilada (dist/<id>) a su proyecto de Cloudflare Pages con wrangler.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { SITES } from '../shared/network.js';
import { projectName } from './cf-setup.mjs';

const prefix = process.env.PAGES_PREFIX || 'ct';
const fallos = [];
for (const s of SITES) {
  const dir = `dist/${s.id}`;
  if (!existsSync(dir)) { fallos.push(`${s.id} (sin compilar)`); continue; }
  const name = projectName(prefix, s.id);
  const subir = () => spawnSync('npx', ['--yes', 'wrangler@4', 'pages', 'deploy', dir, `--project-name=${name}`, '--branch=main', '--commit-dirty=true'], { stdio: 'inherit' }).status;
  let status = subir();
  if (status !== 0) {
    // Si el proyecto aún no existe (o tardó en propagarse), se crea y se reintenta una vez.
    spawnSync('npx', ['--yes', 'wrangler@4', 'pages', 'project', 'create', name, '--production-branch=main'], { stdio: 'inherit' });
    spawnSync('sleep', ['5']);
    status = subir();
  }
  if (status !== 0) fallos.push(s.id);
}
if (fallos.length) { console.error(`No se publicaron: ${fallos.join(', ')}`); process.exit(1); }
console.log('Publicadas todas las webs.');
