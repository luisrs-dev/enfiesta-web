# Rendimiento de la portada

Una ejecución móvil por versión con Lighthouse 13.9.1, Chrome sin interfaz y servidor Python en 127.0.0.1:4344. La referencia fue el dist local previo a los cambios. No equivale al servidor de producción ni a una distribución de usuarios.

| Medición                  |     Antes |   Después |
| ------------------------- | --------: | --------: |
| Rendimiento               |        98 |        98 |
| Accesibilidad             |       100 |       100 |
| Buenas prácticas          |        96 |       100 |
| SEO                       |       100 |       100 |
| LCP                       |   2,329 s |   2,329 s |
| CLS                       |   0,00004 |   0,01935 |
| Transferencia total       | 403.123 B | 418.363 B |
| dist en disco, aproximado |    69 MiB |    51 MiB |

La transferencia subió 15.240 bytes. Se agregó un favicon para eliminar un 404. Lighthouse no identificó el elemento desplazado. Repetir varias veces en producción y revisar el cambio de fuente y los saltos del encabezado. Objetivos en terreno al percentil 75, LCP ≤ 2,5 s, CLS ≤ 0,1 e INP ≤ 200 ms. INP pendiente de tráfico real.

Reproducir con `python3 -m http.server 4344 --directory dist --bind 127.0.0.1` y en otra terminal `pnpm dlx lighthouse@13.9.1 http://127.0.0.1:4344/ --chrome-flags="--headless" --output=json --output-path=/tmp/enfiesta.json`.

## Recursos

La portada mantiene la imagen rotulada referencial, AVIF prioritario y respaldo WebP hasta 1080 px (161 KiB en la variante mayor). Las galerías ahora usan tamaños responsivos y conservan ampliación. El logo reemplaza la imagen temporal en redes. Sharp 0.35.6 ya formaba parte del árbol de Astro. Se declara como dependencia directa de desarrollo para completar el lienzo JPEG 1200 × 630, porque el ajuste contain de Astro producía tamaños variables. Las demás transformaciones siguen en Astro.

Se mantienen las fuentes variables locales WOFF2 con swap, CSS de Tailwind y componentes estáticos. Sin hidratación de frameworks ni precargas indiscriminadas. El script de medición se omite sin ID. Se desactivan animaciones y transiciones con movimiento reducido.

## Videos

Lectura local de cabeceras MP4 avc1 (H.264), duración mvhd y tasa total estimada por tamaño. Todos bajo demanda con controles, playsinline y preload none. Galería con fuente asignada al abrir y retirada al cerrar.

| Archivo bajo public/videos |    MB | Resolución |     s | kb/s |
| -------------------------- | ----: | ---------- | ----: | ---: |
| cabina-360.mp4             | 15,97 | 1500×800   | 30,18 | 4234 |
| cabina-fotografica.mp4     |  1,06 | 720×720    | 26,01 |  326 |
| fiesta-espuma.mp4          |  2,36 | 848×478    |  9,99 | 1888 |
| cabina-360/evento-01.mp4   |  4,05 | 720×1280   | 14,07 | 2301 |
| cabina-360/evento-02.mp4   |  4,23 | 720×1280   | 14,07 | 2408 |
| cabina-360/evento-03.mp4   |  4,24 | 720×1280   | 14,03 | 2415 |
| cabina-360/evento-04.mp4   |  4,15 | 720×1280   | 14,03 | 2368 |

Originales intactos. FFmpeg y ffprobe no están disponibles. Para evaluar la pieza principal sin sustituirla, revisar pistas y comparar texto, audio, subtítulos y calidad en teléfono antes de elegir.

```sh
ffprobe -hide_banner -show_streams public/videos/cabina-360.mp4
ffmpeg -n -i public/videos/cabina-360.mp4 -map 0:v:0 -map '0:a?' -map '0:s?' -vf scale=960:512 -c:v libx264 -crf 24 -preset slow -pix_fmt yuv420p -c:a copy -c:s copy -movflags +faststart /tmp/enfiesta-360-web.mp4
```

## Nginx

Integrar en el servidor comercial, preservando encabezados existentes. Mantener HTML revalidable, caché corta para videos sin versión y soporte de rangos. Si Brotli ya está disponible, habilitarlo para los mismos tipos de texto.

```nginx
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types text/css application/javascript text/javascript application/json application/xml image/svg+xml;
location ^~ /_astro/ {
    try_files $uri =404;
    add_header Cache-Control "public, max-age=31536000, immutable";
}
location ^~ /videos/ {
    try_files $uri =404;
    expires 1d;
}
```
