/** Porcentaje del Sol tapado, sin redondear nunca a 100 si no es total. */
export function formatPct(obscuration, total = false) {
  if (total) return '100 %';
  const v = Math.floor(obscuration * 1000) / 10;
  if (v >= 95) return `${Math.min(v, 99.9).toFixed(1).replace('.', ',')} %`;
  return `${Math.floor(obscuration * 100)} %`;
}

/** Distancia en km entre dos puntos (haversine). */
export function distanciaKm(a, b) {
  const R = 6371;
  const r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r;
  const dLon = (b.lon - a.lon) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
