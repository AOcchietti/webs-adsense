import data from '../data/festivos-2027.json' with { type: 'json' };

export const YEAR = data.year;
export const FUENTE = data.fuente;
export const COMUNES = data.comunes;
export const REGIONES = data.regiones;

const ARTICULO = {
  madrid: 'la Comunidad de Madrid',
  murcia: 'la Región de Murcia',
  navarra: 'la Comunidad Foral de Navarra',
  'pais-vasco': 'el País Vasco',
  'comunidad-valenciana': 'la Comunidad Valenciana',
  baleares: 'las Islas Baleares',
};

/** Nombre con artículo cuando lo lleva: «la Comunidad de Madrid». */
export function conArticulo(region) {
  return ARTICULO[region.slug] ?? region.nombre;
}

export function getRegion(slug) {
  return REGIONES.find((r) => r.slug === slug);
}

/**
 * Mapa fecha -> nombre del festivo para una región (o variante insular/comarcal).
 * `locales` son hasta dos fechas ISO de fiestas locales del municipio.
 */
export function holidayMap(region, variante = null, locales = []) {
  const map = new Map();
  for (const h of COMUNES) map.set(h.date, h.name);
  const quita = new Set(variante?.quita ?? []);
  for (const h of region.extras) if (!quita.has(h.date)) map.set(h.date, h.name);
  if (variante) for (const h of variante.extras) map.set(h.date, h.name);
  for (const iso of locales.slice(0, 2)) if (iso) map.set(iso, 'Fiesta local');
  return map;
}

/** Lista plana para selectores: región base o cada variante. */
export function opciones() {
  const out = [];
  for (const r of REGIONES) {
    if (r.slug === 'canarias') {
      for (const v of r.variantes) {
        out.push({ id: `${r.slug}/${v.slug}`, label: `Canarias · ${v.nombre}`, region: r.slug, variante: v.slug });
      }
    } else {
      out.push({ id: r.slug, label: r.nombre, region: r.slug, variante: null });
      for (const v of r.variantes ?? []) {
        out.push({ id: `${r.slug}/${v.slug}`, label: v.nombre, region: r.slug, variante: v.slug });
      }
    }
  }
  return out;
}

export function resolver(id) {
  const [rs, vs] = id.split('/');
  const region = getRegion(rs);
  const variante = vs ? region?.variantes?.find((v) => v.slug === vs) ?? null : null;
  return { region, variante };
}

/** Festivos ordenados de una región, con indicación de su origen. */
export function listaFestivos(region, variante = null) {
  const map = holidayMap(region, variante);
  const comunes = new Set(COMUNES.map((h) => h.date));
  return [...map.entries()]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([date, name]) => ({ date, name, comun: comunes.has(date) }));
}
