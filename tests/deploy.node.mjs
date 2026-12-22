import { test } from "node:test";
import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
for (const [host, dir] of [
  ["-oProxyCommand=bad", "/var/www/site"],
  ["host", "/"],
  ["host", "/var/../etc"],
  ["host", "/var/site;echo"],
]) {
  test("Rechaza destino inválido " + host + " " + dir, () => {
    const result = spawnSync(process.execPath, ["scripts/deploy-vps.mjs"], {
      encoding: "utf8",
      env: { ...process.env, VPS_HOST: host, VPS_DIR: dir },
    });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Configura VPS_HOST/);
  });
}
