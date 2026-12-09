// Datos del sitio. Lo marcado como PENDIENTE se rellena con variables de entorno
// en Cloudflare Pages (o en un archivo .env local). `npm run check:launch`
// falla mientras quede algo pendiente.
const pendiente = (que) => `[PENDIENTE: ${que}]`;

export const SITE = {
  name: 'Festivos y Puentes',
  description:
    'Festivos de 2027 por comunidad autónoma, puentes que salen pidiendo un solo día y un planificador de vacaciones gratuito.',
  lang: 'es-ES',
  updated: '2026-12-09',

  // Identificación del titular (LSSI-CE, art. 10)
  titular: import.meta.env.PUBLIC_TITULAR || pendiente('nombre del titular'),
  nif: import.meta.env.PUBLIC_NIF || pendiente('NIF'),
  domicilio: import.meta.env.PUBLIC_DOMICILIO || pendiente('domicilio'),
  email: import.meta.env.PUBLIC_CONTACT_EMAIL || pendiente('email de contacto'),

  // Google AdSense: «ca-pub-0000000000000000». Vacío = sin anuncios.
  adsenseClient: import.meta.env.PUBLIC_ADSENSE_CLIENT || '',
  // IDs de bloques de anuncios creados en AdSense (opcionales si usas anuncios automáticos)
  adSlots: {
    contenido: import.meta.env.PUBLIC_ADSENSE_SLOT_CONTENIDO || '',
    final: import.meta.env.PUBLIC_ADSENSE_SLOT_FINAL || '',
  },

  // Cloudflare Web Analytics (sin cookies). Token opcional.
  cfAnalyticsToken: import.meta.env.PUBLIC_CF_ANALYTICS_TOKEN || '',
};

export function isPendiente(value) {
  return typeof value === 'string' && value.startsWith('[PENDIENTE');
}
