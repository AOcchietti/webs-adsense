import test from 'node:test';
import assert from 'node:assert/strict';
import { contexto, diasHabiles, diasNaturales, meses, FueraDeRango } from '../sites/plazos/lib/plazos.js';

test('10 días hábiles desde el 19 de marzo en Madrid saltan Jueves y Viernes Santo: vence el 6 de abril', () => {
  const r = diasHabiles('2027-03-19', 10, contexto('madrid'));
  assert.equal(r.vence, '2027-04-06');
  assert.ok(r.saltados.some((s) => s.fecha === '2027-03-25'));
  assert.ok(r.saltados.some((s) => s.fecha === '2027-03-26'));
});

test('en Cataluña el Jueves Santo es hábil pero el Lunes de Pascua no', () => {
  const r = diasHabiles('2027-03-19', 10, contexto('cataluna'));
  assert.ok(r.contados.includes('2027-03-25'));
  assert.ok(!r.contados.includes('2027-03-29'));
});

test('un mes desde el 31 de enero acaba el 28 de febrero; domingo, se prorroga al lunes 1 de marzo', () => {
  const r = meses('2027-01-31', 1, contexto('madrid'));
  assert.equal(r.finNominal, '2027-02-28');
  assert.equal(r.vence, '2027-03-01');
});

test('en Andalucía el 1 de marzo es festivo: se prorroga al 2 de marzo', () => {
  assert.equal(meses('2027-01-31', 1, contexto('andalucia')).vence, '2027-03-02');
});

test('los plazos en días naturales se prorrogan si acaban en inhábil', () => {
  const r = diasNaturales('2027-12-01', 7, contexto('madrid'));
  assert.equal(r.finNominal, '2027-12-08');
  assert.equal(r.vence, '2027-12-09');
});

test('diciembre de 2026: el 7 es inhábil en Madrid pero no en Cataluña', () => {
  assert.ok(diasHabiles('2026-12-04', 1, contexto('madrid')).vence === '2026-12-09');
  assert.ok(diasHabiles('2026-12-04', 1, contexto('cataluna')).vence === '2026-12-07');
});

test('las fiestas locales cuentan como inhábiles', () => {
  const r = diasHabiles('2027-05-14', 1, contexto('madrid', ['2027-05-17']));
  assert.equal(r.vence, '2027-05-18');
});

test('fuera del calendario disponible avisa', () => {
  assert.throws(() => diasHabiles('2027-12-28', 10, contexto('madrid')), FueraDeRango);
});
