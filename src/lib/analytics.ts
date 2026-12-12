type GoogleTagWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};

const MEASUREMENT_ID = "G-MM1PQ30MY0";
const PRODUCTION_HOSTS = new Set(["thumbsad.com", "www.thumbsad.com"]);
let configured = false;

/** Only fixed, non-personal parameters are accepted here. Never pass a form payload. */
export function trackAcceptedForm(form: "webinar" | "newsletter", language: string): void {
  if (typeof window === "undefined" || process.env.NODE_ENV !== "production" ||
      !PRODUCTION_HOSTS.has(window.location.hostname) ||
      /^\/studio(?:\/|$)/.test(window.location.pathname)) return;
  try {
    const target = window as GoogleTagWindow;
    const gtag: (...args: unknown[]) => void = target.gtag ?? function () {
      target.dataLayer ??= [];
      // Keep the documented gtag.js IArguments queue format.
      // eslint-disable-next-line prefer-rest-params
      target.dataLayer.push(arguments);
    };
    target.gtag ??= gtag;
    if (!configured) {
      // Use the existing Google tag loader, without adding another page_view.
      gtag("config", MEASUREMENT_ID, { send_page_view: false });
      configured = true;
    }
    gtag("event", form === "newsletter" ? "newsletter_subscribe" : "generate_lead", {
      send_to: MEASUREMENT_ID,
      form_id: form,
      language: language.toLowerCase() === "tr" ? "tr" : "en",
    });
  } catch {
    // Measurement availability must never turn a saved form into a failed submission.
  }
}
