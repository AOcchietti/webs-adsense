import test from 'node:test';
import assert from 'node:assert/strict';
import { neto, NAVIDAD_2026 } from '../sites/loteria/lib/premios.js';

test('el Gordo de Navidad: 400.000 € brutos, Hacienda 72.000 €, quedan 328.000 €', () => {
  const r = neto(400000);
  assert.equal(r.hacienda, 72000);
  assert.equal(r.neto, 328000);
});

test('el Niño: 200.000 € dejan 168.000 €; 75.000 € dejan 68.000 €; 25.000 € no tributan', () => {
  assert.equal(neto(200000).neto, 168000);
  assert.equal(neto(75000).neto, 68000);
  assert.equal(neto(25000).hacienda, 0);
});

test('un premio de 100.000 € tributa sobre 60.000 €: retención de 12.000 €', () => {
  assert.equal(neto(100000).hacienda, 12000);
  assert.equal(neto(100000).neto, 88000);
});

test('exactamente 40.000 € por décimo no tributan', () => {
  assert.equal(neto(40000).hacienda, 0);
});

test('en una participación la exención se reparte: 5 € de un Gordo de 20 € (una cuarta parte)', () => {
  const r = neto(400000, { fraccion: 0.25 });
  assert.equal(r.bruto, 100000);
  assert.equal(r.exento, 10000);
  assert.equal(r.hacienda, 18000);
  assert.equal(r.neto, 82000);
});

test('varios décimos: cada uno tributa por separado', () => {
  assert.equal(neto(125000, { decimos: 3 }).hacienda, 3 * 17000);
});

test('solo el primer, segundo y tercer premio de Navidad pagan a Hacienda', () => {
  const pagan = NAVIDAD_2026.filter((p) => neto(p.decimo).hacienda > 0).map((p) => p.decimo);
  assert.deepEqual(pagan, [400000, 125000, 50000]);
});
