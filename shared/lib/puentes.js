import { freeRuns } from './calendar.js';

/**
 * Ventanas de descanso: unen varios tramos libres pidiendo los días laborables
 * que los separan. `cost` = días de vacaciones necesarios, `length` = días
 * seguidos de descanso que se consiguen.
 *
 * Las ventanas se limitan al año natural (no se cuentan días de otros años).
 */
export function findWindows(days, maxCost = 8) {
  const runs = freeRuns(days);
  const out = [];
  for (let a = 0; a < runs.length; a++) {
    let cost = 0;
    for (let b = a + 1; b < runs.length; b++) {
      cost += runs[b].start - runs[b - 1].end - 1;
      if (cost > maxCost) break;
      const start = runs[a].start;
      const end = runs[b].end;
      const vacation = [];
      const holidays = [];
      for (let i = start; i <= end; i++) {
        if (!days[i].free) vacation.push(days[i].iso);
        else if (days[i].holiday) holidays.push({ iso: days[i].iso, name: days[i].holiday });
      }
      out.push({
        startRun: a,
        endRun: b,
        start,
        end,
        startISO: days[start].iso,
        endISO: days[end].iso,
        cost,
        length: end - start + 1,
        ratio: (end - start + 1) / cost,
        vacation,
        holidays,
      });
    }
  }
  return out;
}

/** Puentes clásicos: unen dos tramos contiguos pidiendo `maxCost` días o menos. */
export function puentesClasicos(days, maxCost = 4) {
  return findWindows(days, maxCost)
    .filter((w) => w.endRun === w.startRun + 1 && w.holidays.length > 0)
    .sort((x, y) => x.start - y.start);
}

/**
 * Reparte `budget` días de vacaciones entre las ventanas más rentables
 * (más días seguidos por cada día pedido), sin solaparse.
 */
export function planVacaciones(days, budget, { maxWindowCost = 10 } = {}) {
  const cap = Math.min(budget, maxWindowCost);
  const candidates = findWindows(days, cap).sort(
    (x, y) => y.ratio - x.ratio || y.length - x.length || x.start - y.start,
  );

  const chosen = [];
  const takenRuns = new Set();
  let used = 0;

  for (const w of candidates) {
    if (used + w.cost > budget) continue;
    let free = true;
    for (let r = w.startRun; r <= w.endRun; r++) {
      if (takenRuns.has(r)) {
        free = false;
        break;
      }
    }
    if (!free) continue;
    chosen.push(w);
    used += w.cost;
    for (let r = w.startRun; r <= w.endRun; r++) takenRuns.add(r);
  }

  chosen.sort((x, y) => x.start - y.start);
  return {
    windows: chosen,
    used,
    left: budget - used,
    totalOff: chosen.reduce((s, w) => s + w.length, 0),
  };
}
