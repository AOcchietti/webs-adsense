// Todas las fechas se manejan como milisegundos UTC a medianoche para evitar
// problemas de zona horaria o cambio de hora.

export const DAY = 86400000;

export const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

export const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
export const DIAS_CORTOS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];

export function parseISO(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function toISO(ms) {
  return new Date(ms).toISOString().slice(0, 10);
}

export function weekday(ms) {
  return new Date(ms).getUTCDay();
}

export function parts(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return { y, m, d };
}

/** «viernes 1 de enero» */
export function formatLong(iso) {
  const ms = parseISO(iso);
  const { d, m } = parts(iso);
  return `${DIAS[weekday(ms)]} ${d} de ${MESES[m - 1]}`;
}

/** «vie 1 ene» */
export function formatShort(iso) {
  const ms = parseISO(iso);
  const { d, m } = parts(iso);
  return `${DIAS_CORTOS[weekday(ms)]} ${d} ${MESES[m - 1].slice(0, 3)}`;
}

/** «1 de enero» */
export function formatDayMonth(iso) {
  const { d, m } = parts(iso);
  return `${d} de ${MESES[m - 1]}`;
}

export function isWeekend(ms) {
  const w = weekday(ms);
  return w === 0 || w === 6;
}
