import test from 'node:test';
import assert from 'node:assert/strict';
import { FASES_2027, fase, iluminacion } from '../sites/luna/lib/luna.js';

test('49 fases en 2027 según el IGN, con 13 lunas nuevas', () => {
  assert.equal(FASES_2027.length, 49);
  assert.equal(FASES_2027.filter((f) => f.tipo === 'nueva').length, 13);
});

test('la luna llena del 22 de enero a las 13:17 hora peninsular es a las 12:17 UTC', () => {
  const f = FASES_2027.find((x) => x.fecha === '2027-01-22');
  assert.equal(new Date(f.ms).toISOString(), '2027-01-22T12:17:00.000Z');
});

test('en verano la hora oficial es UTC+2: luna nueva del 2 de agosto a las 12:05 = 10:05 UTC', () => {
  const f = FASES_2027.find((x) => x.fecha === '2027-08-02');
  assert.equal(new Date(f.ms).toISOString(), '2027-08-02T10:05:00.000Z');
});

test('en las lunas llenas la iluminación interpolada supera el 99 %', () => {
  for (const f of FASES_2027.filter((x) => x.tipo === 'llena')) {
    assert.ok(iluminacion(fase(f.ms)) > 0.99, f.fecha);
  }
});

test('en los cuartos la iluminación ronda el 50 %', () => {
  for (const f of FASES_2027.filter((x) => x.tipo === 'creciente' || x.tipo === 'menguante')) {
    const i = iluminacion(fase(f.ms));
    assert.ok(i > 0.38 && i < 0.62, `${f.fecha}: ${i.toFixed(2)}`);
  }
});
