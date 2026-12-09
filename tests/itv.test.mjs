import test from 'node:test';
import assert from 'node:assert/strict';
import { calendario, proxima, addMonths, edad } from '../sites/itv/lib/itv.js';

test('turismo: primera ITV a los 4 años, bienal hasta los 10 y luego anual', () => {
  const c = calendario('turismo', '2026-05-10', { n: 7 });
  assert.deepEqual(c, ['2030-05-10', '2032-05-10', '2034-05-10', '2036-05-10', '2037-05-10', '2038-05-10', '2039-05-10']);
});

test('un coche matriculado en 2026 pasa su primera ITV en 2030 (RACE)', () => {
  assert.equal(calendario('turismo', '2026-01-15', { n: 1 })[0].slice(0, 4), '2030');
});

test('furgoneta: 2 años, bienal hasta 6, anual hasta 10 y semestral después', () => {
  const c = calendario('furgoneta', '2020-03-01', { n: 9 });
  assert.deepEqual(c, ['2022-03-01', '2024-03-01', '2026-03-01', '2027-03-01', '2028-03-01', '2029-03-01', '2030-03-01', '2030-09-01', '2031-03-01']);
});

test('ciclomotor: primera a los 3 años y luego cada 2', () => {
  assert.deepEqual(calendario('ciclomotor', '2024-07-01', { n: 3 }), ['2027-07-01', '2029-07-01', '2031-07-01']);
});

test('con el vencimiento de la pegatina se parte de esa fecha', () => {
  const p = proxima('turismo', '2014-02-20', '2026-12-09', { vencimiento: '2027-02-20' });
  assert.equal(p.fecha, '2027-02-20');
  assert.equal(p.desde, '2027-01-21');
  assert.equal(p.siguientes[0], '2028-02-20');
});

test('fin de mes y años bisiestos', () => {
  assert.equal(addMonths('2027-01-31', 1), '2027-02-28');
  assert.equal(addMonths('2028-02-29', 12), '2029-02-28');
  assert.equal(edad('2016-12-10', '2026-12-09'), 9);
});
