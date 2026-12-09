# Plan: red «Cuándo toca» (10 webs con AdSense)

Actualizado el 9 de diciembre de 2026.

## Enfoque

Herramientas con datos oficiales y cálculos propios sobre preguntas que se repiten cada año, no resúmenes de
noticias. AdSense rechaza el contenido copiado o generado en serie sin aportar valor, y Google penaliza las
páginas hechas en masa para posicionar. Las tendencias sirven de radar para elegir temas.

## Las 10 webs

| Web | Cuándo se busca | Por qué | Dato verificado contra |
|-----|----------------|---------|------------------------|
| Cuándo toca (portada) | Todo el año | Engancha todas las fechas; es la que revisa AdSense | Fechas de cada web |
| Festivos y Puentes | Ahora (pico oct–ene) | «calendario 2027» en tendencias hoy | BOE y calendario de inhábiles de la AGE |
| Eclipse 2027 | Futuro: 2 ago 2027 | El mayor evento astronómico en España en décadas | IGN (duraciones al segundo) |
| Lotería neta | Ahora: 22 dic y 6 ene | Pico masivo cada diciembre y enero | Agencia Tributaria y SELAE |
| Cambio de hora | 28 mar y 31 oct, y debate de eliminarlo | Búsqueda recurrente dos veces al año | IGN y Comisión Europea |
| Plazo o cuota | Últimos meses: top 2025 | «Amortizar plazo o cuota» fue de lo más buscado en 2025; nicho financiero que paga bien | Fórmula verificada con ejemplos |
| Kit 72 horas | Últimos meses: apagón y DANA | «Apagón», «alerta lluvias» e «incendios» fueron el top 3 de 2025 | Protección Civil |
| Cuándo toca la ITV | Todo el año | Pregunta perenne de conductores | Real Decreto 920/2017 |
| Luna 2027 | Recurrente (cada luna llena) | «Luna llena enero», «calendario lunar» | Agenda astronómica del IGN e IMO |
| Días hábiles | Todo el año | Abogados, gestorías y particulares; publicidad legal bien pagada | Ley 39/2015 y BOE |

Candidatas para ampliar: calendario escolar 2026-27 por comunidad (mucho volumen; 19 calendarios que
recopilar), renta 2026 (abril 2027) y sueldo neto 2027 (cuando se publiquen las tablas de retención).

## Arquitectura

- Un repositorio y un proyecto Astro; `SITE_ID` elige qué web se compila.
- Núcleo común en `shared/`: páginas legales, AdSense, SEO, ads.txt, pie con enlaces entre webs.
- Cada web tiene su identidad: tipografía, paleta y un elemento protagonista propio.
- GitHub Actions publica en Cloudflare Pages: un proyecto por web, cada uno en su subdominio.

## Coste

| Concepto | Coste |
|----------|-------|
| Dominio `.com` en Cloudflare | ~10 € al año (uno para las 10 webs) |
| Cloudflare Pages, GitHub y GitHub Actions | 0 € |
| Semrush (opcional) | Desde ~140 $/mes; no hace falta para empezar |

## Hoja de ruta

| Cuándo | Qué | Quién |
|--------|-----|-------|
| Hoy | 10 webs construidas, 69 tests, 255 páginas | Claude (hecho) |
| Hoy | Instalar la app de Claude en GitHub, comprar dominio, token de Cloudflare | Tú (20 min) |
| Al tener acceso | Subir el código y lanzar la publicación | Claude |
| Semana 1 | Search Console, sitemaps, datos del aviso legal | Tú + Claude |
| Semanas 1–2 | Más guías en las webs con menos páginas | Claude |
| Semana 2–3 | Solicitar AdSense | Tú |
| Enero 2027 | Calendario escolar o renta como web 11 | Claude |

**Urgente:** la lotería (22 de diciembre) y los festivos están en su pico ahora. Un dominio nuevo tarda semanas
en posicionar, así que este año se aprovechará sobre todo la cola del pico (enero). El eclipse, la Luna y el
cambio de hora tienen meses por delante.

## Expectativas

- AdSense revisa en días o hasta 2–4 semanas y puede rechazar.
- Un dominio nuevo tarda meses en posicionar en términos competidos; llegan antes las búsquedas largas
  («a qué hora es el eclipse en Tarifa», «10 días hábiles desde el 19 de marzo»).
- Con tráfico español, los ingresos son de céntimos por cada 1.000 visitas al principio.

## Qué hace Claude y qué haces tú

**Claude:** programar y mejorar webs, investigar datos oficiales, escribir guías, subir el código, preparar la
publicación, revisar tendencias cada semana con una tarea programada.

**Tú:** acceso a GitHub, compra del dominio, token de Cloudflare, alta en AdSense (datos personales y bancarios),
datos del aviso legal, no hacer clic en tus anuncios, consultar a un gestor cómo declarar los ingresos.

## Fuentes principales

- Año en Búsquedas 2025 (Google España): https://blog.google/intl/es-es/productos/2025-en-busquedas-de-google-espana-busca-respuestas-entre-el-apagon-la-ia-consultas-financieras-y-muchas-mas-preguntas/
- Google Trends España: https://trends.google.com/trending?geo=ES&hl=es
- AdSense, contenido replicado: https://support.google.com/publisherpolicies/answer/11190248
- AdSense, clics no válidos: https://support.google.com/adsense/answer/48182?hl=es
- AdSense, gestión de sitios y subdominios: https://support.google.com/adsense/answer/12170421
- CMP obligatoria en el EEE: https://support.google.com/adsense/answer/13554116?hl=es
- Semrush MCP: https://developer.semrush.com/api/introduction/semrush-mcp
- Cloudflare Registrar (TLD admitidos): https://www.cloudflare.com/tld-policies
