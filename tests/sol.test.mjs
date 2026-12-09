import test from 'node:test';
import assert from 'node:assert/strict';
import { solarDay, hhmm, cambiosDeHora, offset, lastSunday } from '../shared/lib/sol.js';

const MADRID = { lat: 40.4168, lon: -3.7038 };
const near = (a, b, tol = 2) => {
  const [ha, ma] = a.split(':').map(Number);
  const [hb, mb] = b.split(':').map(Number);
  return Math.abs(ha * 60 + ma - (hb * 60 + mb)) <= tol;
};

test('Madrid, 21 de junio de 2027: amanece hacia las 6:44 y anochece hacia las 21:48', () => {
  const s = solarDay(2027, 6, 21, MADRID.lat, MADRID.lon);
  assert.ok(near(hhmm(2027, 6, 21, s.rise), '06:44'), hhmm(2027, 6, 21, s.rise));
  assert.ok(near(hhmm(2027, 6, 21, s.set), '21:48'), hhmm(2027, 6, 21, s.set));
});

test('Madrid, 21 de diciembre de 2027: amanece hacia las 8:33 y anochece hacia las 17:51', () => {
  const s = solarDay(2027, 12, 21, MADRID.lat, MADRID.lon);
  assert.ok(near(hhmm(2027, 12, 21, s.rise), '08:33'), hhmm(2027, 12, 21, s.rise));
  assert.ok(near(hhmm(2027, 12, 21, s.set), '17:51'), hhmm(2027, 12, 21, s.set));
});

test('cambios de hora 2027: 28 de marzo y 31 de octubre (IGN)', () => {
  assert.equal(lastSunday(2027, 3), 28);
  assert.equal(lastSunday(2027, 10), 31);
  const { adelanto, retraso } = cambiosDeHora(2027);
  assert.equal(new Date(adelanto).toISOString(), '2027-03-28T01:00:00.000Z');
  assert.equal(new Date(retraso).toISOString(), '2027-10-31T01:00:00.000Z');
});

test('calendario oficial de la UE 2030 y 2031', () => {
  assert.equal(lastSunday(2030, 3), 31);
  assert.equal(lastSunday(2030, 10), 27);
  assert.equal(lastSunday(2031, 3), 30);
  assert.equal(lastSunday(2031, 10), 26);
});

test('desfase: invierno +1, verano +2; Canarias una hora menos', () => {
  assert.equal(offset(Date.UTC(2027, 0, 15)), 1);
  assert.equal(offset(Date.UTC(2027, 6, 15)), 2);
  assert.equal(offset(Date.UTC(2027, 6, 15), 'canarias'), 1);
  assert.equal(offset(Date.UTC(2027, 2, 28, 0, 59)), 1);
  assert.equal(offset(Date.UTC(2027, 2, 28, 1, 0)), 2);
});

test('tras el cambio de marzo amanece una hora más tarde en el reloj', () => {
  const a = solarDay(2027, 3, 27, MADRID.lat, MADRID.lon);
  const b = solarDay(2027, 3, 28, MADRID.lat, MADRID.lon);
  const toMin = (s) => s.split(':').reduce((h, m) => Number(h) * 60 + Number(m));
  const diff = toMin(hhmm(2027, 3, 28, b.rise)) - toMin(hhmm(2027, 3, 27, a.rise));
  assert.ok(diff >= 57 && diff <= 60, String(diff));
});
