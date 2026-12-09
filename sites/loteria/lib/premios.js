// Gravamen especial sobre premios de loterías (Agencia Tributaria):
// cada décimo tributa por separado; exentos los primeros 40.000 €;
// el exceso tributa al 20 %. En participaciones, la exención se reparte en proporción.
export const EXENTO = 40000;
export const TIPO = 0.2;

/** Neto de un premio. premio = euros por décimo; decimos = nº de décimos; fraccion = parte de cada décimo (1 = entero). */
export function neto(premio, { decimos = 1, fraccion = 1 } = {}) {
  const p = Math.max(0, Number(premio) || 0);
  const n = Math.max(0, Number(decimos) || 0);
  const f = Math.min(1, Math.max(0, Number(fraccion) || 0));
  const bruto = p * n * f;
  const exento = Math.min(p, EXENTO) * n * f;
  const base = Math.max(0, p - EXENTO) * n * f;
  const hacienda = base * TIPO;
  return { bruto, exento, base, hacienda, neto: bruto - hacienda };
}

/** Programa de premios del Sorteo de Navidad de 2026 (SELAE), en euros por décimo de 20 €. */
export const NAVIDAD_2026 = [
  { nombre: 'Primer premio (el Gordo)', n: 1, decimo: 400000 },
  { nombre: 'Segundo premio', n: 1, decimo: 125000 },
  { nombre: 'Tercer premio', n: 1, decimo: 50000 },
  { nombre: 'Cuartos premios', n: 2, decimo: 20000 },
  { nombre: 'Quintos premios', n: 8, decimo: 6000 },
  { nombre: 'Aproximaciones al primero', n: 2, decimo: 2000 },
  { nombre: 'Aproximaciones al segundo', n: 2, decimo: 1250 },
  { nombre: 'Aproximaciones al tercero', n: 2, decimo: 960 },
  { nombre: 'Pedrea', n: 1794, decimo: 100 },
  { nombre: 'Centenas y dos últimas cifras', n: null, decimo: 100 },
  { nombre: 'Reintegro (última cifra del Gordo)', n: 9999, decimo: 20 },
];

/** Tres premios principales del Sorteo del Niño de 2027, en euros por décimo de 20 €. */
export const NINO_2027 = [
  { nombre: 'Primer premio', n: 1, decimo: 200000 },
  { nombre: 'Segundo premio', n: 1, decimo: 75000 },
  { nombre: 'Tercer premio', n: 1, decimo: 25000 },
];

export const eur = (x, dec = 0) =>
  new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: dec, minimumFractionDigits: dec }).format(x);
