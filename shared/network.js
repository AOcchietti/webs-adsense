// Red de webs. Cada una se publica en un subdominio del dominio principal (ROOT_DOMAIN).
// La portada ocupa el dominio raíz, salvo que PORTADA_SUB indique un subdominio: así la red
// puede vivir dentro de un dominio que ya tiene otra web en la raíz (p. ej. a2wdstudio.com).

const env = globalThis.process?.env ?? {};
export const ROOT_DOMAIN = (env.ROOT_DOMAIN || 'infocurioso.com').toLowerCase();
export const PORTADA_SUB = (env.PORTADA_SUB || '').toLowerCase().replace(/\.$/, '');

export const SITES = [
  {
    id: 'portada',
    sub: PORTADA_SUB,
    name: 'Infocurioso',
    pitch: 'Datos útiles y fechas clave de España, con cuenta atrás',
  },
  {
    id: 'festivos',
    sub: 'festivos',
    name: 'Festivos y Puentes',
    pitch: 'Festivos de 2027 y los puentes de tu comunidad',
  },
  {
    id: 'eclipse',
    sub: 'eclipse',
    name: 'Eclipse 2027',
    pitch: 'A qué hora y cuánto dura el eclipse desde tu ciudad',
  },
  {
    id: 'loteria',
    sub: 'loteria',
    name: 'Lotería neta',
    pitch: 'Cuánto te queda de un premio después de Hacienda',
  },
  {
    id: 'hora',
    sub: 'hora',
    name: 'Cambio de hora',
    pitch: 'Cuándo cambia la hora y cuánta luz gana tu ciudad',
  },
  {
    id: 'hipoteca',
    sub: 'hipoteca',
    name: 'Plazo o cuota',
    pitch: 'Qué te ahorra más al amortizar tu hipoteca',
  },
  {
    id: 'emergencia',
    sub: 'kit',
    name: 'Kit 72 horas',
    pitch: 'Tu kit de emergencia calculado para tu casa',
  },
  {
    id: 'itv',
    sub: 'itv',
    name: 'Cuándo toca la ITV',
    pitch: 'La fecha de tu próxima ITV según tu vehículo',
  },
  {
    id: 'luna',
    sub: 'luna',
    name: 'Luna 2027',
    pitch: 'Fases de la Luna, superlunas y lluvias de estrellas',
  },
  {
    id: 'plazos',
    sub: 'plazos',
    name: 'Días hábiles',
    pitch: 'Calcula cuándo vence un plazo administrativo',
  },
];

export function getSite(id) {
  const s = SITES.find((x) => x.id === id);
  if (!s) throw new Error(`Web desconocida: ${id}. Opciones: ${SITES.map((x) => x.id).join(', ')}`);
  return s;
}

export function hostOf(site, root = ROOT_DOMAIN) {
  return site.sub ? `${site.sub}.${root}` : root;
}

export function urlOf(site, root = ROOT_DOMAIN) {
  return `https://${hostOf(site, root)}/`;
}

export function linkTo(id, path = '', root = ROOT_DOMAIN) {
  return new URL(path.replace(/^\//, ''), urlOf(getSite(id), root)).href;
}
