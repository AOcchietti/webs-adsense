# Infocurioso — red de 10 webs con AdSense

Diez herramientas gratuitas sobre fechas y cálculos que se buscan cada año en España. Un solo proyecto Astro;
cada web se publica en un subdominio del dominio principal.

| Web | Subdominio | Qué hace | Páginas |
|-----|-----------|----------|---------|
| Infocurioso (portada) | dominio raíz | Panel de cuenta atrás de las fechas clave y acceso a todo | 9 |
| Festivos y Puentes | `festivos.` | Festivos 2027 por comunidad, puentes y planificador | 33 |
| Eclipse 2027 | `eclipse.` | Simulador del eclipse del 2 de agosto de 2027 por ciudad | 84 |
| Lotería neta | `loteria.` | Premio neto tras Hacienda; Navidad y Niño | 10 |
| Cambio de hora | `hora.` | Fechas hasta 2031 y luz de cada capital | 62 |
| Plazo o cuota | `hipoteca.` | Amortizar hipoteca: plazo frente a cuota | 9 |
| Kit 72 horas | `kit.` | Kit de emergencia calculado para tu casa | 9 |
| Cuándo toca la ITV | `itv.` | Próxima ITV según vehículo | 9 |
| Luna 2027 | `luna.` | Fases (IGN), superlunas y lluvias de estrellas | 21 |
| Días hábiles | `plazos.` | Vencimiento de plazos administrativos | 9 |

## Estructura

```
shared/            núcleo común: páginas legales, AdSense, SEO, festivos, Sol, ciudades
sites/<id>/        cada web: site.config.js, layouts/, pages/, styles/theme.css, lib/
tests/             69 tests de los cálculos contra fuentes oficiales
scripts/           build-all, check-launch, cf-setup (Cloudflare) y deploy
.github/workflows/ deploy.yml (publica todo) y trends.yml (radar de tendencias)
docs/              PLAN.md, DEPLOY.md, ADSENSE.md
```

## En local

```bash
npm install
npm test                       # 69 tests
SITE_ID=eclipse npx astro dev  # una web en http://localhost:4321
npm run build                  # compila las 10 en dist/<id>
```

Documentación: [plan](docs/PLAN.md) · [despliegue](docs/DEPLOY.md) · [AdSense](docs/ADSENSE.md)
