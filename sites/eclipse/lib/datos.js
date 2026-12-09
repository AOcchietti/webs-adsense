// Circunstancias precalculadas para las páginas estáticas.
import { CIUDADES, zonaDe } from '@shared/data/ciudades.js';
import { ECLIPSE_2027, localCircumstances } from './eclipse.js';
import { distanciaKm } from './format.js';

export const FILAS = CIUDADES.map((c) => ({ ...c, zona: zonaDe(c), lc: localCircumstances(ECLIPSE_2027, c) }));
export const TOTALES = FILAS.filter((f) => f.lc.type === 'total').sort((a, b) => b.lc.duration - a.lc.duration);
export const CAPITALES = FILAS.filter((f) => f.capital).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

/** Localidad con totalidad más cercana a una ciudad. */
export function totalidadCercana(c) {
  return TOTALES.map((t) => ({ ...t, km: distanciaKm(c, t) })).sort((a, b) => a.km - b.km)[0];
}

export function diasHasta(fechaISO = '2027-08-02', hoy = new Date()) {
  const [y, m, d] = fechaISO.split('-').map(Number);
  return Math.ceil((Date.UTC(y, m - 1, d) - Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth(), hoy.getUTCDate())) / 86400000);
}
