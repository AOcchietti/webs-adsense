// Cuadro de amortización francés y comparación «reducir plazo» frente a «reducir cuota».

export function cuota(capital, interesAnual, meses) {
  const r = interesAnual / 100 / 12;
  if (meses <= 0) return 0;
  if (r === 0) return capital / meses;
  return (capital * r) / (1 - Math.pow(1 + r, -meses));
}

/** Simula mes a mes. Devuelve saldo pendiente tras cada pago, intereses totales y nº de pagos. */
export function simular(capital, interesAnual, pago, maxMeses = 1200) {
  const r = interesAnual / 100 / 12;
  let saldo = capital;
  let intereses = 0;
  const saldos = [saldo];
  let meses = 0;
  while (saldo > 0.005 && meses < maxMeses) {
    const int = saldo * r;
    const amort = Math.min(saldo, pago - int);
    if (amort <= 0) break; // el pago no cubre los intereses
    intereses += int;
    saldo -= amort;
    meses++;
    saldos.push(Math.max(0, saldo));
  }
  return { saldos, intereses, meses };
}

/**
 * Compara amortizar `extra` € hoy reduciendo plazo o cuota.
 * capital = deuda pendiente hoy; años = plazo restante; comision = % sobre lo amortizado.
 */
export function comparar({ capital, interes, años, extra, comision = 0 }) {
  const n = Math.round(años * 12);
  const c0 = cuota(capital, interes, n);
  const base = simular(capital, interes, c0);
  const resto = Math.max(0, capital - extra);
  const coste = (extra * comision) / 100;

  const cuotaNueva = cuota(resto, interes, n);
  const porCuota = simular(resto, interes, cuotaNueva);
  const porPlazo = simular(resto, interes, c0);

  return {
    cuotaActual: c0,
    base,
    coste,
    cuota: {
      cuota: cuotaNueva,
      bajaMensual: c0 - cuotaNueva,
      intereses: porCuota.intereses,
      ahorro: base.intereses - porCuota.intereses - coste,
      meses: porCuota.meses,
      saldos: porCuota.saldos,
    },
    plazo: {
      cuota: c0,
      meses: porPlazo.meses,
      mesesMenos: base.meses - porPlazo.meses,
      intereses: porPlazo.intereses,
      ahorro: base.intereses - porPlazo.intereses - coste,
      saldos: porPlazo.saldos,
    },
  };
}

export const eur = (x, dec = 0) =>
  new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: dec, minimumFractionDigits: dec }).format(x);

export function mesesTxt(m) {
  const a = Math.floor(m / 12);
  const r = m % 12;
  const pa = a ? `${a} ${a === 1 ? 'año' : 'años'}` : '';
  const pm = r ? `${r} ${r === 1 ? 'mes' : 'meses'}` : '';
  return [pa, pm].filter(Boolean).join(' y ') || '0 meses';
}
