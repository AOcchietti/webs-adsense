import { DAY, parseISO, toISO, weekday, isWeekend } from './dates.js';

/**
 * Construye todos los días del año.
 * @param {number} year
 * @param {Map<string,string>} holidays  fecha ISO -> nombre del festivo
 */
export function buildYear(year, holidays) {
  const start = Date.UTC(year, 0, 1);
  const end = Date.UTC(year + 1, 0, 1);
  const days = [];
  for (let ms = start; ms < end; ms += DAY) {
    const iso = toISO(ms);
    const weekend = isWeekend(ms);
    const holiday = holidays.get(iso) ?? null;
    days.push({
      iso,
      ms,
      dow: weekday(ms),
      weekend,
      holiday,
      free: weekend || holiday !== null,
    });
  }
  return days;
}

/** Tramos consecutivos de días libres (fin de semana o festivo). Índices inclusivos. */
export function freeRuns(days) {
  const runs = [];
  let i = 0;
  while (i < days.length) {
    if (days[i].free) {
      let j = i;
      while (j + 1 < days.length && days[j + 1].free) j++;
      runs.push({ start: i, end: j });
      i = j + 1;
    } else {
      i++;
    }
  }
  return runs;
}

/** Estadísticas básicas del año. */
export function yearStats(days) {
  const weekdays = days.filter((d) => !d.weekend).length;
  const holidaysOnWeekdays = days.filter((d) => !d.weekend && d.holiday).length;
  const holidaysOnWeekend = days.filter((d) => d.weekend && d.holiday);
  return {
    totalDays: days.length,
    weekdays,
    holidaysOnWeekdays,
    holidaysOnWeekend,
    laborables: weekdays - holidaysOnWeekdays,
  };
}
