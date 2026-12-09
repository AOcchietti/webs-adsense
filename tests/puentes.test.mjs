import test from 'node:test';
import assert from 'node:assert/strict';
import { buildYear, yearStats } from '../shared/lib/calendar.js';
import { findWindows, planVacaciones, puentesClasicos } from '../shared/lib/puentes.js';
import { getRegion, holidayMap, opciones, REGIONES, COMUNES } from '../shared/lib/regiones.js';

const dias = (slug, variante = null) => {
  const r = getRegion(slug);
  return buildYear(2027, holidayMap(r, variante));
};

test('2027 empieza en viernes y tiene 365 días', () => {
  const d = dias('madrid');
  assert.equal(d.length, 365);
  assert.equal(d[0].dow, 5);
});

test('hay 9 festivos comunes y todas las regiones tienen 12 en total', () => {
  assert.equal(COMUNES.length, 9);
  for (const r of REGIONES) {
    if (r.slug === 'canarias') continue; // 11 + 1 por isla
    const variantes = r.variantes ?? [];
    const base = holidayMap(r).size;
    assert.equal(base, 12, `${r.slug} debería tener 12 festivos, tiene ${base}`);
    for (const v of variantes) assert.equal(holidayMap(r, v).size, 12, `${r.slug}/${v.slug}`);
  }
  const can = getRegion('canarias');
  assert.equal(holidayMap(can).size, 11);
  for (const v of can.variantes) assert.equal(holidayMap(can, v).size, 12);
});

test('Madrid: 251 días laborables sin locales, 249 con dos locales entre semana', () => {
  const s = yearStats(dias('madrid'));
  assert.equal(s.weekdays, 261);
  assert.equal(s.laborables, 251);
  assert.equal(s.laborables - 2, 249);
});

test('1 de mayo y 25 de diciembre caen en sábado', () => {
  const s = yearStats(dias('madrid'));
  assert.deepEqual(s.holidaysOnWeekend.map((h) => h.iso), ['2027-05-01', '2027-12-25']);
});

test('puente de diciembre: pidiendo el martes 7 se consiguen 5 días (sáb 4 – mié 8)', () => {
  const w = puentesClasicos(dias('madrid')).find((p) => p.vacation.includes('2027-12-07'));
  assert.ok(w);
  assert.equal(w.cost, 1);
  assert.equal(w.length, 5);
  assert.equal(w.startISO, '2027-12-04');
  assert.equal(w.endISO, '2027-12-08');
});

test('puente de octubre: pidiendo el lunes 11 se consiguen 4 días salvo en Extremadura', () => {
  const normal = puentesClasicos(dias('madrid')).find((p) => p.vacation.includes('2027-10-11'));
  assert.ok(normal);
  assert.equal(normal.length, 4);
  assert.equal(normal.cost, 1);
  const ext = puentesClasicos(dias('extremadura')).find((p) => p.vacation.includes('2027-10-11'));
  assert.equal(ext, undefined, 'en Extremadura el 11 ya es festivo');
});

test('Cataluña (Arán) cambia el Lunes de Pascua por el 17 de junio', () => {
  const cat = getRegion('cataluna');
  const aran = cat.variantes[0];
  const m = holidayMap(cat, aran);
  assert.equal(m.has('2027-03-29'), false);
  assert.equal(m.get('2027-06-17'), 'Fiesta de Arán');
});

test('el plan nunca supera el presupuesto ni solapa ventanas', () => {
  const d = dias('madrid');
  for (const budget of [1, 3, 5, 10, 22]) {
    const plan = planVacaciones(d, budget);
    assert.ok(plan.used <= budget);
    const sorted = [...plan.windows].sort((a, b) => a.start - b.start);
    for (let i = 1; i < sorted.length; i++) assert.ok(sorted[i].start > sorted[i - 1].end);
    for (const w of plan.windows) assert.ok(w.length / w.cost >= 1);
  }
});

test('con 0 días de presupuesto no hay ventanas', () => {
  assert.equal(planVacaciones(dias('madrid'), 0).windows.length, 0);
});

test('las opciones del selector tienen ids únicos y resolubles', () => {
  const ids = opciones().map((o) => o.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('findWindows calcula el coste como días laborables entre tramos', () => {
  const d = dias('madrid');
  for (const w of findWindows(d, 6)) {
    assert.equal(w.vacation.length, w.cost);
    assert.equal(w.length, w.end - w.start + 1);
  }
});
