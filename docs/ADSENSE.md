# AdSense para la red

## Cómo encaja con subdominios

AdSense solo deja añadir el **dominio principal**. Desde 2023 los subdominios no se gestionan aparte: cuando
el dominio está aprobado, los subdominios muestran anuncios con el mismo código. Por eso la portada
(«Infocurioso», en el dominio raíz) tiene contenido propio y enlaza a las otras nueve: es lo que revisará Google.

## Antes de solicitar

- [ ] Las 10 webs publicadas con HTTPS en tu dominio.
- [ ] Variables del titular rellenas (aviso legal, privacidad, cookies) y `npm run check:launch` sin errores.
- [ ] Dominio verificado en Search Console y sitemaps enviados.
- [ ] Una o dos semanas con las webs en línea (Google tiene que poder rastrearlas).

## Pasos

1. **Alta:** https://adsense.google.com/start/ → añade `infocurioso.com`, país España y datos de pago.
2. **Conectar:** copia tu ID `ca-pub-…` en la variable `PUBLIC_ADSENSE_CLIENT` de GitHub y relanza
   «Publicar webs». Todas las webs incluyen entonces el script, la metaetiqueta de verificación y `/ads.txt`.
3. **Consentimiento (obligatorio en Europa):** AdSense → Privacidad y mensajes → Reglamentos europeos →
   crea y publica el mensaje con la plataforma de consentimiento de Google. La página `/cookies/` de cada web ya
   trae el botón para cambiar la elección.
4. **Solicitar revisión** en Sitios. Suele tardar de unos días a 2–4 semanas.
5. **Formato:** empieza con **anuncios automáticos**. Si luego quieres bloques fijos, crea dos por web y pon sus
   IDs en `adSlots` del `site.config.js` de cada una (aparecen tras la herramienta y al final).
6. **Verificación de identidad y PIN postal**, y cobro por transferencia al superar el umbral.

## Nunca

- Hacer clic en tus anuncios ni pedir clics (motivo n.º 1 de cierre por tráfico no válido).
- Poner anuncios pegados a botones de las calculadoras.
- Comprar tráfico o usar bots.

## Si te rechazan

Lo habitual es «contenido de poco valor». Añade guías propias en la portada y en las webs con menos páginas
(lotería, ITV, kit, hipoteca, plazos), espera dos o tres semanas y vuelve a solicitar.
