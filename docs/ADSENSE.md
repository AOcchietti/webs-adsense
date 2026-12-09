# Cómo añadir Google AdSense

El código ya está preparado: en cuanto definas tu ID de editor, el sitio carga el script de AdSense, genera `ads.txt`
y activa los huecos de anuncio. Lo que falta son pasos en tu cuenta de Google que solo puedes hacer tú.

## Antes de solicitar (lista de comprobación)

- [ ] Dominio propio con HTTPS (no `*.pages.dev`, `*.github.io` ni `*.vercel.app`).
- [ ] Tabla de festivos autonómicos cotejada con el anexo del BOE.
- [ ] Aviso legal, privacidad y cookies con tus datos reales (variables `PUBLIC_TITULAR`, `PUBLIC_NIF`,
      `PUBLIC_DOMICILIO`, `PUBLIC_CONTACT_EMAIL`).
- [ ] Al menos 5–8 guías además de las páginas de comunidad (ver plan, semana 1–2).
- [ ] Sitio dado de alta en Google Search Console con el sitemap enviado.
- [ ] `npm run check:launch` sin errores.

## Paso a paso

1. **Alta.** Entra en https://adsense.google.com con tu cuenta de Google, añade tu dominio y rellena país (España),
   zona horaria y datos de pago. Debes ser mayor de edad.
2. **Conectar el sitio.** AdSense te da un código con tu ID `ca-pub-XXXXXXXXXXXXXXXX`. No hace falta pegarlo: añade la
   variable `PUBLIC_ADSENSE_CLIENT` en Cloudflare Pages (Settings → Environment variables) y vuelve a desplegar.
   El sitio inserta el script y la metaetiqueta `google-adsense-account`, y genera `/ads.txt` automáticamente.
3. **Mensaje de consentimiento (obligatorio en Europa).** En AdSense → Privacidad y mensajes → Reglamentos europeos,
   crea y publica el mensaje con la CMP de Google. Desde enero de 2024 es obligatorio usar una CMP certificada para
   mostrar anuncios personalizados en el EEE y Reino Unido. La de Google es gratuita y se muestra sola con el script de AdSense.
   La página `/cookies/` ya incluye el botón para que el usuario cambie su elección.
4. **Solicitar revisión.** En la pestaña Sitios, pulsa «Solicitar revisión». Tarda de unos días a 2–4 semanas.
5. **Cuando te aprueben, elige formato:**
   - **Anuncios automáticos** (recomendado al principio): actívalos en AdSense y no toques nada más.
   - **Bloques manuales**: crea dos bloques «display» y pon sus IDs en `PUBLIC_ADSENSE_SLOT_CONTENIDO` y
     `PUBLIC_ADSENSE_SLOT_FINAL`. Aparecen tras la lista de festivos y al final de cada página.
6. **Verificación de identidad y dirección.** AdSense te pedirá verificar tu identidad y, al alcanzar cierto saldo,
   te enviará por correo postal un PIN a tu domicilio. Sin ese PIN no hay pagos.
7. **Cobro.** AdSense paga por transferencia cuando superas el umbral de pago de tu moneda.

## Variables de entorno (Cloudflare Pages)

| Variable | Ejemplo | Obligatoria |
|----------|---------|-------------|
| `SITE_URL` | `https://festivosypuentes.es` | Sí |
| `NODE_VERSION` | `22` | Sí |
| `PUBLIC_TITULAR` | Nombre y apellidos | Sí |
| `PUBLIC_NIF` | 12345678Z | Sí |
| `PUBLIC_DOMICILIO` | Calle, ciudad | Sí |
| `PUBLIC_CONTACT_EMAIL` | hola@tudominio.es | Sí |
| `PUBLIC_ADSENSE_CLIENT` | `ca-pub-0000000000000000` | Para anuncios |
| `PUBLIC_ADSENSE_SLOT_CONTENIDO` | `1234567890` | Solo bloques manuales |
| `PUBLIC_ADSENSE_SLOT_FINAL` | `1234567890` | Solo bloques manuales |
| `PUBLIC_CF_ANALYTICS_TOKEN` | token de Web Analytics | Opcional |

## Lo que nunca debes hacer

- Hacer clic en tus anuncios, pedir clics o usar textos como «apóyanos haciendo clic».
- Poner anuncios pegados a botones o al formulario del planificador (provocan clics accidentales).
- Comprar tráfico de baja calidad o de bots.
- Publicar páginas casi vacías con anuncios.

## Si te rechazan

El motivo más común es «contenido de poco valor». Añade guías con información propia, revisa que no queden páginas
`[PENDIENTE]` y vuelve a solicitar tras dos o tres semanas de mejoras; reenviar en el acto no sirve.
