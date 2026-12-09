// Salida y puesta del Sol (algoritmo de la NOAA, precisión de ~1 minuto)
// y hora oficial española con los cambios de hora de la UE.

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;

function julianDay(ms) {
  return ms / 86400000 + 2440587.5;
}

function solarParams(jd) {
  const T = (jd - 2451545) / 36525;
  const L0 = (280.46646 + T * (36000.76983 + T * 0.0003032)) % 360;
  const M = 357.52911 + T * (35999.05029 - 0.0001537 * T);
  const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
  const C =
    Math.sin(M * RAD) * (1.914602 - T * (0.004817 + 0.000014 * T)) +
    Math.sin(2 * M * RAD) * (0.019993 - 0.000101 * T) +
    Math.sin(3 * M * RAD) * 0.000289;
  const trueLong = L0 + C;
  const omega = 125.04 - 1934.136 * T;
  const lambda = trueLong - 0.00569 - 0.00478 * Math.sin(omega * RAD);
  const eps0 = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60;
  const eps = eps0 + 0.00256 * Math.cos(omega * RAD);
  const decl = Math.asin(Math.sin(eps * RAD) * Math.sin(lambda * RAD));
  const y = Math.tan((eps / 2) * RAD) ** 2;
  const eqTime =
    4 *
    DEG *
    (y * Math.sin(2 * L0 * RAD) -
      2 * e * Math.sin(M * RAD) +
      4 * e * y * Math.sin(M * RAD) * Math.cos(2 * L0 * RAD) -
      0.5 * y * y * Math.sin(4 * L0 * RAD) -
      1.25 * e * e * Math.sin(2 * M * RAD));
  return { decl, eqTime };
}

/**
 * Salida y puesta del Sol para una fecha (y, m, d) en minutos UTC desde la medianoche UTC.
 * Devuelve null en salida/puesta si no hay (no ocurre en España).
 */
export function solarDay(y, m, d, lat, lon) {
  const base = Date.UTC(y, m - 1, d);
  let noon = 720 - 4 * lon;
  let rise = null;
  let set = null;
  for (let i = 0; i < 2; i++) {
    const { decl, eqTime } = solarParams(julianDay(base + noon * 60000));
    noon = 720 - 4 * lon - eqTime;
    const cosH = Math.cos(90.833 * RAD) / (Math.cos(lat * RAD) * Math.cos(decl)) - Math.tan(lat * RAD) * Math.tan(decl);
    if (cosH < -1 || cosH > 1) return { noon, rise: null, set: null };
    const H = Math.acos(cosH) * DEG;
    rise = noon - 4 * H;
    set = noon + 4 * H;
  }
  return { noon, rise, set };
}

/** Último domingo de un mes (UTC). */
export function lastSunday(y, m) {
  const last = new Date(Date.UTC(y, m, 0));
  return last.getUTCDate() - last.getUTCDay();
}

/** Instantes UTC de los cambios de hora de la UE en un año: 01:00 UTC del último domingo de marzo y de octubre. */
export function cambiosDeHora(y) {
  return {
    adelanto: Date.UTC(y, 2, lastSunday(y, 3), 1),
    retraso: Date.UTC(y, 9, lastSunday(y, 10), 1),
  };
}

/** Desfase respecto a UTC (horas) en un instante. zona: 'peninsula' | 'canarias'. */
export function offset(ms, zona = 'peninsula') {
  const y = new Date(ms).getUTCFullYear();
  const { adelanto, retraso } = cambiosDeHora(y);
  const base = zona === 'canarias' ? 0 : 1;
  return ms >= adelanto && ms < retraso ? base + 1 : base;
}

/** Minutos UTC de un día -> «hh:mm» en hora oficial. */
export function hhmm(y, m, d, minutosUTC, zona = 'peninsula') {
  if (minutosUTC == null) return '—';
  const ms = Date.UTC(y, m - 1, d) + minutosUTC * 60000;
  const local = ms + offset(ms, zona) * 3600000;
  const t = new Date(Math.round(local / 60000) * 60000);
  return `${String(t.getUTCHours()).padStart(2, '0')}:${String(t.getUTCMinutes()).padStart(2, '0')}`;
}

/** Minutos desde la medianoche local para dibujar (puede pasar de 1440). */
export function localMin(y, m, d, minutosUTC, zona = 'peninsula') {
  const ms = Date.UTC(y, m - 1, d) + minutosUTC * 60000;
  return minutosUTC + offset(ms, zona) * 60;
}
