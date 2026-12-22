# SEO técnico y local

Usar https://enfiesta.cl con barra final y es-CL. SEO.astro genera canonical, robots, tarjetas sociales y Organization. El sitemap solo debe incluir páginas públicas. Verificar la 404 con estado HTTP real al desplegar.

Separar intención por servicio, evento y comuna. La cobertura de inflables está confirmada para Talca, Linares, Curicó, Constitución, Licantén, Iloca, Pelluhue y Pellines. Antes de abrir rutas locales, documentar logística local y ejemplos autorizados. No replicar la misma página cambiando el nombre de la comuna.

Al agregar fichas, incluir migas visibles y BreadcrumbList, Service o Article según corresponda. Incorporar LocalBusiness y vincular Google Business Profile cuando los datos estén verificados. Validar marcado, enlaces y sitemap en Search Console. No cargar GA4 antes de resolver consentimiento y privacidad.

## Arriendo de inflables

/juegos-inflables/ concentra la consulta regional y Talca. Usar enlaces HTML directos a fichas con información diferenciada. Para datos breves usar details renderizado en HTML. No multiplicar URLs por servicio y comuna. Evaluar en Search Console consultas locales y publicar cobertura solo con confirmación y referencias propias del lugar.

La fuente de cobertura de juegos inflables es inflatableDestinations en src/config/business.ts. Usar commune para la comuna y sector para una localidad dentro de ella. Talca es el foco principal. La sección #cobertura permite cotizar traslado por comuna en el catálogo y en cada ficha. Mantener la lista visible sincronizada con Service.areaServed. Las consultas por otras comunas requieren revisión de la ruta.

## Preguntas del inicio

Editar src/components/home/Faq.astro. Mantener las respuestas generales en el HTML inicial y enlazar las fichas para los detalles. La cobertura indicada corresponde solo a inflables. Confirmar condiciones comerciales antes de mencionar tarifas, anticipos o cancelaciones. Google retiró los resultados enriquecidos de FAQ en mayo de 2026. Evaluar las consultas reales en Search Console tras publicar.
