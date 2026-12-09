import test from 'node:test';
import assert from 'node:assert/strict';
import { agua, lista } from '../sites/emergencia/lib/kit.js';

test('una familia de 4 durante 3 días: 18 litros solo para beber (Protección Civil de Cataluña)', () => {
  assert.equal(agua({ personas: 4, dias: 3, cocinar: false }).litros, 18);
  assert.equal(agua({ personas: 4, dias: 3, cocinar: false }).botellas15, 12);
});

test('si también se cocina, el doble', () => {
  assert.equal(agua({ personas: 4, dias: 3, cocinar: true }).litros, 36);
});

test('los bebés cuentan para el agua y añaden su grupo', () => {
  const l = lista({ personas: 2, bebes: 1, cocinar: false });
  assert.equal(l.agua.litros, 13.5);
  assert.ok(l.grupos.some((g) => g.titulo === 'Bebés'));
});
