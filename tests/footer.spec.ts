import { test, expect } from "@playwright/test";
for (const width of [320, 768, 1366])
  test("Pie de página " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const footer = page.getByRole("contentinfo");
    await footer.scrollIntoViewIfNeeded();
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('a.fixed[aria-label="WhatsApp"]')).toBeHidden();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    await footer.screenshot({ path: "test-results/footer-" + width + ".png" });
    await expect(
      footer
        .getByRole("navigation", { name: "Servicios de Enfiesta" })
        .locator("a"),
    ).toHaveCount(7);
    await expect(footer.locator('[href^="tel:"]')).toHaveAttribute(
      "href",
      "tel:+56998895920",
    );
    await expect(footer.locator('[href^="mailto:"]')).toHaveAttribute(
      "href",
      "mailto:contacto@enfiesta.cl",
    );
    for (const href of await footer
      .locator('a[href^="/"]')
      .evaluateAll((links) =>
        links.map((a) => (a as HTMLAnchorElement).href),
      )) {
      const url = new URL(href);
      const response = await page.request.get(href);
      expect(response.ok()).toBeTruthy();
      if (url.hash)
        expect(await response.text()).toContain(
          'id="' + url.hash.slice(1) + '"',
        );
    }
    await footer.getByText("Toro mecánico").click();
    await footer.getByText("Cotizar mi evento").click();
    await expect(page).toHaveURL("/toro-mecanico/#cotizar");
    await footer.getByText("Volver arriba").click();
    await expect(page).toHaveURL("/toro-mecanico/#inicio");
  });
