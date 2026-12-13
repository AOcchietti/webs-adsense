// La pregunta que resuelve cada herramienta y su color en la portada (tomado de la propia web).
export const PREGUNTAS = [
  { web: 'loteria', pregunta: '¿Cuánto me queda si me toca la lotería?', color: '#8f1d2c' },
  { web: 'festivos', pregunta: '¿Qué festivos y puentes tengo en 2027?', color: '#2230c8' },
  { web: 'eclipse', pregunta: '¿A qué hora será el eclipse en mi ciudad?', color: '#a9690a' },
  { web: 'hora', pregunta: '¿Cuándo cambia la hora y cuánta luz gano?', color: '#d2501f' },
  { web: 'hipoteca', pregunta: '¿Me conviene amortizar plazo o cuota?', color: '#0f6b4d' },
  { web: 'itv', pregunta: '¿Cuándo me toca pasar la ITV?', color: '#1a7f45' },
  { web: 'luna', pregunta: '¿Cuándo es la próxima luna llena?', color: '#5a4f86' },
  { web: 'plazos', pregunta: '¿Cuándo vence un plazo de días hábiles?', color: '#c8102e' },
  { web: 'emergencia', pregunta: '¿Qué necesito en casa para 72 horas sin luz ni agua?', color: '#c2410c' },
];
export const colorDe = (web) => PREGUNTAS.find((p) => p.web === web)?.color ?? '#5b2bd6';
