import test from 'node:test';
import assert from 'node:assert/strict';
import { EVENTOS, medianoche, proximos } from '../sites/portada/lib/eventos.js';

test('los eventos están en orden cronológico', () => {
  const fechas = EVENTOS.map((e) => e.fecha);
  assert.deepEqual(fechas, [...fechas].sort());
});

test('Martes de Carnaval 2027 = Domingo de Resurrección (28 de marzo) menos 47 días', () => {
  const pascua = Date.UTC(2027, 2, 28);
  const carnaval = new Date(pascua - 47 * 86400000).toISOString().slice(0, 10);
  assert.ok(EVENTOS.some((e) => e.fecha === carnaval && e.que === 'Martes de Carnaval'));
});

test('Black Friday 2027: viernes siguiente al cuarto jueves de noviembre', () => {
  const nov1 = new Date(Date.UTC(2027, 10, 1)).getUTCDay();
  const primerJueves = 1 + ((4 - nov1 + 7) % 7);
  const bf = `2027-11-${String(primerJueves + 21 + 1).padStart(2, '0')}`;
  assert.ok(EVENTOS.some((e) => e.fecha === bf && e.que === 'Black Friday'));
});

test('medianoche en invierno es 23:00 UTC del día anterior y en verano 22:00', () => {
  assert.equal(new Date(medianoche('2027-01-06')).toISOString(), '2027-01-05T23:00:00.000Z');
  assert.equal(new Date(medianoche('2027-08-02')).toISOString(), '2027-08-01T22:00:00.000Z');
});

test('el evento del día sigue apareciendo hasta que acaba', () => {
  const now = Date.UTC(2026, 11, 22, 10);
  assert.equal(proximos(now)[0].que, 'Lotería de Navidad');
});
