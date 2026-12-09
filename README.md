# Webs AdSense

Repositorio de sitios web de herramientas y datos oficiales, monetizados con Google AdSense.

| Sitio | Carpeta | Estado |
|-------|---------|--------|
| Festivos y Puentes 2027 | `sites/festivos-y-puentes` | Construido y probado; pendiente de dominio y despliegue |

## Documentación

- [Plan del proyecto](docs/PLAN.md): estrategia, nichos, hoja de ruta y reparto de tareas.
- [Despliegue](docs/DEPLOY.md): GitHub, Cloudflare Pages, dominio y Search Console.
- [AdSense](docs/ADSENSE.md): requisitos, pasos y variables.

## Radar de tendencias

`tools/fetch-trends.mjs` guarda cada día las tendencias de Google en España en `data/tendencias/`. Sirve para detectar
ideas; no publica nada en los sitios. Se ejecuta con GitHub Actions cada mañana (`.github/workflows/trends.yml`).

## Festivos y Puentes, en local

```bash
cd sites/festivos-y-puentes
npm install
npm test          # lógica de puentes y datos
npm run dev       # http://localhost:4321
npm run build     # genera dist/
```
