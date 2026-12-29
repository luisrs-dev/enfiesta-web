import { test, expect } from "@playwright/test";
for (const [slug, title] of [
  ["cabina-fotografica", "Cabina fotográfica"],
  ["toro-mecanico", "Toro mecánico"],
  ["metegol", "Metegol"],
  ["reloj-mecanico", "Reloj mecánico"],
  ["fiesta-de-espuma", "Fiesta de espuma"],
])
  for (const width of [320, 1366])
    test(title + " " + width, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      let requested = false;
      page.on("request", (r) => {
        if (r.url().endsWith(".mp4") && !r.url().includes("/videos/inicio"))
          requested = true;
      });
      await page.goto("/");
      if (width === 320) {
        await page.getByRole("button", { name: "Menú" }).click();
        await page
          .locator("#menu summary")
          .filter({ hasText: "Servicios" })
          .click();
        await page.locator("#menu").getByText(title).click();
      } else await page.locator("#" + slug).click();
      await expect(page).toHaveURL("/" + slug + "/");
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
        "href",
        "https://enfiesta.cl/" + slug + "/",
      );
      await page
        .locator("main picture img")
        .evaluate((img: HTMLImageElement) => img.decode());
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
      await page.screenshot({
        path: "test-results/" + slug + "-" + width + ".png",
      });
      if (slug === "cabina-fotografica") {
        expect(requested).toBe(false);
        await page
          .getByRole("button", {
            name: "Reproducir video de la cabina fotográfica",
          })
          .click();
        const video = page.locator("#cabina-video");
        await expect
          .poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime))
          .toBeGreaterThan(0);
        await video.evaluate((v: HTMLVideoElement) => v.pause());
        expect(requested).toBe(true);
        await expect(
          page.getByText("Libro de recuerdos", { exact: true }).first(),
        ).toBeVisible();
      }
      if (slug === "fiesta-de-espuma" || slug === "metegol") {
        expect(requested).toBe(false);
        await page.getByRole("link", { name: "Ver video" }).click();
        const video = page.locator("main video");
        await video.evaluate(async (v: HTMLVideoElement) => {
          v.muted = true;
          await v.play();
          v.pause();
        });
        expect(requested).toBe(true);
      }
      await page.locator("main summary").first().click();
      await expect(page.locator("main details p").first()).toBeVisible();
      await page
        .getByRole("link", { name: "Cotizar " + title.toLowerCase() })
        .click();
      await expect(page).toHaveURL("/" + slug + "/#cotizar");
      await expect(page.getByRole("checkbox", { name: title })).toBeChecked();
    });

test("Cabina fotográfica por horas con adicionales", async ({ page }) => {
  await page.goto("/cabina-fotografica/");
  await page.getByLabel("Nombre").fill("Prueba");
  await page.getByLabel("Comuna").fill("Talca");
  await page.getByLabel("Fecha").fill("2030-05-01");
  await page.getByLabel("Horas de servicio").fill("3");
  await page.getByLabel("Hora de inicio").fill("19:30");
  for (const name of ["Fotos con imán", "Libro de recuerdos"])
    await page.getByRole("checkbox", { name }).check();
  await page.evaluate(() => {
    window.open = (url) => {
      document.body.dataset.destination = String(url);
      return null;
    };
  });
  await page.getByText("Abrir WhatsApp").click();
  const message = new URL(
    (await page.locator("body").getAttribute("data-destination"))!,
  ).searchParams.get("text");
  for (const text of [
    "Cabina fotográfica",
    "Horas de servicio: 3",
    "Hora de inicio: 19:30",
    "Fotos con imán",
    "Libro de recuerdos",
  ])
    expect(message).toContain(text);
  expect(message).not.toContain("Cotillón");
});
