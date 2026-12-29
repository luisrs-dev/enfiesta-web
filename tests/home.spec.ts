import { test, expect } from "@playwright/test";
for (const width of [320, 1366]) {
  test("Navegación y cotización " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator("h1")).toHaveCount(1);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    await page.screenshot({ path: "test-results/" + width + ".png" });
    if (width === 320) await page.getByRole("button", { name: "Menú" }).click();
    await page
      .locator("#menu summary")
      .filter({ hasText: "Servicios" })
      .click();
    await page.locator("#menu").getByText("Cabina 360°").click();
    await expect(page).toHaveURL(/\/cabina-360\/$/);
    await page.getByRole("link", { name: "Cotizar cabina" }).click();
    await expect(
      page.getByRole("checkbox", { name: "Cabina 360°" }),
    ).toBeChecked();
    await page.getByLabel("Nombre").fill("Prueba");
    await page.getByLabel("Comuna").fill("Talca");
    await page.getByLabel("Fecha").fill("2030-05-01");
    await page.evaluate(() => {
      window.open = (url) => {
        document.body.dataset.destination = String(url);
        return null;
      };
    });
    await page.getByText("Abrir WhatsApp").click();
    await expect(page.locator("output")).toContainText("Cabina 360°");
    const url = new URL(
      (await page.locator("body").getAttribute("data-destination"))!,
    );
    expect(url.pathname).toBe("/56998895920");
    expect(url.searchParams.get("text")).toContain("Cabina 360°");
  });
}
for (const width of [320, 1366])
  test("Cabina 360° y descarga a pedido " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    let loaded = false;
    page.on("request", (req) => {
      if (req.url().endsWith(".mp4") && !req.url().includes("/videos/inicio"))
        loaded = true;
    });
    await page.goto("/");
    await page.locator("#cabina-360").click();
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator("h1")).toHaveCount(1);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    await page.screenshot({ path: "test-results/cabina-" + width + ".png" });
    expect(loaded).toBeFalsy();
    await page.getByText("Ver video", { exact: true }).click();
    await page.locator("#video video").evaluate(async (v: HTMLVideoElement) => {
      v.muted = true;
      await v.play();
      v.pause();
    });
    expect(loaded).toBeTruthy();
    await page.locator("#show-preview").click();
    const preview = page.locator("#descargas dialog");
    await expect(preview).toBeVisible();
    await preview
      .locator("img")
      .evaluate((img: HTMLImageElement) => img.decode());
    await page.keyboard.press("Escape");
    await expect(preview).not.toBeVisible();
    await page
      .locator("#descargas")
      .screenshot({ path: "test-results/descargas-" + width + ".png" });

    const clips = page.locator("[data-clip]");
    await expect(clips).toHaveCount(4);
    const dialog = page.locator("#galeria dialog");
    const player = dialog.locator("video");
    await page
      .locator("#galeria")
      .screenshot({ path: "test-results/videos-" + width + ".png" });
    for (let i = 0; i < 4; i++) {
      if (i === 0) await clips.first().click();
      else await dialog.getByLabel("Video siguiente").click();
      await expect(player).toHaveAttribute(
        "src",
        "/videos/cabina-360/evento-0" + (i + 1) + ".mp4",
      );
      await expect
        .poll(() => player.evaluate((v: HTMLVideoElement) => v.currentTime))
        .toBeGreaterThan(0);
    }
    await dialog.getByLabel("Video anterior").click();
    await expect(dialog).toContainText("3 de 4");
    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    await expect(player).not.toHaveAttribute("src", /.+/);
    await page.locator("header .btn").click();
    await expect(page).toHaveURL(/cabina-360\/#cotizar$/);
  });
for (const width of [320, 1366])
  test("Preguntas frecuentes del inicio " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.locator("footer").getByText("Preguntas frecuentes").click();
    await expect(page).toHaveURL("/#preguntas");
    const faq = page.locator("#preguntas");
    await expect(faq.locator("details")).toHaveCount(8);
    await expect(faq.locator("details p").first()).toBeVisible();
    await faq.screenshot({ path: "test-results/preguntas-" + width + ".png" });
    const summary = faq.getByText("¿Se trasladan fuera de Talca?");
    await summary.focus();
    await page.keyboard.press("Enter");
    await expect(faq.getByText(/Con los juegos inflables/)).toBeVisible();
    await faq
      .locator("details")
      .evaluateAll((items) =>
        items.forEach((item) => item.setAttribute("open", "")),
      );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    for (const href of await faq
      .locator("a")
      .evaluateAll((items) =>
        items.map((a) => (a as HTMLAnchorElement).href),
      )) {
      const url = new URL(href);
      const response = await page.request.get(href);
      expect(response.ok()).toBeTruthy();
      if (url.hash)
        expect(await response.text()).toContain(
          'id="' + url.hash.slice(1) + '"',
        );
    }
    await faq.getByText("Ir al cotizador").click();
    await expect(page).toHaveURL("/#cotizar");
  });
for (const width of [320, 1366])
  test("Portada y cotización rápida " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const film = page.locator("#hero-film");
    await expect(film).toHaveAttribute(
      "src",
      width === 320 ? "/videos/inicio-movil.mp4" : "/videos/inicio.mp4",
    );
    await expect(film).toHaveJSProperty("muted", true);
    await expect(film).toHaveJSProperty("autoplay", true);
    await expect
      .poll(() => film.evaluate((v: HTMLVideoElement) => v.currentTime))
      .toBeGreaterThan(0);
    await page.getByRole("button", { name: "Pausar video de fondo" }).click();
    await expect(film).toHaveJSProperty("paused", true);
    await page.locator("#cotizar").scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(film).toHaveJSProperty("paused", true);
    await page
      .getByRole("button", { name: "Reproducir video de fondo" })
      .click();
    await expect(film).toHaveJSProperty("paused", false);
    const panel = page.locator("#rapida");
    if (width === 320) await panel.locator("summary").click();
    await panel.locator("#quick-service").selectOption("Metegol");
    await panel.locator("#quick-service").selectOption("Juegos acuáticos");
    await expect(
      page.locator("#cotizar").getByLabel("Metegol"),
    ).not.toBeChecked();
    await panel.locator("[data-field=Evento]").selectOption("Colegios");
    await panel.locator("[data-field=Fecha]").fill("2030-05-05");
    await panel.locator("[data-field=Invitados]").fill("55");
    await panel.getByText("Continuar").click();
    await expect(page).toHaveURL(/#cotizar$/);
    const form = page.locator("#cotizar");
    await expect(form.getByLabel("Juegos acuáticos")).toBeChecked();
    await expect(form.locator("[name=Evento]")).toHaveValue("Colegios");
    await expect(form.locator("[name=Fecha]")).toHaveValue("2030-05-05");
    await expect(form.locator("[name=Invitados]")).toHaveValue("55");
    await expect(form.locator("output")).toContainText("Invitados: 55");
  });
test("Movimiento reducido conserva la foto", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("#hero-film")).not.toHaveAttribute("src", /.+/);
  await expect(
    page.getByRole("button", { name: "Reproducir video de fondo" }),
  ).toBeVisible();
});
