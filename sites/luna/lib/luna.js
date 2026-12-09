// Fases de la Luna de 2027 según la Agenda Astronómica 2027 del IGN (hora oficial peninsular).
// Fechas en ISO con hora local; el desfase se aplica con offset() de sol.js.
import { offset } from '../../../shared/lib/sol.js';

export const FASES_2027 = [
  ['nueva', '2027-01-07 21:24'], ['creciente', '2027-01-15 21:34'], ['llena', '2027-01-22 13:17'], ['menguante', '2027-01-29 11:55'],
  ['nueva', '2027-02-06 16:56'], ['creciente', '2027-02-14 08:58'], ['llena', '2027-02-21 00:23'], ['menguante', '2027-02-28 06:16'],
  ['nueva', '2027-03-08 10:29'], ['creciente', '2027-03-15 17:25'], ['llena', '2027-03-22 11:44'], ['menguante', '2027-03-30 02:54'],
  ['nueva', '2027-04-07 01:51'], ['creciente', '2027-04-14 00:56'], ['llena', '2027-04-21 00:27'], ['menguante', '2027-04-28 22:18'],
  ['nueva', '2027-05-06 12:58'], ['creciente', '2027-05-13 06:44'], ['llena', '2027-05-20 12:59'], ['menguante', '2027-05-28 15:58'],
  ['nueva', '2027-06-04 21:40'], ['creciente', '2027-06-11 12:56'], ['llena', '2027-06-19 02:44'], ['menguante', '2027-06-27 06:54'],
  ['nueva', '2027-07-04 05:02'], ['creciente', '2027-07-10 20:39'], ['llena', '2027-07-18 17:45'], ['menguante', '2027-07-26 18:55'],
  ['nueva', '2027-08-02 12:05'], ['creciente', '2027-08-09 06:54'], ['llena', '2027-08-17 09:28'], ['menguante', '2027-08-25 04:27'],
  ['nueva', '2027-08-31 19:41'], ['creciente', '2027-09-07 20:31'], ['llena', '2027-09-16 01:03'], ['menguante', '2027-09-23 12:20'],
  ['nueva', '2027-09-30 04:36'], ['creciente', '2027-10-07 13:47'], ['llena', '2027-10-15 15:47'], ['menguante', '2027-10-22 19:29'],
  ['nueva', '2027-10-29 15:36'], ['creciente', '2027-11-06 08:59'], ['llena', '2027-11-14 04:25'], ['menguante', '2027-11-21 01:48'],
  ['nueva', '2027-11-28 04:24'], ['creciente', '2027-12-06 06:22'], ['llena', '2027-12-13 17:08'], ['menguante', '2027-12-20 10:11'],
  ['nueva', '2027-12-27 21:12'],
].map(([tipo, txt]) => {
  const [d, t] = txt.split(' ');
  const [y, m, dd] = d.split('-').map(Number);
  const [hh, mm] = t.split(':').map(Number);
  // Hora oficial -> UTC (probamos con el desfase de invierno y corregimos si cae en verano)
  let ms = Date.UTC(y, m - 1, dd, hh, mm) - 3600000;
  ms = Date.UTC(y, m - 1, dd, hh, mm) - offset(ms) * 3600000;
  return { tipo, fecha: d, hora: t, ms };
});

export const NOMBRES = {
  1: 'Luna del Lobo', 2: 'Luna de Nieve', 3: 'Luna del Gusano', 4: 'Luna Rosa', 5: 'Luna de las Flores', 6: 'Luna de Fresa',
  7: 'Luna del Ciervo', 8: 'Luna del Esturión', 9: 'Luna de la Cosecha', 10: 'Luna del Cazador', 11: 'Luna del Castor', 12: 'Luna Fría',
};

export const SUPERLUNAS = { '2027-01-22': '357.644 km', '2027-02-21': '363.306 km' };

export const ETIQUETA = { nueva: 'Luna nueva', creciente: 'Cuarto creciente', llena: 'Luna llena', menguante: 'Cuarto menguante' };

export const LLUVIAS = [
  { nombre: 'Cuadrántidas', max: '4 de enero, 04:25', zhr: '80', luna: 'Casi nueva: muy buenas condiciones' },
  { nombre: 'Líridas', max: '23 de abril, 03:40', zhr: '18', luna: 'Tres días después de la llena: malas condiciones' },
  { nombre: 'Eta Acuáridas', max: '6 de mayo, de día', zhr: '50', luna: 'Luna nueva: buenas antes del amanecer, sobre todo en el sur y Canarias' },
  { nombre: 'Perseidas', max: '13 de agosto, entre las 10:00 y las 12:00', zhr: '110', luna: 'Entre cuarto creciente y llena: mejor tras ocultarse la Luna, la noche del 12 al 13' },
  { nombre: 'Oriónidas', max: '22 de octubre', zhr: '20', luna: 'Cuarto menguante' },
  { nombre: 'Leónidas', max: '18 de noviembre, 07:00', zhr: '15', luna: 'Gibosa, pocos días después de la llena' },
  { nombre: 'Gemínidas', max: '14 de diciembre, 21:00', zhr: '150', luna: 'Llena el 13: la Luna estorba mucho' },
];

const SINODICO = 29.530588853 * 86400000;
const NUEVAS = FASES_2027.filter((f) => f.tipo === 'nueva').map((f) => f.ms);

/** Fracción del ciclo lunar (0 = nueva, 0,5 = llena) en un instante, interpolando entre lunas nuevas. */
export function fase(ms) {
  let prev = NUEVAS.filter((t) => t <= ms).pop();
  let next = NUEVAS.find((t) => t > ms);
  if (prev == null) prev = NUEVAS[0] - SINODICO * Math.ceil((NUEVAS[0] - ms) / SINODICO);
  if (next == null) next = prev + SINODICO;
  while (next - prev > SINODICO * 1.5) prev += SINODICO; // fuera de 2027
  return Math.min(0.9999, Math.max(0, (ms - prev) / (next - prev)));
}

export const iluminacion = (p) => (1 - Math.cos(2 * Math.PI * p)) / 2;

/** Trazado SVG de la parte iluminada de la Luna para la fracción p. */
export function litPath(p, r = 10, cx = 0, cy = 0) {
  const rx = Math.abs(Math.cos(2 * Math.PI * p)) * r;
  const top = `${cx},${cy - r}`, bot = `${cx},${cy + r}`;
  if (p < 0.5) {
    // creciente: luz a la derecha
    const sweepT = p < 0.25 ? 0 : 1;
    return `M${top}A${r},${r} 0 0 1 ${bot}A${rx},${r} 0 0 ${sweepT} ${top}Z`;
  }
  const sweepT = p < 0.75 ? 1 : 0;
  return `M${top}A${r},${r} 0 0 0 ${bot}A${rx},${r} 0 0 ${1 - sweepT} ${top}Z`;
}
