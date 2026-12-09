// Circunstancias locales de un eclipse solar a partir de sus elementos besselianos
// (método de la Explanatory Supplement to the Astronomical Almanac y de
// J. Meeus, «Elements of Solar Eclipses»). Sin dependencias: funciona igual en
// el navegador y en Node.

const RAD = Math.PI / 180;

/** Elementos besselianos del eclipse total del 2 de agosto de 2027 (F. Espenak, EclipseWise). */
export const ECLIPSE_2027 = {
  id: '2027-08-02',
  fecha: { y: 2027, m: 8, d: 2 },
  t0: 10, // horas TD
  deltaT: 72.8, // segundos
  x: [-0.01977, 0.54471, -0.00004, -0.00001],
  y: [0.16007, -0.21116, -0.00012, 0],
  d: [17.7625, -0.0102, 0],
  l1: [0.53062, 0.00001, -0.00001],
  l2: [-0.01546, 0.00001, -0.00001],
  mu: [328.4225, 15.0021, 0],
  tanf1: 0.0046064,
  tanf2: 0.0045834,
};

const poly = (c, t) => c.reduce((s, a, i) => s + a * t ** i, 0);
const dpoly = (c, t) => c.reduce((s, a, i) => (i ? s + i * a * t ** (i - 1) : s), 0);

function geocentric(latDeg, altM) {
  const phi = latDeg * RAD;
  const u = Math.atan(0.99664719 * Math.tan(phi));
  const h = altM / 6378140;
  return {
    rs: 0.99664719 * Math.sin(u) + h * Math.sin(phi),
    rc: Math.cos(u) + h * Math.cos(phi),
  };
}

/** Estado geométrico del observador en el instante t (horas desde t0). */
function state(E, obs, t) {
  const x = poly(E.x, t), y = poly(E.y, t);
  const xp = dpoly(E.x, t), yp = dpoly(E.y, t);
  const d = poly(E.d, t) * RAD;
  const dp = dpoly(E.d, t) * RAD;
  const mu = poly(E.mu, t);
  const mup = dpoly(E.mu, t) * RAD;
  const l1 = poly(E.l1, t), l2 = poly(E.l2, t);

  const H = (mu + obs.lon - 0.00417807 * E.deltaT) * RAD;
  const xi = obs.rc * Math.sin(H);
  const eta = obs.rs * Math.cos(d) - obs.rc * Math.cos(H) * Math.sin(d);
  const zeta = obs.rs * Math.sin(d) + obs.rc * Math.cos(H) * Math.cos(d);
  const xip = mup * obs.rc * Math.cos(H);
  const etap = mup * xi * Math.sin(d) - zeta * dp;

  const u = x - xi, v = y - eta;
  const a = xp - xip, b = yp - etap;
  const n2 = a * a + b * b;
  const L1 = l1 - zeta * E.tanf1;
  const L2 = l2 - zeta * E.tanf2;
  return { u, v, a, b, n2, n: Math.sqrt(n2), L1, L2, zeta };
}

function maximum(E, obs) {
  let t = 0;
  for (let i = 0; i < 20; i++) {
    const s = state(E, obs, t);
    const dt = -(s.u * s.a + s.v * s.b) / s.n2;
    t += dt;
    if (Math.abs(dt) < 1e-7) break;
  }
  return t;
}

/** Instante de contacto. which: 'L1'|'L2'; sign: -1 inicio, +1 fin. null si no hay. */
function contact(E, obs, tStart, which, sign) {
  let t = tStart;
  for (let i = 0; i < 30; i++) {
    const s = state(E, obs, t);
    const L = Math.abs(s[which]);
    const S = (s.a * s.v - s.u * s.b) / (s.n * L);
    if (Math.abs(S) > 1) return null;
    const tau = -(s.u * s.a + s.v * s.b) / s.n2 + sign * (L / s.n) * Math.sqrt(1 - S * S);
    t += tau;
    if (Math.abs(tau) < 1e-7) return t;
  }
  return t;
}

/** Superficie del Sol tapada (0–1) para separación m y radios del Sol y la Luna. */
function obscuration(m, rs, rm) {
  if (m >= rs + rm) return 0;
  if (m <= rm - rs) return 1;
  if (m <= rs - rm) return (rm * rm) / (rs * rs);
  const a1 = rs * rs * Math.acos((m * m + rs * rs - rm * rm) / (2 * m * rs));
  const a2 = rm * rm * Math.acos((m * m + rm * rm - rs * rs) / (2 * m * rm));
  const a3 = 0.5 * Math.sqrt((-m + rs + rm) * (m + rs - rm) * (m - rs + rm) * (m + rs + rm));
  return (a1 + a2 - a3) / (Math.PI * rs * rs);
}

/** Convierte t (h desde t0, TD) en milisegundos UTC. */
function toUTC(E, t) {
  const { y, m, d } = E.fecha;
  return Date.UTC(y, m - 1, d) + (E.t0 + t) * 3600000 - E.deltaT * 1000;
}

/**
 * Circunstancias locales. lat/lon en grados (lon este positiva), alt en metros.
 * Devuelve instantes en ms UTC, magnitud, oscurecimiento y duración de la totalidad.
 */
export function localCircumstances(E, { lat, lon, alt = 0 }) {
  const obs = { ...geocentric(lat, alt), lon };
  const tm = maximum(E, obs);
  const s = state(E, obs, tm);
  const m = Math.sqrt(s.u * s.u + s.v * s.v);
  const magnitude = (s.L1 - m) / (s.L1 + s.L2);
  const visible = m < s.L1;

  const rSun = (s.L1 + s.L2) / 2;
  const rMoon = (s.L1 - s.L2) / 2;
  const total = s.L2 < 0 && m < Math.abs(s.L2);
  const annular = s.L2 > 0 && m < s.L2;

  const t1 = visible ? contact(E, obs, tm, 'L1', -1) : null;
  const t4 = visible ? contact(E, obs, tm, 'L1', +1) : null;
  const t2 = total || annular ? contact(E, obs, tm, 'L2', -1) : null;
  const t3 = total || annular ? contact(E, obs, tm, 'L2', +1) : null;

  const sunAlt = Math.asin(Math.max(-1, Math.min(1, s.zeta))) / RAD;

  return {
    visible,
    type: total ? 'total' : annular ? 'anular' : visible ? 'parcial' : 'ninguno',
    magnitude: visible ? magnitude : 0,
    obscuration: visible ? obscuration(m, rSun, rMoon) : 0,
    moonSunRatio: rMoon / rSun,
    // Separación de centros en radios solares (para dibujar el eclipse)
    separation: m / rSun,
    sunAltitude: sunAlt,
    c1: t1 == null ? null : toUTC(E, t1),
    c2: t2 == null ? null : toUTC(E, t2),
    max: toUTC(E, tm),
    c3: t3 == null ? null : toUTC(E, t3),
    c4: t4 == null ? null : toUTC(E, t4),
    duration: t2 != null && t3 != null ? (t3 - t2) * 3600 : 0,
  };
}

/** Hora oficial peninsular (CEST en agosto: UTC+2) o de Canarias (WEST: UTC+1). */
export function horaOficial(ms, zona = 'peninsula') {
  if (ms == null) return null;
  const off = zona === 'canarias' ? 1 : 2;
  const d = new Date(ms + off * 3600000);
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  const ss = String(d.getUTCSeconds()).padStart(2, '0');
  return { hm: `${hh}:${mm}`, hms: `${hh}:${mm}:${ss}` };
}

export function formatDuracion(seg) {
  const s = Math.round(seg);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return m ? `${m} min ${String(r).padStart(2, '0')} s` : `${r} s`;
}

/**
 * Posición aparente de la Luna respecto al Sol en el instante ms (UTC), en radios solares.
 * Vista esquemática: el oeste a la derecha y el norte arriba, sin girar por el horizonte.
 */
export function positionAt(E, { lat, lon, alt = 0 }, ms) {
  const obs = { ...geocentric(lat, alt), lon };
  const { y, m, d } = E.fecha;
  const t = (ms + E.deltaT * 1000 - Date.UTC(y, m - 1, d)) / 3600000 - E.t0;
  const s = state(E, obs, t);
  const rSun = (s.L1 + s.L2) / 2;
  const rMoon = (s.L1 - s.L2) / 2;
  const sep = Math.sqrt(s.u * s.u + s.v * s.v);
  return {
    dx: -s.u / rSun,
    dy: -s.v / rSun,
    ratio: rMoon / rSun,
    obscuration: obscuration(sep, rSun, rMoon),
  };
}
