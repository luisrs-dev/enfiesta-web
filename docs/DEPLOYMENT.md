# Publicar desde el Mac

Configura una vez el acceso por llave en ~/.ssh/config (incluye Port si corresponde). Comprueba el acceso con `ssh enfiesta-vps`. Crea en la raíz del proyecto un archivo local .env.vps, excluido de Git. Sustituye los valores de ejemplo.

```dotenv
VPS_HOST=enfiesta-vps
VPS_DIR=/home/repositories/enfiesta-live
```

VPS_HOST admite también usuario@servidor. Usa una carpeta exclusiva ya creada y escribible por el usuario SSH en Ubuntu. Nginx debe tener como raíz la subcarpeta current. No apuntes a WordPress. El servidor necesita tar y GNU mv. No guardes claves en el proyecto.

Con las dependencias instaladas según el README, en main y con el árbol limpio, ejecuta después de cada commit

```sh
pnpm deploy:vps --dry-run
pnpm deploy:vps
```

La simulación es opcional. Ambos comandos verifican y compilan HEAD con las dependencias locales. Solo el segundo envía dist por SSH y reemplaza el enlace current al terminar. No hace push a GitHub. Usa `git push` para sincronizar el repositorio. Si cambió el lockfile, actualiza antes las dependencias con `pnpm install --frozen-lockfile`.

Las versiones se conservan en releases. Revisa periódicamente el espacio libre. Para volver a una versión anterior, desde VPS_DIR en Ubuntu sustituye VERSION por el directorio elegido y ejecuta `test -s releases/VERSION/index.html && ln -s releases/VERSION rollback.next && mv -Tf rollback.next current`.

## Producción

Nginx sirve Astro desde `/home/repositories/enfiesta-live/current`. Las herramientas 360° funcionan por separado. Consulta [la migración](WORDPRESS-MIGRATION.md) antes de limpiar archivos antiguos. Comprueba el dominio después de publicar con `bash tests/production.sh`.

## Vista previa privada en el VPS

Usa como VPS_DIR la carpeta independiente /home/repositories/enfiesta-preview. Una vez creada y con autorización para publicar la prueba, ejecuta `pnpm deploy:vps`. El servidor usa flock para evitar publicaciones simultáneas. Comprueba el inicio, el catálogo de inflables, el mapa del sitio y la página 404 antes de activar el enlace.

Ejecuta `pnpm preview:vps` y abre http://127.0.0.1:4322/ en el Mac. Mantén la terminal abierta. Ctrl+C cierra el túnel y el servidor temporal de Python 3. Usa el puerto 19432 en la interfaz local del VPS. Esta prueba sirve archivos estáticos y no reproduce las reglas de Nginx.
