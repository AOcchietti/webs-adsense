import { solarDay, localMin, hhmm, cambiosDeHora } from '@shared/lib/sol.js';

export const W = 960;
export const H = 330;
const X0 = 46, X1 = W - 10, Y0 = 14, Y1 = H - 30;

/** Datos de luz de un año para una ciudad. */
export function serie(year, lat, lon, zona = 'peninsula') {
  const out = [];
  for (let ms = Date.UTC(year, 0, 1); ms < Date.UTC(year + 1, 0, 1); ms += 86400000) {
    const d = new Date(ms);
    const y = d.getUTCFullYear(), m = d.getUTCMonth() + 1, dd = d.getUTCDate();
    const s = solarDay(y, m, dd, lat, lon);
    out.push({
      y, m, d: dd,
      rise: localMin(y, m, dd, s.rise, zona),
      set: localMin(y, m, dd, s.set, zona),
      riseTxt: hhmm(y, m, dd, s.rise, zona),
      setTxt: hhmm(y, m, dd, s.set, zona),
      len: s.set - s.rise,
    });
  }
  return out;
}

const fmtLen = (min) => `${Math.floor(min / 60)} h ${String(Math.round(min % 60)).padStart(2, '0')} min`;

export function kpis(s) {
  const by = (k, dir) => s.reduce((a, b) => (dir * (b[k] - a[k]) > 0 ? b : a));
  const earliest = by('rise', -1);
  const latest = by('set', 1);
  const longest = by('len', 1);
  const shortest = by('len', -1);
  return {
    earliest: { txt: earliest.riseTxt, d: earliest },
    latest: { txt: latest.setTxt, d: latest },
    longest: { txt: fmtLen(longest.len), d: longest },
    shortest: { txt: fmtLen(shortest.len), d: shortest },
  };
}

const xOf = (i, n) => X0 + (i / (n - 1)) * (X1 - X0);
const yOf = (min) => Y0 + (min / 1440) * (Y1 - Y0);

/** Polígono de horas de luz (en hora oficial, con los saltos del cambio de hora). */
export function lightPath(s) {
  const n = s.length;
  const top = s.map((p, i) => `${xOf(i, n).toFixed(1)},${yOf(p.rise).toFixed(1)}`);
  const bottom = s.map((p, i) => `${xOf(i, n).toFixed(1)},${yOf(p.set).toFixed(1)}`).reverse();
  return `M${top.join('L')}L${bottom.join('L')}Z`;
}

export function frame(year) {
  const n = (Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / 86400000;
  const { adelanto, retraso } = cambiosDeHora(year);
  const dayIdx = (ms) => Math.floor((ms - Date.UTC(year, 0, 1)) / 86400000);
  const months = Array.from({ length: 12 }, (_, m) => ({
    x: xOf(dayIdx(Date.UTC(year, m, 1)), n),
    label: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][m],
  }));
  const hours = [0, 6, 12, 18, 24].map((h) => ({ y: yOf(h * 60), label: `${String(h).padStart(2, '0')}:00` }));
  return {
    n, months, hours,
    dst: { x0: xOf(dayIdx(adelanto), n), x1: xOf(dayIdx(retraso), n) },
    X0, X1, Y0, Y1,
  };
}
