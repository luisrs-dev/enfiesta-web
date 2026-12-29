import { test, expect } from "@playwright/test";
for (const width of [320, 1366])
  test("Planetario móvil " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    if (width === 320) {
      await page.getByRole("button", { name: "Menú" }).click();
      await page
        .locator("#menu summary")
        .filter({ hasText: "Servicios" })
        .click();
      await page.locator("#menu").getByText("Planetario móvil").click();
    } else await page.locator("#planetario-movil").click();
    await expect(page).toHaveURL("/planetario-movil/");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
      "href",
      "https://enfiesta.cl/planetario-movil/",
    );
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    await page.screenshot({
      path: "test-results/planetario-" + width + ".png",
    });
    await page.getByText("Ver el domo", { exact: false }).first().click();
    await page.locator("#expand").click();
    await page.getByRole("button", { name: "Siguiente" }).click();
    await expect(page.locator("dialog")).toContainText("Entrada al interior");
    await page.keyboard.press("Escape");
    await page.getByRole("link", { name: "Cotizar planetario" }).click();
    await page.getByLabel("Nombre").fill("Prueba");
    await page.getByLabel("Comuna").fill("Talca");
    await page.getByLabel("Fecha").fill("2030-05-01");
    await page.getByLabel("Recinto cerrado").fill("Gimnasio");
    await page.getByLabel("Edades o cursos").fill("4° básico");
    await page.getByLabel("Invitados aproximados").fill("30");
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
    for (const text of ["Planetario móvil", "Gimnasio", "4° básico", "30"])
      expect(message).toContain(text);
  });
