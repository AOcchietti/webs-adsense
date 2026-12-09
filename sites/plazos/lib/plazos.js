// Cómputo de plazos administrativos (art. 30 de la Ley 39/2015):
// - Días: hábiles salvo que se diga otra cosa; se excluyen sábados, domingos y festivos.
//   Se cuentan desde el día siguiente a la notificación o publicación.
// - Meses: de fecha a fecha desde el día siguiente; acaba el mismo día del mes de vencimiento
//   (o el último día del mes si no existe).
// - Si el último día es inhábil, se prorroga al primer día hábil siguiente.
import { holidayMap, resolver } from '../../../shared/lib/regiones.js';

const DAY = 86400000;
export const DESDE = '2026-12-01';
export const HASTA = '2027-12-31';

// Diciembre de 2026: Resolución de 18 de noviembre de 2025 (calendario de días inhábiles de la AGE para 2026).
const DIC_2026 = { '2026-12-08': 'Inmaculada Concepción', '2026-12-25': 'Natividad del Señor' };
const DIC_2026_7 = new Set(['andalucia', 'aragon', 'asturias', 'cantabria', 'extremadura', 'murcia', 'la-rioja', 'castilla-y-leon', 'madrid', 'melilla']);

const toMs = (iso) => { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d); };
const toISO = (ms) => new Date(ms).toISOString().slice(0, 10);

export class FueraDeRango extends Error {}

export function contexto(regionId, locales = []) {
  const { region, variante } = resolver(regionId);
  if (!region) throw new Error(`Comunidad desconocida: ${regionId}`);
  const map = holidayMap(region, variante, locales.filter((d) => d && d.startsWith('2027')));
  for (const [d, n] of Object.entries(DIC_2026)) map.set(d, n);
  if (DIC_2026_7.has(region.slug)) map.set('2026-12-07', 'Lunes siguiente al Día de la Constitución');
  for (const d of locales) if (d && d.startsWith('2026-12')) map.set(d, 'Fiesta local');
  return { map, region };
}

export function motivo(iso, ctx) {
  const dow = new Date(toMs(iso)).getUTCDay();
  if (dow === 6) return 'sábado';
  if (dow === 0) return 'domingo';
  return ctx.map.get(iso) ?? null;
}

const check = (iso) => {
  if (iso < DESDE || iso > HASTA) throw new FueraDeRango(`El cálculo llega al ${iso}, fuera del calendario disponible (diciembre de 2026 a diciembre de 2027).`);
};

function siguienteHabil(iso, ctx, saltados) {
  let ms = toMs(iso);
  for (;;) {
    const d = toISO(ms);
    check(d);
    const m = motivo(d, ctx);
    if (!m) return d;
    saltados.push({ fecha: d, motivo: m });
    ms += DAY;
  }
}

/** Plazo de n días hábiles desde la notificación. */
export function diasHabiles(notif, n, ctx) {
  check(notif);
  const contados = [];
  const saltados = [];
  let ms = toMs(notif);
  while (contados.length < n) {
    ms += DAY;
    const d = toISO(ms);
    check(d);
    const m = motivo(d, ctx);
    if (m) saltados.push({ fecha: d, motivo: m });
    else contados.push(d);
  }
  return { vence: contados[contados.length - 1], contados, saltados, prorroga: false };
}

/** Plazo de n días naturales (si el último es inhábil, se prorroga). */
export function diasNaturales(notif, n, ctx) {
  check(notif);
  const fin = toISO(toMs(notif) + n * DAY);
  const saltados = [];
  const vence = siguienteHabil(fin, ctx, saltados);
  return { vence, contados: [], saltados, prorroga: vence !== fin, finNominal: fin };
}

/** Plazo de n meses, de fecha a fecha. */
export function meses(notif, n, ctx) {
  check(notif);
  const [y, m, d] = notif.split('-').map(Number);
  const total = y * 12 + (m - 1) + n;
  const ny = Math.floor(total / 12), nm = (total % 12) + 1;
  const last = new Date(Date.UTC(ny, nm, 0)).getUTCDate();
  const fin = `${ny}-${String(nm).padStart(2, '0')}-${String(Math.min(d, last)).padStart(2, '0')}`;
  const saltados = [];
  const vence = siguienteHabil(fin, ctx, saltados);
  return { vence, contados: [], saltados, prorroga: vence !== fin, finNominal: fin };
}
