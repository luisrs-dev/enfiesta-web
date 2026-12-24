# Continuidad del dominio

El [registro del retiro](../WORDPRESS-MIGRATION.md) documenta WordPress detenido y Astro activo. El inventario procede de ese registro, tests/production.sh y la portada pública. Faltan exportaciones históricas del sitemap, enlaces entrantes, Search Console y registros de Nginx. Confirmar equivalencias con esos datos antes de activar los 301.

| Antes                                  | Destino                    | Tratamiento y estado                                        |
| -------------------------------------- | -------------------------- | ----------------------------------------------------------- |
| /                                      | /                          | Conservar 200, inicio                                       |
| /cabina-360/                           | misma URL                  | Conservar 200, arriendo                                     |
| /inicio/                               | /                          | 404 documentado, proponer 301 si era portada                |
| /cabina-360-3/                         | /cabina-360/               | 404 documentado, 301 solo si ofrecía el mismo arriendo      |
| /emprende-cabina-360/                  | sin equivalente confirmado | Mantener 404, revisar intención de compra frente a arriendo |
| /wp-login.php y /wp-json/              | sin equivalente            | Mantener 404                                                |
| /utalca/, /upload-videos/, /360-media/ | mismas rutas               | Conservar configuración externa, panel con 401 sin sesión   |

## Nginx propuesto, sin aplicar

Integrar en los bloques actuales después de revisar nginx -T en el VPS. Mantener primero las excepciones del servicio 360 y el manejo de certificados. En los servidores HTTP y www con TLS válido usar destino fijo https://enfiesta.cl$request_uri para rutas normales. Resolver los alias aprobados directamente al destino final en cada variante de host y protocolo.

```nginx
# Activar solo tras confirmar ambas equivalencias.
# location = /inicio { return 301 https://enfiesta.cl/$is_args$args; }
# location = /inicio/ { return 301 https://enfiesta.cl/$is_args$args; }
# location = /cabina-360-3 { return 301 https://enfiesta.cl/cabina-360/$is_args$args; }
# location = /cabina-360-3/ { return 301 https://enfiesta.cl/cabina-360/$is_args$args; }

location = /404.html { internal; }
error_page 404 /404.html;
location / {
    try_files $uri $uri/ =404;
    index index.html;
}
```

En el servidor comercial, normalizar solo peticiones externas de index.html para evitar bucles con el índice interno.

```nginx
if ($request_uri ~ "^(/(?:[^/?]+/)*)index\.html(?:\?|$)") {
    return 301 https://enfiesta.cl$1$is_args$args;
}
```

Generar reglas exactas para las rutas sin barra del sitemap, por ejemplo `location = /cabina-360 { return 301 https://enfiesta.cl/cabina-360/$is_args$args; }`. Conservar parámetros en el salto, excluirlos de canonical. No aplicar reglas genéricas a archivos ni a herramientas externas.

Agregar `add_header X-Robots-Tag "noindex, nofollow" always;` dentro de las ubicaciones existentes de galería, descargas y panel, preservando los encabezados heredados, autenticación y proxy. Verificar autorización de lectura con el responsable de 360. El estado 200 de /utalca/ que espera la prueba histórica no acredita privacidad. No cambiar permisos sin definir quién puede acceder. No eliminar /opt/wordpress/enfiesta/media-360.

Tras respaldo y autorización, ejecutar `sudo nginx -t && sudo systemctl reload nginx`. Revisar con `curl -sSIL --max-redirs 3 https://enfiesta.cl/inicio/` y repetir con alias y variantes. Verificar un salto al destino aprobado y 404 real en desconocidas. Controlar errores e impresiones por URL durante las semanas siguientes.
