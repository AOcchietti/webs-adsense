// Periodicidad de la ITV (Real Decreto 920/2017) y regla de los 30 días (art. 6.5).

export const TIPOS = {
  turismo: { nombre: 'Turismo o autocaravana de uso particular', exento: 4, freq: (edad) => (edad < 10 ? 24 : 12) },
  moto: { nombre: 'Motocicleta, quad o cuadriciclo', exento: 4, freq: () => 24 },
  ciclomotor: { nombre: 'Ciclomotor', exento: 3, freq: () => 24 },
  furgoneta: { nombre: 'Furgoneta de mercancías (hasta 3.500 kg)', exento: 2, freq: (edad) => (edad < 6 ? 24 : edad < 10 ? 12 : 6) },
};

const parse = (iso) => { const [y, m, d] = iso.split('-').map(Number); return { y, m, d }; };
const iso = ({ y, m, d }) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

/** Suma meses respetando el fin de mes (31 de enero + 1 mes = 28/29 de febrero). */
export function addMonths(isoDate, n) {
  const { y, m, d } = parse(isoDate);
  const total = y * 12 + (m - 1) + n;
  const ny = Math.floor(total / 12), nm = (total % 12) + 1;
  const last = new Date(Date.UTC(ny, nm, 0)).getUTCDate();
  return iso({ y: ny, m: nm, d: Math.min(d, last) });
}

export function addDays(isoDate, n) {
  const { y, m, d } = parse(isoDate);
  return new Date(Date.UTC(y, m - 1, d) + n * 86400000).toISOString().slice(0, 10);
}

/** Edad en años completos entre dos fechas ISO. */
export function edad(desde, hasta) {
  const a = parse(desde), b = parse(hasta);
  let e = b.y - a.y;
  if (b.m < a.m || (b.m === a.m && b.d < a.d)) e--;
  return e;
}

/**
 * Calendario de vencimientos. Si se conoce el vencimiento actual (pegatina o informe), se parte de él;
 * si no, se calcula desde la primera matriculación.
 */
export function calendario(tipo, matriculacion, { vencimiento = null, n = 6 } = {}) {
  const t = TIPOS[tipo];
  const out = [];
  let fecha = vencimiento ?? addMonths(matriculacion, t.exento * 12);
  for (let i = 0; i < n; i++) {
    out.push(fecha);
    fecha = addMonths(fecha, t.freq(edad(matriculacion, fecha)));
  }
  return out;
}

/** Próximo vencimiento a partir de hoy y ventana sin perder días (30 días naturales antes). */
export function proxima(tipo, matriculacion, hoy, opciones = {}) {
  const cal = calendario(tipo, matriculacion, { ...opciones, n: 80 });
  const next = cal.find((f) => f >= hoy) ?? cal[cal.length - 1];
  const idx = cal.indexOf(next);
  return { fecha: next, desde: addDays(next, -30), siguientes: cal.slice(idx + 1, idx + 5), exento: idx === 0 && !opciones.vencimiento };
}
