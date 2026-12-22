# Arquitectura

Astro 7 genera HTML en dist. Node 24.19.0 queda fijado en .nvmrc y TypeScript 6 mantiene compatibilidad con astro check. Tailwind entra por Vite. El servidor de producción solo necesita entregar archivos.

BaseLayout compone SEO, cabecera, contenido principal y pie. El inicio consulta servicios publicados y ordenados. Los enlaces de navegación apuntan a anclas hasta habilitar fichas reales. Los scripts del menú y cotizador usan el DOM nativo.

En src/config/business.ts se definen contacto y perfiles. El número comercial está configurado. Con whatsapp vacío el formulario muestra una vista previa local. Al configurar dígitos internacionales sin signo se habilitan wa.me y el acceso flotante. Probar con datos ficticios antes del lanzamiento. No hay persistencia ni backend.

## Cotizador compartido

Quote.astro construye la vista previa y el enlace a WhatsApp con la misma función. Solo el envío del formulario abre WhatsApp. Las páginas pueden incluir campos adicionales mediante slot. Al completar un campo desde otro componente, emitir input con propagación para actualizar la vista previa. No guardar datos del formulario. Las pruebas interceptan window.open.
