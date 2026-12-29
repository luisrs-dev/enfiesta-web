import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";

const measurement =
  process.env.PUBLIC_GA_MEASUREMENT_ID ??
  readFileSync(".env.production", "utf8").match(
    /^PUBLIC_GA_MEASUREMENT_ID=(.+)$/m,
  )?.[1];
const queue = (page: Page) =>
  page.evaluate(() =>
    Array.from(window.dataLayer ?? [], (item) =>
      Array.from(item as ArrayLike<unknown>),
    ),
  );
const events = async (page: Page) =>
  (await queue(page))
    .filter((item) => item[0] === "event")
    .map((item) => item[1]);

test("GA4 queda inactivo en localhost y en la 404", async ({ page }) => {
  await page.goto("/");
  expect(await queue(page)).toEqual([]);
  await page.goto("/404.html");
  await expect(page.locator("meta[name=enfiesta-ga]")).toHaveCount(0);
});

for (const host of ["enfiesta.cl", "www.enfiesta.cl"]) {
  test(
    "GA4 con aceptación y sin datos del formulario en " + host,
    async ({ page, request }) => {
      test.skip(!measurement, "Medición desactivada");
      const tags: string[] = [];
      // Servir el build local con el origen de producción sin acceder a Internet.
      await page.route("**/*", async (route) => {
        const url = new URL(route.request().url());
        if (url.hostname === host) {
          const response = await request.get(url.pathname);
          return route.fulfill({ response });
        }
        if (url.hostname === "www.googletagmanager.com") {
          tags.push(url.href);
          return route.fulfill({
            contentType: "application/javascript",
            body: "",
          });
        }
        return route.abort();
      });
      await page.goto("https://" + host + "/cabina-360/?nombre=Privado#dato");
      expect(tags).toHaveLength(0);
      await page.setViewportSize({ width: 320, height: 640 });
      await page.locator("#cookie-reject").click();
      await page.reload();
      await expect(page.locator("#cookie-notice")).toBeHidden();
      expect(tags).toHaveLength(0);
      await page.locator("#cookie-settings").click();
      await expect(page.locator("#cookie-accept")).toBeFocused();
      await page.keyboard.press("Enter");
      await page.setViewportSize({ width: 1280, height: 900 });
      expect((await queue(page))[0]).toEqual([
        "consent",
        "default",
        {
          analytics_storage: "granted",
          ad_storage: "denied",
          ad_user_data: "denied",
          ad_personalization: "denied",
        },
      ]);
      await expect.poll(() => tags.length).toBe(1);
      expect(tags[0]).toBe(
        "https://www.googletagmanager.com/gtag/js?id=" + measurement,
      );
      expect(await events(page)).toEqual(["page_view", "service_view"]);
      expect(await queue(page)).toContainEqual([
        "config",
        measurement,
        expect.objectContaining({
          send_page_view: false,
          page_location: "https://" + host + "/cabina-360/",
        }),
      ]);
      await page.evaluate(() => {
        document.addEventListener("click", (event) => event.preventDefault());
        window.open = () => null;
      });
      await page.locator("footer a[href^='tel:']").click();
      await page.locator("footer a[href^='https://wa.me']").click();
      await page.locator("#show-preview").click();
      await page.keyboard.press("Escape");
      await page
        .locator("#video video")
        .evaluate(async (v: HTMLVideoElement) => {
          v.muted = true;
          await v.play();
          v.pause();
          await v.play();
          v.pause();
        });
      await page.getByLabel("Nombre").fill("Privado");
      await page.getByLabel("Comuna").fill("LugarSecreto");
      await page.getByLabel("Fecha").fill("2030-05-01");
      await page
        .locator("#cotizar form")
        .evaluate((form: HTMLFormElement) => form.requestSubmit());
      expect(await events(page)).toEqual([
        "page_view",
        "service_view",
        "phone_click",
        "whatsapp_click",
        "gallery_view",
        "video_play",
        "quote_start",
        "whatsapp_click",
      ]);
      expect(JSON.stringify(await queue(page))).not.toMatch(
        /Privado|#dato|LugarSecreto|2030-05-01|wa\.me|56998895920/,
      );
      await page.reload();
      await expect.poll(() => tags.length).toBe(2);
      await page.evaluate(() => {
        document.cookie = "_ga=test; Path=/";
      });
      await page.locator("#cookie-settings").click();
      await Promise.all([
        page.waitForEvent("load"),
        page.locator("#cookie-reject").click(),
      ]);
      expect(await page.evaluate(() => document.cookie)).not.toContain("_ga=");
      expect(await queue(page)).toEqual([]);
      await page.evaluate(() =>
        localStorage.setItem("enfiesta:analytics:v1", "yes"),
      );
      await page.goto("https://" + host + "/juegos-acuaticos/");
      await page.locator("#modelos [data-model]").first().click();
      await page.evaluate(() =>
        document.addEventListener("click", (e) => e.preventDefault()),
      );
      await page.locator('main a[href="/fiesta-de-espuma/"]').click();
      expect(await queue(page)).toContainEqual([
        "event",
        "catalog_select",
        expect.objectContaining({ catalog_category: "espuma" }),
      ]);
      expect(await queue(page)).toContainEqual([
        "event",
        "model_quote",
        expect.objectContaining({ item_id: "parque-acuatico" }),
      ]);
      const signal =
        host === "enfiesta.cl" ? "doNotTrack" : "globalPrivacyControl";
      await page.addInitScript((key) => {
        Object.defineProperty(navigator, key, {
          value: key === "doNotTrack" ? "1" : true,
        });
      }, signal);
      await page.reload();
      expect(await queue(page)).toEqual([]);
      await page.unrouteAll({ behavior: "wait" });
      expect(tags).toHaveLength(3);
    },
  );
}
