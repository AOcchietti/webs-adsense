import test from 'node:test';
import assert from 'node:assert/strict';
import { ECLIPSE_2027, localCircumstances, horaOficial, positionAt } from '../sites/eclipse/lib/eclipse.js';
import { CIUDADES } from '../shared/data/ciudades.js';

const c = (slug) => CIUDADES.find((x) => x.slug === slug);
const lc = (slug) => localCircumstances(ECLIPSE_2027, c(slug));

// Referencias: IGN (astronomia.ign.es) y tablas por municipio basadas en el IGN
const IGN = { cadiz: 174, ceuta: 288, melilla: 274, tarifa: 278, algeciras: 266, conil: 240, malaga: 108, estepona: 216, manilva: 227 };

test('la duración de la totalidad coincide con el IGN con un margen de 4 s', () => {
  for (const [slug, seg] of Object.entries(IGN)) {
    const r = lc(slug);
    assert.equal(r.type, 'total', slug);
    assert.ok(Math.abs(r.duration - seg) <= 4, `${slug}: ${r.duration.toFixed(1)} s frente a ${seg} s`);
  }
});

test('la totalidad empieza a la hora del IGN en Cádiz (10:45), Málaga (10:48) y Melilla (10:48)', () => {
  assert.equal(horaOficial(lc('cadiz').c2).hm, '10:45');
  assert.equal(horaOficial(lc('malaga').c2).hm, '10:48');
  assert.equal(horaOficial(lc('melilla').c2).hm, '10:48');
});

test('Sevilla, Granada, Almería y Madrid lo ven parcial; el máximo en Madrid es a las 10:51', () => {
  for (const s of ['sevilla', 'granada', 'almeria', 'madrid']) assert.equal(lc(s).type, 'parcial', s);
  assert.equal(horaOficial(lc('madrid').max).hm, '10:51');
});

test('el oscurecimiento en el resto de España es al menos del 70 %', () => {
  for (const ciudad of CIUDADES.filter((x) => x.capital && x.zona !== 'canarias')) {
    const r = localCircumstances(ECLIPSE_2027, ciudad);
    assert.ok(r.obscuration >= 0.7, `${ciudad.slug}: ${(r.obscuration * 100).toFixed(1)} %`);
  }
});

test('los contactos van en orden y la Luna tapa todo el Sol en el máximo de Tarifa', () => {
  const r = lc('tarifa');
  assert.ok(r.c1 < r.c2 && r.c2 < r.max && r.max < r.c3 && r.c3 < r.c4);
  const p = positionAt(ECLIPSE_2027, c('tarifa'), r.max);
  assert.equal(p.obscuration, 1);
  assert.ok(p.ratio > 1);
});
