# Diseño

La fuente de verdad es @theme en src/styles/global.css. Usar primary para énfasis, primary-hover para botones con texto blanco, secondary para navegación y títulos, sky-party y lime-party para decoración. Reservar soft para separar bloques y muted para texto de apoyo.

Outfit Variable en títulos y Plus Jakarta Sans Variable en cuerpo se sirven localmente. Mantener foco visible y respetar movimiento reducido. El menú cambia a escritorio en 64 rem.

Brand.astro utiliza el logo oficial en src/assets/logo-enfiesta.png. Sustituir hero-temporal.png, generado con IA, por fotografía autorizada. Revisar recorte, alt, leyenda y tarjeta social al cambiarla. Usar Picture con dimensiones y formatos modernos, prioridad solo en portada y carga diferida en galerías.

## Pie de página

Footer.astro utiliza el fondo ink, títulos celestes y foco lima. BaseLayout comparte los servicios publicados con el menú y el pie. Mostrar solo servicios con landing activa. Los enlaces de contacto se administran en src/config/business.ts. El acceso flotante de WhatsApp se oculta al entrar en la zona de contacto.
