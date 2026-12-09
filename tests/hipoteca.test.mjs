import test from 'node:test';
import assert from 'node:assert/strict';
import { cuota, simular, comparar } from '../sites/hipoteca/lib/hipoteca.js';

test('150.000 € al 3 % a 25 años: cuota de 711,32 €', () => {
  assert.equal(cuota(150000, 3, 300).toFixed(2), '711.32');
});

test('100.000 € al 0 % a 10 años: 833,33 € al mes', () => {
  assert.equal(cuota(100000, 0, 120).toFixed(2), '833.33');
});

test('la simulación liquida el préstamo en el plazo y los intereses cuadran', () => {
  const c = cuota(150000, 3, 300);
  const s = simular(150000, 3, c);
  assert.equal(s.meses, 300);
  assert.ok(Math.abs(s.intereses - (c * 300 - 150000)) < 0.5);
});

test('reducir plazo ahorra más intereses que reducir cuota', () => {
  const r = comparar({ capital: 150000, interes: 3, años: 25, extra: 20000 });
  assert.ok(r.plazo.ahorro > r.cuota.ahorro);
  assert.ok(r.plazo.mesesMenos > 0);
  assert.ok(r.cuota.bajaMensual > 0);
  assert.equal(r.cuota.meses, 300);
});

test('la comisión se descuenta del ahorro', () => {
  const sin = comparar({ capital: 150000, interes: 3, años: 25, extra: 20000 });
  const con = comparar({ capital: 150000, interes: 3, años: 25, extra: 20000, comision: 1 });
  assert.ok(Math.abs(sin.plazo.ahorro - con.plazo.ahorro - 200) < 1e-6);
});
