import { FASES_2027, fase } from './luna.js';
export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/** Fase a mediodía UTC de cada día de cada mes de 2027. */
export const TAPIZ = MESES.map((nombre, m) => {
  const dias = new Date(Date.UTC(2027, m + 1, 0)).getUTCDate();
  return {
    nombre, m: m + 1,
    dias: Array.from({ length: dias }, (_, i) => {
      const d = i + 1;
      const iso = `2027-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const evento = FASES_2027.find((f) => f.fecha === iso);
      return { d, iso, p: fase(Date.UTC(2027, m, d, 12)), evento };
    }),
  };
});

export const fechaLarga = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  const dias = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  return `${dias[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]} ${d} de ${MESES[m - 1]}`;
};
