import test from 'node:test';
import assert from 'node:assert/strict';
import { setup } from '../scripts/cf-setup.mjs';
import { SITES } from '../shared/network.js';

function fakeCloudflare({ existing = new Set(), zone = 'z1' } = {}) {
  const calls = [];
  const fetchImpl = async (url, opts) => {
    const path = url.replace('https://api.cloudflare.com/client/v4', '');
    calls.push(`${opts.method} ${path}`);
    const ok = (result, status = 200) => ({ status, json: async () => ({ success: status < 400, result }) });
    if (path.startsWith('/zones?')) return ok(zone ? [{ id: zone }] : []);
    const proj = path.match(/\/pages\/projects\/([^/]+)$/);
    if (opts.method === 'GET' && proj) return existing.has(proj[1]) ? ok({ name: proj[1] }) : ok(null, 404);
    if (opts.method === 'GET' && path.endsWith('/domains')) return ok([]);
    if (opts.method === 'GET' && path.includes('/dns_records')) return ok([]);
    return ok({});
  };
  return { fetchImpl, calls };
}

test('crea proyecto, dominio y DNS para cada web que falta', async () => {
  const cf = fakeCloudflare();
  const acciones = await setup({ fetchImpl: cf.fetchImpl, token: 't', account: 'a', root: 'ejemplo.com', log: () => {} });
  assert.equal(acciones.filter((a) => a.startsWith('proyecto')).length, SITES.length);
  assert.ok(acciones.includes('dominio ejemplo.com → ct-portada'));
  assert.ok(acciones.includes('DNS eclipse.ejemplo.com → ct-eclipse.pages.dev'));
});

test('no recrea proyectos que ya existen', async () => {
  const cf = fakeCloudflare({ existing: new Set(SITES.map((s) => `ct-${s.id}`)) });
  await setup({ fetchImpl: cf.fetchImpl, token: 't', account: 'a', root: 'ejemplo.com', log: () => {} });
  assert.equal(cf.calls.filter((c) => c === 'POST /accounts/a/pages/projects').length, 0);
});

test('sin zona en Cloudflare no intenta crear DNS', async () => {
  const cf = fakeCloudflare({ zone: null });
  await setup({ fetchImpl: cf.fetchImpl, token: 't', account: 'a', root: 'ejemplo.com', log: () => {} });
  assert.equal(cf.calls.filter((c) => c.includes('dns_records')).length, 0);
});
