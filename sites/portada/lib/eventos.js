// Fechas clave con enlace a la web de la red que lo explica.
// Fecha ISO local (hora peninsular); la cuenta atrás va hasta las 00:00 de ese día.
export const EVENTOS = [
  { fecha: '2026-12-22', que: 'Lotería de Navidad', web: 'loteria', ruta: '/navidad-2026/', nota: 'Sorteo extraordinario. El Gordo deja 328.000 € netos por décimo.' },
  { fecha: '2026-12-25', que: 'Navidad', web: null, nota: 'Festivo en toda España.' },
  { fecha: '2027-01-01', que: 'Año Nuevo', web: 'festivos', ruta: '/', nota: 'Cae en viernes: el año empieza con un fin de semana largo.' },
  { fecha: '2027-01-04', que: 'Cuadrántidas', web: 'luna', ruta: '/lluvias-de-estrellas-2027/', nota: 'Primera lluvia de estrellas del año, con Luna casi nueva.' },
  { fecha: '2027-01-06', que: 'Reyes y Lotería del Niño', web: 'loteria', ruta: '/nino-2027/', nota: '200.000 € por décimo al primer premio.' },
  { fecha: '2027-01-22', que: 'Superluna', web: 'luna', ruta: '/lunas-llenas-2027/', nota: 'La luna llena más cercana del año.' },
  { fecha: '2027-02-09', que: 'Martes de Carnaval', web: null, nota: '47 días antes del Domingo de Resurrección.' },
  { fecha: '2027-02-21', que: 'Eclipse de Luna', web: 'luna', ruta: '/mes/febrero/', nota: 'Penumbral, visible desde toda España la noche del 20 al 21.' },
  { fecha: '2027-03-25', que: 'Semana Santa', web: 'festivos', ruta: '/guias/semana-santa-2027/', nota: 'Jueves Santo (festivo en casi todas las comunidades) y Viernes Santo.' },
  { fecha: '2027-03-28', que: 'Cambio de hora', web: 'hora', ruta: '/', nota: 'A las 2:00 serán las 3:00.' },
  { fecha: '2027-08-02', que: 'Eclipse total de Sol', web: 'eclipse', ruta: '/', nota: 'Total en Cádiz, Málaga, Ceuta y Melilla; parcial en toda España.' },
  { fecha: '2027-08-12', que: 'Perseidas', web: 'luna', ruta: '/lluvias-de-estrellas-2027/', nota: 'La mejor noche, del 12 al 13 de agosto.' },
  { fecha: '2027-10-12', que: 'Puente del Pilar', web: 'festivos', ruta: '/puentes-2027/', nota: 'Pidiendo el lunes 11, cuatro días seguidos.' },
  { fecha: '2027-10-31', que: 'Cambio de hora', web: 'hora', ruta: '/', nota: 'A las 3:00 serán las 2:00.' },
  { fecha: '2027-11-26', que: 'Black Friday', web: null, nota: 'El viernes siguiente al Día de Acción de Gracias de EE. UU.' },
  { fecha: '2027-12-04', que: 'Puente de diciembre', web: 'festivos', ruta: '/puentes-2027/', nota: 'Pidiendo el martes 7, cinco días seguidos.' },
  { fecha: '2027-12-22', que: 'Lotería de Navidad 2027', web: 'loteria', ruta: '/', nota: 'Como cada año, el 22 de diciembre.' },
  { fecha: '2028-01-26', que: 'Eclipse anular', web: 'eclipse', ruta: '/eclipses-en-espana/', nota: 'Anillo de fuego al atardecer en media España.' },
];

/** Milisegundos UTC de las 00:00 hora peninsular de una fecha. */
export function medianoche(fecha) {
  const [y, m, d] = fecha.split('-').map(Number);
  // Horario de verano: del último domingo de marzo al último de octubre
  const lastSun = (mm) => { const l = new Date(Date.UTC(y, mm, 0)); return l.getUTCDate() - l.getUTCDay(); };
  const verano = (m > 3 && m < 10) || (m === 3 && d > lastSun(3)) || (m === 10 && d < lastSun(10));
  return Date.UTC(y, m - 1, d) - (verano ? 2 : 1) * 3600000;
}

export function proximos(now = Date.now(), n = 8) {
  return EVENTOS.filter((e) => medianoche(e.fecha) + 86400000 > now).slice(0, n);
}
