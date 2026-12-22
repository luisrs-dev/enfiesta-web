# Enfiesta.cl

Portada comercial en español de Chile para arriendo de juegos en el Maule. Fase 1 de validación local.

## Desarrollo

Con nvm y pnpm 10 instalados, ejecuta desde la raíz

```sh
nvm use
pnpm install --frozen-lockfile
pnpm dev
```

Abre la URL indicada por Astro. Para revisar la salida estática usa `pnpm build` y luego `pnpm preview`.

## Verificación

Ejecuta `pnpm format`, `pnpm lint`, `pnpm check`, `pnpm build` y `pnpm test` en orden. Playwright usa Chrome local y Python 3 para servir dist en el puerto 4343. Las colecciones vacías generan avisos esperados.

Revisa [el plan](docs/ROADMAP.md) antes de agregar rutas y [las reglas](AGENTS.md) antes de modificar código.

## Publicar en el VPS

Después del commit, usa `pnpm deploy:vps`. Consulta la [configuración inicial y la simulación](docs/DEPLOYMENT.md).
