// Prepara Cloudflare para publicar las webs: crea los proyectos de Pages, asigna los
// dominios (raíz y subdominios) y crea los registros DNS. Es idempotente: si algo ya
// existe, no lo toca. Uso: node scripts/cf-setup.mjs [--dry-run]
// Variables: CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID, ROOT_DOMAIN, PAGES_PREFIX (opcional).
import { SITES, hostOf } from '../shared/network.js';

const API = 'https://api.cloudflare.com/client/v4';

export const projectName = (prefix, id) => `${prefix}-${id}`;

export async function setup({ fetchImpl = fetch, token, account, root, prefix = 'ct', dry = false, log = console.log }) {
  const call = async (method, path, body) => {
    if (dry && method !== 'GET') {
      log(`[simulación] ${method} ${path} ${body ? JSON.stringify(body) : ''}`);
      return { success: true, result: {} };
    }
    const res = await fetchImpl(`${API}${path}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
    const json = await res.json().catch(() => ({}));
    return { status: res.status, ...json };
  };

  const zones = await call('GET', `/zones?name=${encodeURIComponent(root)}`);
  const zone = zones.result?.[0]?.id;
  if (!zone) log(`Aviso: ${root} no está en esta cuenta de Cloudflare. Añádelo (Add a site) para que se creen los DNS.`);

  const acciones = [];
  for (const site of SITES) {
    const name = projectName(prefix, site.id);
    const host = hostOf(site, root);

    const p = await call('GET', `/accounts/${account}/pages/projects/${name}`);
    if (p.status === 404 || p.success === false) {
      await call('POST', `/accounts/${account}/pages/projects`, { name, production_branch: 'main' });
      acciones.push(`proyecto ${name} creado`);
    }

    const doms = await call('GET', `/accounts/${account}/pages/projects/${name}/domains`);
    if (!(doms.result ?? []).some((d) => d.name === host)) {
      await call('POST', `/accounts/${account}/pages/projects/${name}/domains`, { name: host });
      acciones.push(`dominio ${host} → ${name}`);
    }

    if (zone) {
      const recs = await call('GET', `/zones/${zone}/dns_records?name=${encodeURIComponent(host)}`);
      const existing = recs.result ?? [];
      const target = `${name}.pages.dev`;
      if (existing.length === 0) {
        await call('POST', `/zones/${zone}/dns_records`, { type: 'CNAME', name: host, content: target, proxied: true, comment: 'Webs AdSense' });
        acciones.push(`DNS ${host} → ${target}`);
      } else if (!existing.some((r) => r.type === 'CNAME' && r.content === target)) {
        log(`Aviso: ${host} ya tiene registros DNS distintos; no los toco. Apúntalo a ${target} a mano si quieres.`);
      }
    }
  }
  for (const a of acciones) log(`Hecho: ${a}`);
  if (!acciones.length) log('Todo estaba ya configurado.');
  return acciones;
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const { CLOUDFLARE_API_TOKEN: token, CLOUDFLARE_ACCOUNT_ID: account, ROOT_DOMAIN: root, PAGES_PREFIX: prefix } = process.env;
  if (!token || !account || !root) {
    console.error('Faltan CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID o ROOT_DOMAIN.');
    process.exit(1);
  }
  setup({ token, account, root, prefix: prefix || 'ct', dry: process.argv.includes('--dry-run') }).catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
