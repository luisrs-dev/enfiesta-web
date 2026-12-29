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
  let initialized = false;
  let quoteStarted = false;
  const played = new Set<string>();
  const privacy = navigator as Navigator & { globalPrivacyControl?: boolean };
  const disabledKey = `ga-disable-${id}` as const;
  const consent = (allowed: boolean) => ({
    analytics_storage: allowed ? "granted" : "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });

  window.addEventListener("enfiesta:analytics", (event) => {
    const allowed =
      event instanceof CustomEvent &&
      event.detail === true &&
      !privacy.globalPrivacyControl &&
      navigator.doNotTrack !== "1";
    if (allowed === Boolean(send)) return;
    window[disabledKey] = !allowed;
    if (!allowed) {
      send = undefined;
      window.gtag?.("consent", "update", consent(false));
      return;
    }
    if (!initialized) {
      if (window.gtag) return;
      window.gtag = gtag;
      window.gtag("consent", "default", consent(false));
    }
    window.gtag?.("consent", "update", consent(true));
    send = (action) =>
      window.gtag?.("event", action.name, {
        page_path: path,
        ...(service && { service_name: service }),
        ...("location" in action && { button_location: action.location }),
      });
    if (initialized) return;
    initialized = true;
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
  });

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
