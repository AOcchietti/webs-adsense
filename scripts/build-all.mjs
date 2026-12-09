// Compila todas las webs (o las indicadas): node scripts/build-all.mjs [id ...]
import { spawnSync } from 'node:child_process';
import { SITES } from '../shared/network.js';

const pedidas = process.argv.slice(2);
const ids = pedidas.length ? pedidas : SITES.map((s) => s.id);
const fallos = [];

for (const id of ids) {
  const t0 = Date.now();
  const r = spawnSync('npx', ['astro', 'build', '--silent'], {
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, SITE_ID: id },
    encoding: 'utf8',
  });
  const ok = r.status === 0;
  console.log(`${ok ? 'ok   ' : 'FALLO'} ${id.padEnd(11)} ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  if (!ok) {
    fallos.push(id);
    console.log((r.stdout + r.stderr).split('\n').slice(-25).join('\n'));
  }
}

if (fallos.length) {
  console.log(`\nFallaron: ${fallos.join(', ')}`);
  process.exit(1);
}
