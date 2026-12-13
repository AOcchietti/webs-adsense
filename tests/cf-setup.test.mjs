import test from 'node:test';
import assert from 'node:assert/strict';
import { setup } from '../scripts/cf-setup.mjs';
import { SITES } from '../shared/network.js';

function fakeCloudflare({ existing = new Set(), zone = 'z1', dns = {} } = {}) {
  const calls = [];
  const fetchImpl = async (url, opts) => {
    const path = url.replace('https://api.cloudflare.com/client/v4', '');
    calls.push(`${opts.method} ${path}`);
    const ok = (result, status = 200) => ({ status, json: async () => ({ success: status < 400, result }) });
    if (path.startsWith('/zones?')) return ok(zone ? [{ id: zone }] : []);
    const proj = path.match(/\/pages\/projects\/([^/]+)$/);
    if (opts.method === 'GET' && proj) return existing.has(proj[1]) ? ok({ name: proj[1] }) : ok(null, 404);
    if (opts.method === 'GET' && path.endsWith('/domains')) return ok([]);
    const rec = path.match(/dns_records\?name=(.+)$/);
    if (opts.method === 'GET' && rec) return ok(dns[decodeURIComponent(rec[1])] ?? []);
    return ok({});
  };
  return { fetchImpl, calls };
}
const quiet = () => {};
const conPortadaEn = (sub) => SITES.map((s) => (s.id === 'portada' ? { ...s, sub } : s));

test('crea proyecto, dominio y DNS para cada web que falta', async () => {
  const cf = fakeCloudflare();
  const { acciones } = await setup({ fetchImpl: cf.fetchImpl, token: 't', account: 'a', root: 'ejemplo.com', log: quiet });
  assert.equal(acciones.filter((a) => a.startsWith('proyecto')).length, SITES.length);
  assert.ok(acciones.includes('dominio ejemplo.com → ct-portada'));
  assert.ok(acciones.includes('DNS eclipse.ejemplo.com → ct-eclipse.pages.dev'));
});

test('no recrea proyectos que ya existen', async () => {
  const cf = fakeCloudflare({ existing: new Set(SITES.map((s) => `ct-${s.id}`)) });
  await setup({ fetchImpl: cf.fetchImpl, token: 't', account: 'a', root: 'ejemplo.com', log: quiet });
  assert.equal(cf.calls.filter((c) => c === 'POST /accounts/a/pages/projects').length, 0);
});

test('no toca un nombre que ya apunta a otra web (la de la agencia en la raíz)', async () => {
  const cf = fakeCloudflare({ dns: { 'a2wdstudio.com': [{ type: 'A', content: '185.199.108.153' }] } });
  const { acciones } = await setup({ fetchImpl: cf.fetchImpl, token: 't', account: 'a', root: 'a2wdstudio.com', log: quiet });
  assert.ok(!acciones.some((a) => a.includes(' a2wdstudio.com ')));
  assert.ok(!cf.calls.some((c) => c.startsWith('POST') && c.includes('/ct-portada/domains')));
  assert.ok(acciones.includes('DNS eclipse.a2wdstudio.com → ct-eclipse.pages.dev'));
});

test('con PORTADA_SUB la portada va a su subdominio', async () => {
  const cf = fakeCloudflare({ dns: { 'a2wdstudio.com': [{ type: 'A', content: '185.199.108.153' }] } });
  const { acciones } = await setup({ fetchImpl: cf.fetchImpl, token: 't', account: 'a', root: 'a2wdstudio.com', sites: conPortadaEn('cuandotoca'), log: quiet });
  assert.ok(acciones.includes('DNS cuandotoca.a2wdstudio.com → ct-portada.pages.dev'));
});

test('sin los DNS en Cloudflare, devuelve la lista de registros para crearlos a mano', async () => {
  const cf = fakeCloudflare({ zone: null });
  const { dnsAMano } = await setup({ fetchImpl: cf.fetchImpl, token: 't', account: 'a', root: 'a2wdstudio.com', sites: conPortadaEn('cuandotoca'), log: quiet });
  assert.equal(cf.calls.filter((c) => c.includes('dns_records')).length, 0);
  assert.equal(dnsAMano.length, SITES.length);
  assert.ok(dnsAMano.includes('cuandotoca.a2wdstudio.com  CNAME  ct-portada.pages.dev'));
});

test('el correo (MX) y las verificaciones (TXT) en la raíz no impiden publicar la portada', async () => {
  const cf = fakeCloudflare({ dns: { 'ejemplo.com': [{ type: 'MX', content: 'route1.mx.cloudflare.net' }, { type: 'TXT', content: 'google-site-verification=x' }] } });
  const { acciones } = await setup({ fetchImpl: cf.fetchImpl, token: 't', account: 'a', root: 'ejemplo.com', log: quiet });
  assert.ok(acciones.includes('dominio ejemplo.com → ct-portada'));
  assert.ok(acciones.includes('DNS ejemplo.com → ct-portada.pages.dev'));
});
