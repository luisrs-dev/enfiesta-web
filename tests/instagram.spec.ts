import { test, expect } from "@playwright/test";
for (const width of [320, 1366])
  test("Galería de inicio " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const requests: string[] = [];
    page.on("request", (r) => {
      if (r.url().includes("instagram.com")) requests.push(r.url());
    });
    await page.goto("/");
    if (width === 320) await page.getByRole("button", { name: "Menú" }).click();
    await page.locator("#menu").getByText("Galería").click();
    await expect(page).toHaveURL("/#galeria");
    const gallery = page.locator("#galeria");
    await expect(gallery.locator("img")).toHaveCount(6);
    await gallery
      .locator("img")
      .evaluateAll((images) =>
        Promise.all(images.map((img) => (img as HTMLImageElement).decode())),
      );
    await expect(gallery.getByText("Síguenos en Instagram")).toHaveAttribute(
      "href",
      "https://www.instagram.com/en.fiesta/",
    );
    expect(requests).toHaveLength(0);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    await gallery.screenshot({
      path: "test-results/instagram-" + width + ".png",
    });
  });
