type Placement =
  | "header"
  | "footer"
  | "main"
  | "floating"
  | "quote"
  | "gallery"
  | "instagram"
  | "preview";
type AnalyticsEvent =
  | { name: "catalog_select"; category: "agua" | "seco" | "todos" | "espuma" }
  | { name: "model_quote"; item: string }
  | {
      name:
        | "whatsapp_click"
        | "phone_click"
        | "quote_click"
        | "gallery_view"
        | "video_play";
      location: Placement;
    }
  | { name: "service_view" | "quote_start" | "generate_lead" };

declare global {
  interface Window {
    [key: `ga-disable-${string}`]: boolean | undefined;
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let send: ((event: AnalyticsEvent) => void) | undefined;

// Solo metadatos de la página y categorías cerradas. Nunca se acepta el contenido del formulario.
export function trackEvent(event: AnalyticsEvent) {
  send?.(event);
}

function gtag() {
  // Google procesa objetos Arguments en la cola de comandos.
  // eslint-disable-next-line prefer-rest-params
  (window.dataLayer ??= []).push(arguments);
}

export function initAnalytics(config: HTMLMetaElement) {
  const id = config.content;
  const path = config.dataset.path;
  const service = config.dataset.serviceName;
  if (
    !import.meta.env.PROD ||
    !["https://enfiesta.cl", "https://www.enfiesta.cl"].includes(
      location.origin,
    ) ||
    !path ||
    config.dataset.ready ||
    window.gtag
  )
    return;
  config.dataset.ready = "true";
  const privacy = navigator as Navigator & { globalPrivacyControl?: boolean };
  if (
    privacy.globalPrivacyControl ||
    navigator.doNotTrack === "1" ||
    window[`ga-disable-${id}`]
  )
    return;

  const notice = document.getElementById("cookie-notice");
  const settings = document.getElementById("cookie-settings");
  const accept = document.getElementById("cookie-accept");
  const reject = document.getElementById("cookie-reject");
  if (!notice || !settings || !accept || !reject) return;
  const key = "enfiesta:analytics:v1";
  let choice: string | null = null;
  try {
    choice = localStorage.getItem(key);
  } catch {
    /* Solo este documento */
  }
  settings.hidden = false;
  notice.hidden = choice === "yes" || choice === "no";
  settings.onclick = () => {
    notice.hidden = false;
    accept.focus();
  };
  const apply = (allowed: boolean) => {
    if (allowed) {
      if (!window.gtag) startAnalytics(id, path, service);
      return;
    }
    send = undefined;
    if (window.gtag) {
      window[`ga-disable-${id}`] = true;
      window.gtag("consent", "update", { analytics_storage: "denied" });
    }
    for (const part of document.cookie.split(";")) {
      const name = part.split("=")[0].trim();
      if (!/^_ga(?:_[A-Za-z0-9_-]+)?$/.test(name)) continue;
      for (const domain of [
        "",
        "; Domain=enfiesta.cl",
        "; Domain=" + location.hostname,
      ]) {
        document.cookie = name + "=; Max-Age=0; Path=/" + domain;
      }
    }
    if (window.gtag) location.reload();
  };
  const choose = (allowed: boolean) => {
    try {
      localStorage.setItem(key, allowed ? "yes" : "no");
    } catch {
      /* Solo este documento */
    }
    notice.hidden = true;
    if (settings.getBoundingClientRect().top < innerHeight)
      settings.focus({ preventScroll: true });
    apply(allowed);
  };
  accept.onclick = () => choose(true);
  reject.onclick = () => choose(false);
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) {
      notice.hidden = event.newValue !== null;
      apply(event.newValue === "yes");
    }
  });
  if (choice === "yes") apply(true);
}

function startAnalytics(id: string, path: string, service?: string) {
  let quoteStarted = false;
  const played = new Set<string>();
  window.gtag = gtag;
  window.gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  send = (action) =>
    window.gtag?.("event", action.name, {
      page_path: path,
      ...("category" in action && { catalog_category: action.category }),
      ...("item" in action && { item_id: action.item }),
      ...(service && { service_name: service }),
      ...("location" in action && { button_location: action.location }),
    });
  window.gtag?.("js", new Date());
  window.gtag?.("config", id, {
    send_page_view: false,
    page_location: location.origin + path,
    page_referrer: document.referrer ? new URL(document.referrer).origin : "",
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  window.gtag?.("event", "page_view", { page_path: path });
  if (service) trackEvent({ name: "service_view" });
  const tag = document.createElement("script");
  tag.async = true;
  tag.referrerPolicy = "origin";
  tag.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
  document.head.append(tag);

  document.addEventListener("click", ({ target }) => {
    if (!send || !(target instanceof Element)) return;
    if (
      target.closest(
        "#show-preview, #gallery button:not(form button), #galeria a.frame",
      )
    ) {
      trackEvent({
        name: "gallery_view",
        location: target.closest("#show-preview")
          ? "preview"
          : target.closest("#gallery")
            ? "gallery"
            : "instagram",
      });
      return;
    }
    const link = target.closest("a");
    if (!link || link.closest("form")) return;
    if (link.origin === location.origin) {
      if (link.pathname === "/juegos-acuaticos/")
        trackEvent({ name: "catalog_select", category: "agua" });
      if (link.pathname === "/juegos-inflables/")
        trackEvent({
          name: "catalog_select",
          category: link.hash === "#secos" ? "seco" : "todos",
        });
      if (
        path === "/juegos-acuaticos/" &&
        link.pathname === "/fiesta-de-espuma/"
      )
        trackEvent({ name: "catalog_select", category: "espuma" });
      const item = link.getAttribute("data-item");
      if (item && link.closest("#modelos article") && /^[a-z0-9-]+$/.test(item))
        trackEvent({ name: "model_quote", item });
    }
    const placement = link.closest("header")
      ? "header"
      : link.closest("footer")
        ? "footer"
        : link.matches(".fixed")
          ? "floating"
          : "main";
    if (link.hostname === "wa.me")
      trackEvent({ name: "whatsapp_click", location: placement });
    else if (link.protocol === "tel:")
      trackEvent({ name: "phone_click", location: placement });
    else if (link.hash === "#cotizar")
      trackEvent({ name: "quote_click", location: placement });
  });
  document.addEventListener("input", ({ target, isTrusted }) => {
    if (
      send &&
      isTrusted &&
      !quoteStarted &&
      target instanceof Element &&
      target.closest("#cotizar form")
    ) {
      quoteStarted = true;
      trackEvent({ name: "quote_start" });
    }
  });
  document.addEventListener("enfiesta:whatsapp", () =>
    trackEvent({ name: "whatsapp_click", location: "quote" }),
  );
  document.addEventListener(
    "playing",
    ({ target }) => {
      if (
        !send ||
        !(target instanceof HTMLVideoElement) ||
        target.id === "hero-film" ||
        !target.currentSrc ||
        played.has(target.currentSrc)
      )
        return;
      played.add(target.currentSrc);
      trackEvent({
        name: "video_play",
        location: target.closest("dialog") ? "gallery" : "main",
      });
    },
    true,
  );
}
