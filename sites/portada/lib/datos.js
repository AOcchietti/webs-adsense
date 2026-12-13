// Datos curiosos calculados en el momento de compilar, con las mismas funciones que usa cada herramienta.
import { neto } from '../../loteria/lib/premios.js';
import { TOTALES } from '../../eclipse/lib/datos.js';
import { formatDuracion } from '../../eclipse/lib/eclipse.js';
import { comparar } from '../../hipoteca/lib/hipoteca.js';
import { agua } from '../../emergencia/lib/kit.js';
import { TIPOS } from '../../itv/lib/itv.js';
import { SUPERLUNAS } from '../../luna/lib/luna.js';
import { solarDay } from '@shared/lib/sol.js';
import { buildYear } from '@shared/lib/calendar.js';
import { puentesClasicos } from '@shared/lib/puentes.js';
import { COMUNES, YEAR } from '@shared/lib/regiones.js';

const miles = (n) => Math.round(n).toLocaleString('es-ES');
const horas = (min) => `${Math.floor(min / 60)} h ${Math.round(min % 60)} min`;

const gordo = neto(400000);
const eclipseTop = TOTALES[0];
const hip = comparar({ capital: 150000, interes: 3, años: 25, extra: 20000, comision: 0 });
const luzMadrid = (m, d) => { const s = solarDay(2027, m, d, 40.4168, -3.7038); return s.set - s.rise; };
const puentes = puentesClasicos(buildYear(YEAR, new Map(COMUNES.map((h) => [h.date, h.name]))), 1);
const diciembre = puentes.reduce((a, b) => (b.length > a.length ? b : a));
const superluna = Object.entries(SUPERLUNAS)[0];

export const DATOS = [
  { web: 'loteria', valor: `${miles(gordo.hacienda)} €`, texto: 'se queda Hacienda de cada décimo premiado con el Gordo de Navidad, que es de 400.000 €.', accion: 'Calcula cuánto te queda' },
  { web: 'eclipse', valor: formatDuracion(eclipseTop.lc.duration), texto: `de oscuridad total tendrá ${eclipseTop.nombre} durante el eclipse de Sol del 2 de agosto de 2027.`, accion: 'Mira la hora en tu ciudad' },
  { web: 'festivos', valor: `${diciembre.length} días`, texto: `seguidos de descanso en el puente de diciembre de ${YEAR} pidiendo solo el martes 7, en toda España.`, accion: 'Busca los puentes de tu comunidad' },
  { web: 'hora', valor: horas(luzMadrid(6, 21) - luzMadrid(12, 21)), texto: 'más de luz tiene Madrid el 21 de junio que el 21 de diciembre.', accion: 'Mira la luz de tu ciudad' },
  { web: 'hipoteca', valor: `${miles(hip.plazo.ahorro - hip.cuota.ahorro)} €`, texto: 'más de ahorro al amortizar 20.000 € reduciendo plazo en vez de cuota, en una hipoteca de 150.000 € al 3 % a 25 años.', accion: 'Haz tu cálculo' },
  { web: 'emergencia', valor: `${agua({ personas: 4, cocinar: false }).litros} litros`, texto: 'de agua solo para beber necesita una familia de cuatro para pasar 72 horas sin suministro.', accion: 'Prepara tu kit' },
  { web: 'luna', valor: superluna[1], texto: `separarán la Tierra de la Luna el ${Number(superluna[0].slice(8))} de enero de 2027: la superluna del año.`, accion: 'Ver las lunas de 2027' },
  { web: 'itv', valor: `${TIPOS.turismo.exento} años`, texto: 'puede circular un turismo nuevo antes de su primera ITV; después, cada dos años hasta que cumple diez.', accion: 'Calcula tu próxima ITV' },
  { web: 'plazos', valor: '2016', texto: 'es el año desde el que los sábados ya no cuentan como días hábiles en los trámites con la Administración.', accion: 'Calcula un plazo' },
];

/** Un dato distinto cada día (la web se recompila a diario). */
export function datoDelDia(fecha = new Date()) {
  const inicio = Date.UTC(fecha.getUTCFullYear(), 0, 0);
  const dia = Math.floor((fecha.getTime() - inicio) / 86400000);
  return DATOS[dia % DATOS.length];
}
