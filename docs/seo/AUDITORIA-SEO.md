# Auditoría de Enfiesta · 23 de diciembre de 2026

Árbol inicial limpio. Astro estático, TypeScript estricto, Tailwind, pnpm, colecciones validadas. La [portada publicada](https://enfiesta.cl/) coincidía con el título, H1 y siete servicios locales. Existían 13 URL indexables, robots.txt, sitemap oficial, canonical, preguntas frecuentes y cotizador sin backend. Se conservaron las rutas. No se consultaron cuentas privadas ni se modificó producción.

| Prioridad   | Hallazgo y decisión                                                                                                                                                                                                             | Estado                                                   |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Alta        | Identidad del proveedor repetida y metadatos sociales con originales pesados o temporales. Se vincularon Organization, WebSite, WebPage, Service y ContactPage, conservando BreadcrumbList. Imágenes absolutas y favicon local. | Implementada y validada localmente                       |
| Alta        | Faltaban destinos por intención. Se agregaron dos guías, contacto, enlaces desde inicio, FAQ y pie, y mensajes de WhatsApp. Ahora hay 16 URL indexables y 404 independiente.                                                    | Implementada y validada                                  |
| Alta        | Redirecciones históricas, respuesta 404 del servidor y privacidad del servicio externo 360.                                                                                                                                     | Pendiente de configuración externa                       |
| Media       | Variantes PNG grandes, proporción del video principal, foco, movimiento y nombres de fichas.                                                                                                                                    | Implementada y validada localmente                       |
| Media       | Variables públicas de Search Console y GA4 con activación por consentimiento.                                                                                                                                                   | Implementada, pendiente de validación con cuentas reales |
| Media       | Recodificación del MP4 principal.                                                                                                                                                                                               | Bloqueada por falta de FFmpeg                            |
| Condicional | GTM, eventos de formulario recibido y lead confirmado, LocalBusiness, VideoObject y valoraciones sin respaldo.                                                                                                                  | No aplicable con los datos actuales                      |

## Cambios

- Nuevos en src, components/seo/Analytics.astro, content/events/matrimonios.md, content/events/eventos-corporativos.md, pages/[evento].astro, pages/contacto.astro y utils/image-service.ts. Nueva prueba tests/seo.spec.ts y cinco documentos en docs/seo.
- Modificados astro.config.mjs, package.json y pnpm-lock.yaml. En src, config/business.ts, content.config.ts, styles/global.css, components/home/{Hero,Faq}.astro, components/layout/Footer.astro, components/seo/SEO.astro, components/services/Gallery.astro, layouts/{BaseLayout,Inflables,ServiceLanding}.astro, pages/{index,404,cabina-360,cabina-fotografica,planetario-movil}.astro y pages/juegos-inflables/{index,[slug]}.astro.

## Validación

Formato, lint, check y build correctos. Avisos de colecciones vacías blog y locations. La prueba inicial detectó dimensiones sociales incorrectas, corregidas con Sharp. Un intento con cinco procesos agotó el tiempo al iniciar Chrome. La ejecución final con `pnpm test --workers=2` aprobó 32 de 32 y `node --test tests/deploy.node.mjs` aprobó 5 de 5. Se revisaron 158 referencias únicas a recursos locales en HTML, todas presentes.

Playwright comprobó rutas y fragmentos internos, sitemap, robots, JSON-LD parseable, gráfica de proveedor, tarjetas, H1, títulos y descripciones únicas, primer foco y ancho de 320 px con movimiento reducido. Las pruebas de interacción cubren menú, FAQ, galería, videos y composición de WhatsApp sin enviar mensajes. Lighthouse comprobó contraste automático de portada. Quedan revisión manual de contraste de los demás estados, narración y subtítulos, validación externa de Schema.org, enlaces de terceros, previsualizaciones sociales, recepción comercial, 404 real y autorización del servicio 360.

Consultar [metadatos e intención](ESTRATEGIA-SEO.md), [mediciones](RENDIMIENTO.md), [inventario de migración](MIGRACION-WORDPRESS.md) y [pasos de publicación](DEPLOY-CHECKLIST.md).
