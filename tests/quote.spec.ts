import { test, expect } from "@playwright/test";
for (const width of [320, 1366])
  test("Cotizador general " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 920 });
    await page.goto("/#cotizar");
    const form = page.locator("#cotizar");
    await page.evaluate(() => {
      window.open = (url) => {
        document.body.dataset.destination = String(url);
        return null;
      };
    });
    await page.getByLabel("Nombre").fill("Daniela");
    await page.getByLabel("Comuna", { exact: true }).fill("Talca");
    await page.getByLabel("Fecha").fill("2030-03-02");
    await page.getByText("Abrir WhatsApp").click();
    await expect(form.getByRole("alert")).toBeVisible();
    for (const name of ["Juegos inflables", "Cabina 360°"])
      await form.getByRole("checkbox", { name }).check();
    await expect(form.getByRole("alert")).toBeHidden();
    await form.screenshot({ path: "test-results/quote-" + width + ".png" });
    await form.getByText("Ver mensaje").click();
    const preview = form.locator("output");
    await expect(preview).toContainText("Juegos inflables, Cabina 360°");
    await expect(preview).toContainText("02/03/2030");
    await expect(preview).not.toContainText("Cumpleaños");
    await page
      .getByLabel("Comentarios")
      .fill("¿Hay disponibilidad en la tarde?");
    await page.getByText("Abrir WhatsApp").click();
    const url = new URL(
      (await page.locator("body").getAttribute("data-destination"))!,
    );
    expect(url.searchParams.get("text")).toBe(await preview.textContent());
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  });
