import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, symlinkSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const { VPS_HOST: host = "", VPS_DIR: root = "" } = process.env;
const preview = process.argv[2] === "--preview";
const dry = process.argv[2] === "--dry-run";
function stop(message) {
  console.error(message);
  process.exit(1);
}
if (process.argv.length > (dry || preview ? 3 : 2))
  stop("Uso: pnpm deploy:vps [--dry-run]");
if (
  !dry &&
  (!/^(?:[a-zA-Z0-9_][\w.-]*@)?[a-zA-Z0-9][\w.-]*$/.test(host) ||
    !/^\/[\w-]+(?:\/[\w-]+)+$/.test(root))
)
  stop("Configura VPS_HOST y VPS_DIR en .env.vps. Revisa docs/DEPLOYMENT.md.");
if (preview) {
  console.log("Vista privada en http://127.0.0.1:4322/ · Ctrl+C para cerrar");
  execFileSync(
    "ssh",
    [
      "-tt",
      "-o",
      "ExitOnForwardFailure=yes",
      "-L",
      "127.0.0.1:4322:127.0.0.1:19432",
      host,
      `cd '${root}' && test -s current/index.html && exec python3 -m http.server 19432 --bind 127.0.0.1 --directory current`,
    ],
    { stdio: "inherit" },
  );
  process.exit(0);
}
if (git("branch", "--show-current") !== "main")
  stop("Cambia a la rama main antes de publicar.");
if (git("status", "--porcelain"))
  stop("Hay cambios pendientes. Haz commit antes de publicar.");
const commit = git("rev-parse", "HEAD");
const work = mkdtempSync(join(tmpdir(), "enfiesta-"));
const run = (cmd, args) =>
  execFileSync(cmd, args, { stdio: "inherit", cwd: work });
try {
  console.log("Preparando el commit", commit);
  execFileSync("git", ["archive", "-o", join(work, "source.tar"), commit]);
  run("tar", ["-xf", "source.tar"]);
  rmSync(join(work, "source.tar"));
  symlinkSync(resolve("node_modules"), join(work, "node_modules"), "dir");
  run("pnpm", ["check"]);
  run("pnpm", ["build"]);
  for (const file of ["index.html", "404.html", "sitemap-index.xml"]) {
    if (!existsSync(join(work, "dist", file))) throw new Error("Falta " + file);
  }
  if (dry) console.log("Simulación correcta. No se contactó al VPS.");
  else {
    const archive = join(work, "site.tar.gz");
    execFileSync("tar", ["-czf", archive, "-C", join(work, "dist"), "."], {
      env: { ...process.env, COPYFILE_DISABLE: "1" },
    });
    const remote = `set -eu
  cd '${root}'
  exec 9>.deploy.lock
  flock -n 9 || exit 1
  if [ -e current ] && [ ! -L current ]; then echo "current ya existe y no es un enlace" >&2; exit 1; fi
  mkdir -p releases
  release=$(mktemp -d releases/${commit.slice(0, 12)}-XXXXXXXX)
  tar -xzf - -C "$release"
  test -s "$release/index.html"
  test -s "$release/404.html"
  test -s "$release/sitemap-index.xml"
  test -s "$release/juegos-inflables/index.html"
  chmod -R u=rwX,go=rX "$release"
  ln -s "$release" "$release.next"
  mv -Tf "$release.next" current
  echo "Versión activa $release"`;
    const { openSync, closeSync } = await import("node:fs");
    const fd = openSync(archive, "r");
    try {
      execFileSync("ssh", ["-T", host, remote], {
        stdio: [fd, "inherit", "inherit"],
      });
    } finally {
      closeSync(fd);
    }
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}
