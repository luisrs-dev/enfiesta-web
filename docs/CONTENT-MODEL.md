# Modelo editorial

Cada Markdown en src/content utiliza su nombre en minúsculas con guiones como identificador. El esquema de src/content.config.ts exige title y description. published es falso por defecto. En servicios controla la aparición en portada, sin generar ficha automáticamente.

- services requiere order. Admite gallery con src y alt, features, related y faq. Conservar los identificadores al reordenar.
- products exige photos, dimensions y order verificados.
- events asocia servicios por identificador. En la portada inicial se usa la lista breve de configuración.
- locations debe cumplir confirmed y published y aportar información propia antes de generar rutas.
- blog requiere date y author. El cuerpo Markdown contendrá el artículo.

La aprobación comercial y los permisos de imagen preceden a la publicación. No crear archivos de relleno para eliminar avisos de colecciones vacías.

## Inflables

Crear un Markdown por modelo en src/content/products. Usar el nombre del archivo como slug estable. photos es una lista de rutas relativas a imágenes locales. Completar title, description, dimensions y order con datos confirmados antes de activar published. Por defecto se crea una tarjeta con acordeón. Para una ficha enlazada activar detail y escribir contenido original en el cuerpo, sin H1. Revisar fotos y datos al actualizar inventario.

En servicios, landing activa el enlace del menú y tarjeta solo cuando existe la ruta correspondiente.

Los campos ages, capacity, installation y pool son opcionales. Registrar la piscina por separado. Usar largo × ancho × alto en metros. views describe las imágenes en el mismo orden que photos.

## Cabina 360°

El archivo cabina-360.md contiene las capturas y preguntas. Las tres primeras imágenes forman la portada. Usar capturas verticales con alt y caption. El video público de demostración se sirve desde public/videos/cabina-360.mp4 con preload none y portada local. Mantener las descargas de invitados en la web del evento. No copiar galerías privadas al sitio comercial. Para renovar la muestra, priorizar clips breves con autorización y subtítulos si contienen diálogo.

GuestGallery muestra una captura ampliable después de la demostración en /cabina-360/#descargas. La vista previa no enlaza a los archivos de los invitados. Verificar autorizaciones antes de difundir la captura.

### Galería de videos

En cabina-360.md, gallery conserva las imágenes de presentación y clips define la galería reproducible. Agregar una entrada por video con title, src, poster, alt y duration en formato m:ss. Usar MP4 vertical H.264/AAC con fast start en public/videos/cabina-360/ y una portada en src/assets/cabina/. Revisar derechos de difusión, audio y subtítulos antes de publicar. El reproductor carga solo el clip elegido y libera su fuente al cerrar.

## Toro mecánico

La página /toro-mecanico/ usa la primera foto de gallery, las preguntas de faq y los identificadores de related en toro-mecanico.md. Confirmar la cobertura del servicio por separado de la de inflables. No publicar precios ni requisitos de montaje o participación sin confirmación.

## Reloj mecánico

ServiceLanding.astro comparte la estructura de las páginas del toro y del reloj. Cada página define su introducción, descripción SEO e ideas de juego. Editar la foto, preguntas y servicios relacionados en reloj-mecanico.md. El nombre Reloj Demoledor corresponde al equipo fotografiado. Confirmar con el negocio las dimensiones, edades y capacidad antes de indicarlas.

## Fiesta de espuma

La página usa ServiceLanding con la primera foto de gallery y el primer video de clips en fiesta-de-espuma.md. El reproductor usa una portada local y preload none. Mantener separadas las condiciones de cada servicio al describir eventos que también tengan inflables.

## Cabina fotográfica

La página /cabina-fotografica/ define las opciones comerciales en options. Los mismos nombres alimentan las tarjetas y el mensaje de WhatsApp. La duración y el inicio son preferencias opcionales de la cotización, sin tarifas ni disponibilidad automática. El personal a cargo forma parte del servicio. Editar foto, preguntas y servicios relacionados en cabina-fotografica.md.

## Planetario móvil

La página /planetario-movil/ usa las fotos del domo y las proyecciones de gallery en planetario-movil.md. La portada usa cosmos.png. El cotizador admite recinto, edades o cursos, medidas y asistentes. Confirmar aforo, duración, dimensiones mínimas y cobertura antes de publicarlos. No aplicar las condiciones de los inflables al planetario.

La cabina fotográfica usa el espacio heroMedia para reproducir public/videos/cabina-fotografica.mp4 al pulsar la portada. Mantener la duración visible actualizada al reemplazar el archivo.

## Instagram en el inicio

Editar los archivos de src/content/instagram. La sección #galeria muestra las primeras seis entradas publicadas según order. Para reemplazar una muestra, guardar la foto autorizada en src/assets/instagram, actualizar image con la ruta relativa y escribir alt y title. Agregar post con la URL pública de Instagram de la publicación o reel. Sin post se utiliza el perfil de Enfiesta. Las imágenes iniciales proceden de las páginas de servicios. No hay conexión a Instagram al cargar el inicio.

### Eventos del inicio

El orden de `events` en `src/config/business.ts` define los enlaces #evento-0 a #evento-4 del menú. En `EventPicker.astro` cada nombre se asocia a una foto ilustrativa, servicios publicados con página propia y un botón que completa solo el tipo de evento en el cotizador.
