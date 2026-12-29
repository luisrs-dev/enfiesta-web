import { test, expect } from "@playwright/test";
import { readFileSync, readdirSync } from "node:fs";
const origin = "https://enfiesta.cl";
const file = (name: string) => readFileSync("dist/" + name, "utf8");
const paths = readdirSync("dist", { recursive: true, encoding: "utf8" })
  .filter((f) => f.endsWith("index.html"))
  .map((f) => "/" + f.slice(0, -10));
test("Inventario público y metadatos", async ({ page }) => {
  test.setTimeout(90000);
  expect(file("robots.txt")).toContain(
    "Sitemap: " + origin + "/sitemap-index.xml",
  );
  expect(file("sitemap-index.xml")).toContain(origin + "/sitemap-0.xml");
  const urls = Array.from(
    file("sitemap-0.xml").matchAll(/<loc>([^<]+)<\/loc>/g),
    (m) => m[1],
  );
  expect(urls.sort()).toEqual(paths.map((p) => origin + p).sort());
  expect(paths).toHaveLength(17);
  expect(paths.join(" ")).not.toMatch(
    /tobogan-simple-de-agua|tobogan-de-agua-con-piscina|utalca|upload-videos|360-media|robot-led|admin|login/,
  );
  const names = new Set(),
    descriptions = new Set();
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const path of [...paths, "/404.html"]) {
    expect((await page.goto(path))?.ok()).toBeTruthy();
    await page.evaluate(() => document.fonts.ready);
    await page.keyboard.press("Tab");
    await expect(page.locator('a[href="#contenido"]')).toBeFocused();
    await expect(page.locator("a:focus")).toHaveCSS("outline-style", "solid");
    expect
      .soft(
        await page.evaluate(() => document.documentElement.scrollWidth),
        path,
      )
      .toBe(320);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("meta[name=robots]")).toHaveAttribute(
      "content",
      path === "/404.html" ? "noindex,follow" : "index,follow",
    );
    if (path !== "/404.html") {
      await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
        "href",
        origin + path,
      );
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
        "content",
        origin + path,
      );
    }
    names.add(await page.title());
    descriptions.add(
      await page.locator("meta[name=description]").getAttribute("content"),
    );
    for (const key of [
      "og:title",
      "og:description",
      "og:type",
      "og:site_name",
      "og:locale",
      "twitter:card",
      "twitter:title",
      "twitter:description",
      "twitter:image",
    ])
      await expect(
        page.locator('meta[property="' + key + '"],meta[name="' + key + '"]'),
      ).toHaveAttribute("content", /.+/);
    const image = await page
      .locator('meta[property="og:image"]')
      .getAttribute("content");
    expect(image).toMatch(/^https:\/\/enfiesta\.cl\/_astro\//);
    expect(
      await page.evaluate(async (src) => {
        const i = new Image();
        i.src = src;
        await i.decode();
        return [i.naturalWidth, i.naturalHeight];
      }, new URL(image!).pathname),
    ).toEqual([1200, 630]);
    const graph = JSON.parse(
      await page.locator('script[type="application/ld+json"]').innerText(),
    )["@graph"];
    const types = graph.map((n: Record<string, string>) => n["@type"]);
    expect(types).toContain("WebSite");
    expect(types).toContain(path === "/contacto/" ? "ContactPage" : "WebPage");
    if (!["/", "/404.html", "/contacto/"].includes(path)) {
      expect(types).toContain("BreadcrumbList");
      expect(graph[types.indexOf("Service")].provider["@id"]).toBe(
        origin + "/#organization",
      );
    }
    for (const link of await page
      .locator("a[href]")
      .evaluateAll((nodes) =>
        nodes.map((n) => (n as HTMLAnchorElement).href),
      )) {
      const u = new URL(link);
      if (u.hostname !== "127.0.0.1") continue;
      if (u.pathname === "/404.html" && path === u.pathname) {
        expect(file("404.html")).toContain('id="' + u.hash.slice(1) + '"');
        continue;
      }
      expect.soft(paths, path + " " + link).toContain(u.pathname);
      if (u.hash)
        expect
          .soft(
            file(u.pathname.slice(1) + "index.html").includes(
              'id="' + u.hash.slice(1) + '"',
            ),
            path + " " + link,
          )
          .toBeTruthy();
    }
  }
  expect(names.size).toBe(paths.length + 1);
  expect(descriptions.size).toBe(names.size);
});
