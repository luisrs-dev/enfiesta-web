import { test, expect } from "@playwright/test";
for (const width of [320, 1366]) {
  test("Ideas por evento " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("/#evento-2");
    const area = page.locator("#eventos");
    await expect(
      area.getByRole("link", { name: "Planetario móvil" }),
    ).toBeVisible();
    await area.getByText("Matrimonios", { exact: true }).click();
    await expect(
      area.getByRole("link", { name: "Cabina 360°" }),
    ).toHaveAttribute("href", "/cabina-360/");
    await area.locator("[data-event]:visible").click();
    await expect(page.locator('select[name="Evento"]')).toHaveValue(
      "Matrimonios",
    );
    if (width === 320) await page.getByRole("button", { name: "Menú" }).click();
    await page.locator("nav summary").last().click();
    await page.locator("#menu").getByText("Municipalidades").click();
    await expect(
      area.getByRole("link", { name: "Cotizar evento municipal" }),
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  });
}
