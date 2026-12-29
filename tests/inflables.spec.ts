import { test, expect } from "@playwright/test";
for (const width of [320, 1366])
  test("Landing de inflables " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    if (width === 320) {
      await page.getByRole("button", { name: "Menú" }).click();
      await page.locator("#menu summary").first().click();
      await page.locator("#menu").getByText("Ver todos los inflables").click();
    } else await page.locator("#juegos-inflables").click();
    await expect(page).toHaveURL(/\/juegos-inflables\/$/);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
      "href",
      "https://enfiesta.cl/juegos-inflables/",
    );
    await expect(page.locator("header a[href='/'] img")).toHaveAttribute(
      "alt",
      "Enfiesta",
    );
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    await page.screenshot({ path: "test-results/inflables-" + width + ".png" });
    await page.getByText("Cotizar inflable", { exact: true }).click();
    await expect(
      page.getByLabel("Juegos inflables", { exact: true }),
    ).toBeChecked();
  });
test("Catálogo real y cotización desde cada ficha", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/juegos-inflables/");
  const cards = page.locator("#modelos article");
  await expect(cards).toHaveCount(5);
  const names = [
    "Tobogán doble",
    "Tobogán Everest",
    "Parque acuático",
    "Deslizador de agua",
    "Saltarín con resbalín",
  ];
  await expect(cards.locator("h3")).toHaveText(names);
  for (const [i, name] of names.entries()) {
    await cards.nth(i).getByText("Ver detalles →").click();
    await expect(page.locator("h1")).toHaveText(name);
    await expect(page.locator("dd").first()).toContainText(
      [
        "7 × 6 × 5",
        "Por confirmar",
        "Por confirmar",
        "6 × 2,5 × 2",
        "Por confirmar",
      ][i],
    );
    if (name === "Parque acuático") {
      const photo = page.locator("#gallery img").first();
      await expect(photo).toHaveAttribute("alt", /toboganes amarillos/);
      await photo.evaluate((img: HTMLImageElement) => img.decode());
      await expect(page.getByText("Ilustración referencial")).toHaveCount(0);
    }
    if (i === 1)
      await page.locator("main video").evaluate(async (v: HTMLVideoElement) => {
        await v.play();
        v.pause();
      });
    await page.getByRole("button", { name: "Ampliar imagen" }).click();
    if (!i) {
      await page.keyboard.press("ArrowRight");
      await expect(page.locator("dialog")).toContainText("subida central");
    }
    await expect(page.locator("dialog img")).toHaveJSProperty("complete", true);
    await page.keyboard.press("Escape");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
    await page.getByText("Cotizar este inflable").click();
    await expect(page.getByLabel("Modelo", { exact: true })).toHaveValue(name);
    await page.getByLabel("Nombre").fill("Prueba");
    await page.getByLabel("Comuna").fill("Talca");
    await page.getByLabel("Fecha").fill("2030-05-01");
    await page.evaluate(() => {
      window.open = () => null;
    });
    await page.getByText("Abrir WhatsApp").click();
    await expect(page.locator("output")).toContainText(name);
    await page.goto("/juegos-inflables/");
  }
});
for (const width of [320, 1366])
  test("Cobertura y traslado " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 920 });
    await page.goto("/juegos-inflables/");
    await page.getByText("Ver cobertura y traslados").click();
    const coverage = page.locator("#cobertura");
    await expect(coverage.locator("p").first()).toHaveCSS(
      "color",
      "rgb(255, 255, 255)",
    );
    await expect(coverage).toHaveCSS("background-color", "rgb(104, 28, 135)");
    await coverage.screenshot({
      path: "test-results/cobertura-" + width + ".png",
    });
    const schema = JSON.parse(
      await page.locator('script[type="application/ld+json"]').innerText(),
    );
    const cities: string[] = schema["@graph"].find(
      (item: Record<string, string>) => item["@type"] === "Service",
    ).areaServed;
    expect(cities).toEqual(
      expect.arrayContaining([
        "Talca",
        "Linares",
        "Curicó",
        "Constitución",
        "Licantén",
        "Iloca",
        "Pelluhue",
        "Pellines",
      ]),
    );
    for (const city of cities) {
      await coverage.getByRole("link", { name: city, exact: true }).click();
      await expect(page.getByLabel("Comuna", { exact: true })).toHaveValue(
        city === "Iloca"
          ? "Licantén"
          : city === "Pellines"
            ? "Constitución"
            : city,
      );
      await expect(page.getByLabel("Sector del evento")).toHaveValue(
        ["Iloca", "Pellines"].includes(city) ? city : "",
      );
    }
    await coverage.getByText("Consultar por otra comuna").click();
    await expect(page.getByLabel("Comuna", { exact: true })).toHaveValue("");
  });
for (const width of [320, 1366])
  test("Categorías y cotización acuática " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 840 });
    await page.goto("/");
    await expect(page.locator("#juegos-acuaticos")).toHaveAttribute(
      "href",
      "/juegos-acuaticos/",
    );
    if (width === 320) await page.getByRole("button", { name: "Menú" }).click();
    await page
      .locator("#menu summary")
      .filter({ hasText: "Juegos inflables" })
      .click();
    await page.locator("#menu").getByText("Juegos acuáticos").click();
    await expect(page).toHaveURL("/juegos-acuaticos/");
    await expect(page.locator("#modelos h3")).toHaveText([
      "Parque acuático",
      "Deslizador de agua",
    ]);
    await page
      .locator("#modelos article")
      .first()
      .getByText("Cotizar", { exact: true })
      .click();
    await expect(
      page.getByLabel("Juegos acuáticos", { exact: true }),
    ).toBeChecked();
    await expect(page.locator("textarea[name=Comentarios]")).toHaveValue(
      /Parque acuático/,
    );
    await page
      .locator("#modelos")
      .screenshot({ path: "test-results/agua-" + width + ".png" });
    await page.locator("#secos").click();
    await expect(page.locator("#modelos article:visible h3")).toHaveText([
      "Tobogán doble",
      "Tobogán Everest",
      "Saltarín con resbalín",
    ]);
    await page.locator("#modelos nav").getByText("Todos").click();
    await expect(page.locator("#modelos article:visible")).toHaveCount(5);
  });
