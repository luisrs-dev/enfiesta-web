# Google Analytics 4 en Enfiesta

## Archivos y activación

- `.env.production` define `PUBLIC_GA_MEASUREMENT_ID=G-RQQH57EF9Y`. Es un identificador público. La excepción de `.gitignore` permite incluir solo este archivo de configuración de producción en el archivo de Git usado por deploy:vps. No agregar secretos. Para deshabilitar la integración, definir la variable vacía antes del build. Cambiarla requiere volver a compilar y publicar.
- `src/config/business.ts` deja de usar PUBLIC_GA4_ID. `src/layouts/BaseLayout.astro` comparte la etiqueta entre páginas indexables. Se conserva el canonical sin www. No se encontró GTM ni ClientRouter. Cada navegación completa crea otro documento. Los cambios de ancla y los clics no generan otra vista.
- `src/components/seo/Analytics.astro` valida la configuración de producción y usa un script procesado por Astro para compilar TypeScript y deduplicar el módulo. La etiqueta externa se crea con async al cargar. No se necesita is:inline. El código bloquea localhost, otros orígenes, HTTP y la 404.
- `src/utils/analytics.ts` exporta trackEvent con nombres y ubicaciones restringidos. `src/components/home/Quote.astro` emite una señal sin contenido al abrir WhatsApp tras validar. `tests/analytics.spec.ts` simula los dos hosts de producción y sustituye el script remoto. No escribe en GA4. Ejecutar `nvm use && pnpm lint && pnpm check && pnpm build && pnpm test --workers=2`.

## Medición automática sin cookies de Analytics

La etiqueta carga al abrir el documento y puede enviar señales sin cookies a Google. No se declara consentimiento. El almacenamiento analítico y publicitario, los datos de usuario para publicidad y la personalización permanecen denegados. Global Privacy Control, Do Not Track o la exclusión ga-disable bloquean la carga. Los informes de usuarios y sesiones pueden ser limitados.

## Flujo web

En Administrar → Flujos de datos, seleccionar el flujo existente con el identificador indicado. Antes de publicar en producción, desactivar la medición mejorada de cambios de historial, formularios, salidas y videos para evitar eventos paralelos y captura de URLs. Desactivar la recopilación de datos proporcionados por usuarios. Evitar etiquetas adicionales en GTM, plugins o Nginx. La configuración usa send_page_view desactivado y emite una vista explícita. Se usa la ruta estática, sin query ni fragmento, y solo el origen del referente. No se leen valores de campos para medir.

| Evento         | Disparador                                                                                |
| -------------- | ----------------------------------------------------------------------------------------- |
| page_view      | Una vez al habilitar la medición en el documento                                          |
| service_view   | Una vez si la página tiene entidad Service                                                |
| quote_click    | Clic a la sección del cotizador, conservado de la integración anterior                    |
| quote_start    | Primera edición real del formulario                                                       |
| whatsapp_click | Enlace directo o intento de apertura desde el formulario validado                         |
| phone_click    | Clic en enlace telefónico                                                                 |
| gallery_view   | Apertura de la vista previa, controles de fotos o tarjeta de Instagram                    |
| video_play     | Primera reproducción efectiva de cada archivo en el documento, sin contar reanudaciones   |
| generate_lead  | Reservado para recepción confirmada. El sitio solo abre WhatsApp y no conoce el resultado |

Si se agrega un backend, importar trackEvent desde src/utils/analytics y llamar a `trackEvent({name:"generate_lead"})` una sola vez tras confirmación inequívoca de una nueva solicitud. No usar el clic, la validación HTML ni la apertura de una pestaña como confirmación. No enviar contenido del cotizador ni identificadores de clientes.

## Prueba posterior a la publicación

1. En una sesión limpia, abrir DevTools → Red. Filtrar por g/collect y revisar las solicitudes automáticas. Verificar una sola carga de gtag/js con el ID correcto. Confirmar que el navegador permite medición en esta prueba.
2. Abrir [Analytics](https://analytics.google.com/) → Informes → En tiempo real. Navegar desde inicio a cabina 360°, abrir la vista previa y reproducir, pausar y retomar un video. Revisar el recuento por nombre de evento. Verificar una vista por documento, un service_view en la ficha y un solo video_play por archivo.
3. Para [DebugView](https://support.google.com/analytics/answer/7201382?hl=es), conectar [Tag Assistant](https://tagassistant.google.com/) al dominio en una sesión de prueba y abrir Administrar → Visualización de datos → DebugView. Seleccionar el dispositivo y abrir cada evento. Comprobar page_path, service_name cuando corresponda y button_location. Registrar estos parámetros personalizados como dimensiones de evento si se necesitan en informes. Desconectar Tag Assistant al terminar.
4. Probar enlaces de teléfono y WhatsApp sin completar la llamada ni enviar mensajes. Usar datos ficticios al editar el cotizador. Revisar que no aparezcan campos, mensajes, direcciones de contacto, query ni fragmentos en las cargas enviadas. Verificar que no se crean cookies _ga.
5. Si no aparecen datos, revisar el flujo seleccionado, filtros internos, restricciones del navegador, bloqueadores y política de seguridad de contenido. Las pruebas locales validan la cola y la carga simulada. La recepción en Google requiere acceso a la propiedad y despliegue.

Referencias de Google sobre [vistas manuales](https://developers.google.com/analytics/devguides/collection/ga4/views), [consentimiento](https://developers.google.com/tag-platform/security/guides/consent) e [informes en tiempo real](https://support.google.com/analytics/answer/9271392?hl=es).
