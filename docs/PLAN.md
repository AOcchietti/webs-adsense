# Plan del proyecto: webs monetizadas con Google AdSense

Última actualización: 9 de diciembre de 2026.

## 1. El enfoque, en una frase

Webs de **herramientas y datos oficiales** sobre lo que la gente busca de forma recurrente, con cálculos propios que no
existen en otro sitio, en vez de webs que resumen noticias o tendencias del día.

### Por qué no «webs que recopilan lo más buscado de cada día»

Es la idea intuitiva, pero hoy es la forma más rápida de que AdSense te rechace y de que Google no te posicione:

- **AdSense rechaza el contenido replicado o automático.** Su política de inventario prohíbe anuncios en pantallas con
  contenido copiado, reescrito o recopilado de otras fuentes sin aportar valor, y en contenido generado automáticamente
  sin revisión humana.
- **Google Search penaliza el «scaled content abuse»**: muchas páginas creadas en serie (con IA, plantillas o redactores)
  para posicionar sin ayudar al lector. La política se revisó por última vez en agosto de 2026.
- **Las noticias del día ya las cubren los medios grandes**, que posicionan en minutos. Un dominio nuevo no compite ahí.

Lo que sí funciona con tendencias: usarlas como **radar de ideas** para detectar necesidades recurrentes (cada año se busca
«calendario laboral», «declaración de la renta», «puentes») y construir para eso una herramienta mejor que lo que hay.

## 2. Qué se busca en España (investigación del 9/12/2026)

**Tendencias de las últimas 24 horas** (Google Trends, España): fútbol (Barcelona–Manchester City, 500 mil+), política,
«ola de frío», «inflación», «Renfe», «huelga», **«calendario 2027»** (5 mil+) y «bono». Casi todo es noticia efímera; lo
estacional y repetible es «calendario 2027».

**Patrones del Año en Búsquedas 2025 (España):**

- Emergencias e información en tiempo real (apagón, alertas de lluvia, incendios). Alto volumen, pero es terreno de
  medios y organismos oficiales.
- Preguntas «cómo…» y comparativas «¿X o Y?»: «desayunar antes o después de entrenar», «retinol o retinal»,
  «creatina o proteína», «amortizar plazo o cuota», «comprar o alquilar».
- Uso práctico de IA: «cómo hacer fotos con IA».

**Qué nichos pagan más:** finanzas, seguros, legal y educación tienen CPC altos. El tráfico de España paga bastante menos
por visita que el de EE. UU. o Reino Unido, así que en castellano hace falta más volumen para el mismo ingreso.

## 3. Cartera de sitios propuesta

Prioridad = demanda recurrente + fuente oficial fiable + posibilidad de herramienta propia + riesgo bajo.

| # | Sitio | Por qué | Fuentes | Herramienta propia | Riesgo | Mantenimiento |
|---|-------|---------|---------|--------------------|--------|---------------|
| 1 | **Festivos y Puentes** (hecho) | Pico anual oct–ene, búsqueda todo el año por puentes y festivos | BOE y boletines autonómicos | Planificador de vacaciones, puentes calculados | Bajo | 1 actualización al año (octubre) |
| 2 | **Calculadoras de hipoteca y vivienda** | «Amortizar plazo o cuota» y «comprar o alquilar» fueron top 2025; nicho financiero de CPC alto | Banco de España (Euríbor), Notariado, INE | Simulador de amortización, comprar vs alquilar | Medio (temática YMYL: exige rigor) | Euríbor mensual |
| 3 | **Fechas y plazos oficiales** (renta, DGT, becas, oposiciones) | Búsquedas estacionales masivas y repetibles | AEAT, BOE, Ministerios | Calendarios y cuentas atrás por trámite | Bajo | Trimestral |
| 4 | **Comparativas «¿X o Y?» de producto o tecnología** | Formato con mucha demanda | Fichas técnicas oficiales | Tablas comparativas filtrables | Medio (requiere criterio propio) | Mensual |
| 5 | **Ayudas y bonos por comunidad** | «Bono» es tendencia recurrente | BOE, BDNS, webs autonómicas | Buscador de ayudas por perfil | Alto (cambia a menudo, YMYL) | Semanal |

Descartados por ahora: noticias del día, salud y suplementos (YMYL de alto riesgo sin un profesional que firme) y tutoriales
de IA (se quedan obsoletos en semanas).

## 4. Arquitectura técnica

```
webs-adsense/                     ← un único repositorio en GitHub
├── docs/                         ← este plan, AdSense, despliegue
├── tools/fetch-trends.mjs        ← radar diario de tendencias (no publica nada)
├── .github/workflows/trends.yml  ← lo ejecuta cada mañana
└── sites/
    ├── festivos-y-puentes/       ← sitio 1 (Astro, estático)
    └── <siguiente-sitio>/        ← cada sitio, su carpeta, su proyecto de Cloudflare y su dominio
```

- **Astro** genera HTML estático: muy rápido, buen SEO, cero servidores que mantener.
- **Cloudflare Pages** compila cada carpeta al hacer `git push` y la sirve gratis con ancho de banda ilimitado y HTTPS.
- **Un dominio propio por sitio.** Cada sitio es temático; mezclar temas en un mismo dominio diluye la relevancia.

Para crear un sitio nuevo: copiar `sites/festivos-y-puentes` como plantilla, cambiar datos, páginas y `site.config.js`, y
crear su proyecto en Cloudflare Pages apuntando a la nueva carpeta.

## 5. Hosting y dominio

| Opción | Coste | ¿Sirve para AdSense? | Veredicto |
|--------|-------|----------------------|-----------|
| GitHub Pages (`usuario.github.io`) | 0 € | Arriesgado: dominio ajeno y sus normas prohíben usarlo para un negocio | Solo para pruebas |
| Vercel / Netlify (`*.vercel.app`) | 0 € | Hay rechazos documentados en `*.vercel.app` por no ser dominio propio | Solo para pruebas |
| **Cloudflare Pages + dominio propio** | **≈ 10 €/año por dominio** | Sí | **Recomendado** |

No existe hoy un dominio propio gratuito y fiable. Lo más barato y estable es comprarlo **a precio de coste en Cloudflare
Registrar** (un `.com` ronda 10,46 US$ al año, sin subida en la renovación). Si quieres `.es` y Cloudflare no lo ofrece,
cómpralo en otro registrador y apunta sus DNS a Cloudflare.

Ideas de dominio para el sitio 1 (comprueba disponibilidad): `festivosypuentes.es`, `puentesyfestivos.com`,
`calendariopuentes.es`. Evita el año en el dominio: el sitio se reutiliza cada año.

## 6. Hoja de ruta

| Semana | Qué | Quién |
|--------|-----|-------|
| 0 (hoy) | Sitio 1 construido, probado y documentado | Claude (hecho) |
| 0 | Crear repo en GitHub, comprar dominio, conectar Cloudflare Pages | Tú (15 min) + Claude sube el código |
| 0 | **Cotejar la tabla autonómica con el anexo del BOE** | Tú o Claude con el PDF del BOE |
| 1 | Search Console, enviar sitemap, rellenar datos legales | Tú + Claude |
| 1–2 | 5–8 guías más (fiestas locales de capitales, «¿es festivo hoy?», días laborables por mes) | Claude redacta, tú revisas |
| 2 | Solicitar AdSense | Tú (requiere tus datos personales y fiscales) |
| 2–6 | Revisión de AdSense (de días a 2–4 semanas); mientras, empezar el sitio 2 | Claude |
| Oct 2027 | Actualizar a 2028 cuando salga el BOE | Claude |

**Urgente:** «calendario laboral 2027» está ahora en su pico (octubre a enero). Cuanto antes esté publicado, más de
este pico se aprovecha, aunque un dominio nuevo tardará semanas o meses en posicionar.

## 7. Expectativas realistas

- AdSense tarda **de unos días a 2–4 semanas** en revisar, y no garantiza la aprobación.
- Un dominio nuevo tarda **meses** en posicionar para términos competidos como «calendario laboral 2027», donde compiten
  medios y organismos públicos. Las búsquedas largas («puente diciembre 2027 Madrid cuántos días pedir»,
  «planificador vacaciones 2027») son las primeras en llegar.
- Ingresos: con tráfico español, piensa en céntimos por cada 1.000 visitas al principio y en euros cuando haya volumen.
  Es un ingreso acumulativo de largo plazo, no inmediato.

## 8. Qué puedo hacer yo (Claude) y qué necesitas hacer tú

**Puedo hacer directamente:**

- Programar sitios nuevos, herramientas y páginas, con tests y capturas para revisar el diseño.
- Investigar nichos, palabras clave y fuentes oficiales; redactar guías con datos verificados y enlazados.
- Subir el código a GitHub en cuanto el repositorio exista y me des acceso (ya veo tus repos de `AOcchietti`).
- Gestionar despliegues en Vercel con el conector que ya tienes, si prefieres Vercel a Cloudflare.
- Programar una tarea semanal que revise las tendencias recogidas y te proponga contenidos o sitios nuevos.
- Con Claude en Chrome y tu sesión abierta: configurar Cloudflare Pages, DNS y Search Console contigo delante.

**Necesitas hacer tú** (piden identidad, pagos o aceptar condiciones legales):

- Crear el repositorio vacío en GitHub (o darme un token).
- Comprar el dominio.
- Darte de alta en AdSense: datos personales, fiscales, cuenta bancaria y verificación de identidad y dirección.
- Rellenar titular, NIF, domicilio y email del aviso legal (variables de entorno en Cloudflare).
- No hacer nunca clic en tus propios anuncios ni pedir a nadie que lo haga: es causa de cierre de cuenta.
- Consultar con un gestor cómo declarar los ingresos.

## 9. Conectores y herramientas que me ayudarían

| Conector | Para qué | Estado |
|----------|----------|--------|
| **Cloudflare Developer Platform** | Crear proyectos de Pages, DNS y analítica sin pasar por el panel | Disponible para conectar |
| **GitHub** (token o permisos de la app) | Crear repos y hacer push sin que intervengas | Ahora mismo no puedo crear repos |
| **Claude en Chrome** | Hacer contigo los pasos de paneles web (Cloudflare, Search Console, AdSense) | Disponible |
| **Semrush** u **OpenSEO** | Volumen de búsqueda y dificultad de palabras clave reales para elegir nichos | Disponible para conectar (Semrush es de pago) |
| **Vercel** | Alternativa de despliegue | Ya conectado |
| **Gmail** | Avisarte de revisiones de AdSense o de errores | Ya conectado |

## 10. Riesgos y cómo se cubren

| Riesgo | Mitigación |
|--------|------------|
| Dato erróneo de un festivo | Fuente enlazada en cada página, tests automáticos, revisión contra BOE, email de correcciones |
| Rechazo de AdSense por poco contenido | Herramienta propia + 19 páginas con datos calculados + guías; añadir más guías antes de solicitar |
| «Scaled content abuse» | Cada página tiene cálculos propios distintos; nada se copia ni se genera sin revisión |
| Consentimiento (RGPD) | CMP certificada de Google, obligatoria para mostrar anuncios en el EEE |
| Dependencia de un solo sitio estacional | Cartera de 3–5 sitios en 6 meses |

## Fuentes

- AdSense, contenido de calidad: https://support.google.com/adsense/answer/10015918?hl=es
- Política de contenido replicado: https://support.google.com/publisherpolicies/answer/11190248
- CMP certificada obligatoria en EEE/Reino Unido: https://support.google.com/adsense/answer/13554116?hl=es
- Altas en AdSense de dominios y subdominios: https://support.google.com/adsense/answer/12170421
- Google Trends España: https://trends.google.com/trending?geo=ES&hl=es
- Año en Búsquedas 2025 España: https://blog.google/intl/es-es/productos/2025-en-busquedas-de-google-espana-busca-respuestas-entre-el-apagon-la-ia-consultas-financieras-y-muchas-mas-preguntas/
- Cloudflare Pages vs. otros hosts: https://www.itechguides.com/10-best-static-site-hosting-free-low-cost-options-in-2026/
- Normas de GitHub Pages sobre uso comercial: https://avada.io/blog/host-static-website-for-free/
- Rechazo de AdSense en `*.vercel.app`: https://dev.to/morinaga/why-google-adsense-will-not-approve-a-vercelapp-site-110b
- Precios de dominio: https://instantdomainsearch.com/es/herramientas/comparador-precios-tld
- Calendario laboral 2027: https://laadministracionaldia.inap.es/noticia.asp?id=1270086
