# Despliegue futuro

En un entorno limpio seguir el README con el lockfile congelado. Publicar únicamente dist en una carpeta versionada del VPS Ubuntu de Hostinger. Proteger staging con autenticación para evitar indexación.

En Nginx configurar HTTPS y una única variante de dominio, redirecciones validadas, index.html y try_files con respuesta 404 real y error_page /404.html. Usar caché prolongada solo para recursos con huella en /_astro/. Probar nginx -t, certificados, rutas profundas, robots y sitemap.

Con autorización explícita, respaldar WordPress y configuración, cambiar el enlace de la raíz a la versión validada y verificar respuestas HTTP. Restaurar la configuración y raíz anteriores si fallan las rutas críticas.
