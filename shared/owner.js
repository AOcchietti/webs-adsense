// Datos del titular y de AdSense, comunes a todas las webs.
// Se definen como variables de entorno (en GitHub: Settings → Secrets and
// variables → Actions → Variables). Cada variable se lee literalmente como
// import.meta.env.PUBLIC_X: Astro solo inyecta las que aparecen escritas así.

const pendiente = (que) => `[PENDIENTE: ${que}]`;

export const OWNER = {
  titular: import.meta.env.PUBLIC_TITULAR || pendiente('nombre del titular'),
  nif: import.meta.env.PUBLIC_NIF || pendiente('NIF'),
  domicilio: import.meta.env.PUBLIC_DOMICILIO || pendiente('domicilio'),
  email: import.meta.env.PUBLIC_CONTACT_EMAIL || pendiente('email de contacto'),
  // ca-pub-0000000000000000. Vacío = sin anuncios.
  adsenseClient: import.meta.env.PUBLIC_ADSENSE_CLIENT || '',
  // Cloudflare Web Analytics (sin cookies). Opcional.
  cfAnalyticsToken: import.meta.env.PUBLIC_CF_ANALYTICS_TOKEN || '',
};

export const isPendiente = (v) => typeof v === 'string' && v.startsWith('[PENDIENTE');
