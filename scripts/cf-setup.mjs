// Prepara Cloudflare para publicar las webs: crea los proyectos de Pages, asigna los
// dominios (raíz y subdominios) y crea los registros DNS. Es idempotente: si algo ya
// existe, no lo toca. Uso: node scripts/cf-setup.mjs [--dry-run]
// Variables: CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID, ROOT_DOMAIN, PORTADA_SUB y PAGES_PREFIX (opcionales).
import { SITES, hostOf } from '../shared/network.js';

const API = 'https://api.cloudflare.com/client/v4';

export const projectName = (prefix, id) => `${prefix}-${id}`;

export async function setup({ fetchImpl = fetch, token, account, root, prefix = 'ct', dry = false, log = console.log, sites = SITES }) {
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
    if (method !== 'GET' && json.success === false) {
      const msg = (json.errors ?? []).map((e) => `${e.code}: ${e.message}`).join('; ') || `HTTP ${res.status}`;
      log(`Error en ${method} ${path}: ${msg}`);
    }
    return { status: res.status, ...json };
  };

  const zones = await call('GET', `/zones?name=${encodeURIComponent(root)}`);
  const zone = zones.result?.[0]?.id;
  if (!zone) log(`Aviso: ${root} no gestiona sus DNS en esta cuenta de Cloudflare. Los registros tendrás que crearlos tú (lista al final).`);

  const acciones = [];
  const dnsAMano = [];
  for (const site of sites) {
    const name = projectName(prefix, site.id);
    const host = hostOf(site, root);
    const target = `${name}.pages.dev`;

    const p = await call('GET', `/accounts/${account}/pages/projects/${name}`);
    if (p.status === 404 || p.success === false) {
      await call('POST', `/accounts/${account}/pages/projects`, { name, production_branch: 'main' });
      acciones.push(`proyecto ${name} creado`);
    }

    // Nunca ocupar un nombre que ya apunta a otra cosa (por ejemplo, la web de la agencia en la raíz).
    let dnsLibre = true;
    if (zone) {
      const recs = await call('GET', `/zones/${zone}/dns_records?name=${encodeURIComponent(host)}`);
      // Solo cuentan los registros web (A, AAAA, CNAME): el correo (MX) y las verificaciones (TXT) conviven.
      const existing = (recs.result ?? []).filter((r) => ['A', 'AAAA', 'CNAME'].includes(r.type));
      const nuestro = existing.some((r) => r.type === 'CNAME' && r.content === target);
      dnsLibre = existing.length === 0;
      if (!dnsLibre && !nuestro) {
        log(`Aviso: ${host} ya apunta a otro sitio. No lo toco; la web ${site.id} solo estará en ${target}.`);
        continue;
      }
    } else if (host === root) {
      log(`Aviso: ${host} es el dominio raíz y sus DNS no están en Cloudflare. No lo toco; usa PORTADA_SUB para la portada.`);
      continue;
    }

    const doms = await call('GET', `/accounts/${account}/pages/projects/${name}/domains`);
    if (!(doms.result ?? []).some((d) => d.name === host)) {
      await call('POST', `/accounts/${account}/pages/projects/${name}/domains`, { name: host });
      acciones.push(`dominio ${host} → ${name}`);
    }

    if (zone && dnsLibre) {
      await call('POST', `/zones/${zone}/dns_records`, { type: 'CNAME', name: host, content: target, proxied: true, comment: 'Red Infocurioso' });
      acciones.push(`DNS ${host} → ${target}`);
    } else if (!zone) {
      dnsAMano.push(`${host}  CNAME  ${target}`);
    }
  }
  for (const a of acciones) log(`Hecho: ${a}`);
  if (dnsAMano.length) log(`Crea estos registros en el proveedor DNS de ${root}:\n  ${dnsAMano.join('\n  ')}`);
  if (!acciones.length && !dnsAMano.length) log('Todo estaba ya configurado.');
  return { acciones, dnsAMano };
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
