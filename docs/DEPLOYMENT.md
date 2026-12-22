# Publicar desde el Mac

Configura una vez el acceso por llave en ~/.ssh/config (incluye Port si corresponde). Comprueba el acceso con `ssh enfiesta-vps`. Crea en la raíz del proyecto un archivo local .env.vps, excluido de Git. Sustituye los valores de ejemplo.

```dotenv
VPS_HOST=enfiesta-vps
VPS_DIR=/var/www/enfiesta
```

VPS_HOST admite también usuario@servidor. Usa una carpeta exclusiva ya creada y escribible por el usuario SSH en Ubuntu. Nginx debe tener como raíz la subcarpeta current. No apuntes a WordPress. El servidor necesita tar y GNU mv. No guardes claves en el proyecto.

Con las dependencias instaladas según el README, en main y con el árbol limpio, ejecuta después de cada commit

```sh
pnpm deploy:vps --dry-run
pnpm deploy:vps
```

La simulación es opcional. Ambos comandos verifican y compilan HEAD con las dependencias locales. Solo el segundo envía dist por SSH y reemplaza el enlace current al terminar. No hace push a GitHub. Usa `git push` para sincronizar el repositorio. Si cambió el lockfile, actualiza antes las dependencias con `pnpm install --frozen-lockfile`.

Las versiones se conservan en releases. Revisa periódicamente el espacio libre. Para volver a una versión anterior, desde VPS_DIR en Ubuntu sustituye VERSION por el directorio elegido y ejecuta `test -s releases/VERSION/index.html && ln -s releases/VERSION rollback.next && mv -Tf rollback.next current`.

## Migración inicial

En un entorno limpio seguir el README con el lockfile congelado. Publicar únicamente dist en una carpeta versionada del VPS Ubuntu de Hostinger. Proteger staging con autenticación para evitar indexación.

En Nginx configurar HTTPS y una única variante de dominio, redirecciones validadas, index.html y try_files con respuesta 404 real y error_page /404.html. Usar caché prolongada solo para recursos con huella en /_astro/. Probar nginx -t, certificados, rutas profundas, robots y sitemap.

Con autorización explícita, respaldar WordPress y configuración, cambiar el enlace de la raíz a la versión validada y verificar respuestas HTTP. Restaurar la configuración y raíz anteriores si fallan las rutas críticas.

## Vista previa privada en el VPS

Usa como VPS_DIR la carpeta independiente /home/repositories/enfiesta-preview. Una vez creada y con autorización para publicar la prueba, ejecuta `pnpm deploy:vps`. El servidor usa flock para evitar publicaciones simultáneas. Comprueba el inicio, el catálogo de inflables, el mapa del sitio y la página 404 antes de activar el enlace.

Ejecuta `pnpm preview:vps` y abre http://127.0.0.1:4322/ en el Mac. Mantén la terminal abierta. Ctrl+C cierra el túnel y el servidor temporal de Python 3. Usa el puerto 19432 en la interfaz local del VPS. Esta prueba sirve archivos estáticos y no reproduce las reglas de Nginx.

Al migrar, conservar las rutas /360-media/ y /upload-videos/ y comprobar sus dependencias de WordPress antes de retirar el servicio anterior.
