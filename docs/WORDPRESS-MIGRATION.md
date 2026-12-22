# Retiro de WordPress · 22 de diciembre de 2026

Astro sirve la web comercial. Nginx devuelve 404 para las rutas retiradas, incluidas /inicio/, /cabina-360-3/ y /emprende-cabina-360/. Los contenedores enfiesta-wordpress y enfiesta-mariadb están detenidos. Sus volúmenes y el respaldo previo a la migración se conservaron.

## Videos 360°

La galería /utalca/ y el panel protegido /upload-videos/ usan el proyecto Docker Compose de /opt/enfiesta-360 en el puerto local 18089. Nginx sirve /360-media/ directamente.

**No borrar /opt/wordpress/enfiesta/media-360**. Es el almacenamiento activo de los videos. Incluirlo en las copias de seguridad junto con /opt/enfiesta-360 y la configuración de Nginx.

Para verificar el servicio desde el VPS, ejecutar `cd /opt/enfiesta-360 && docker compose ps && bash check.sh`. La prueba incluye la descarga parcial de un video y requiere al menos un video en la galería. No sube ni borra archivos.
