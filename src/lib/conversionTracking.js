import { pages } from "../seo.js";

export const conversionEvents = Object.freeze([
  "generate_lead", "whatsapp_click", "phone_click", "email_click", "phone_copy", "email_copy",
]);
const allowedParams = /^(utm_(source|medium|campaign|content|term|id)|gclid|fbclid|li_fat_id)$/i;

export function eligibleConversionPage(location) {
  if (!location || !Object.hasOwn(pages, location.pathname) ||
      ["/career", "/T&C", "/privacy&policy"].includes(location.pathname)) return false;
  // Do not create a conversion event with an unexpected/potentially personal URL.
  return [...new URLSearchParams(location.search || "")].every(([key, value]) =>
    allowedParams.test(key) && value.length <= 240 && /^[A-Za-z0-9_ .~+-]*$/.test(value)
  ) && (!location.hash || /^#[A-Za-z0-9_-]+$/.test(location.hash));
}

// Deliberately send only the fixed event name. No form fields, contact details,
// submission IDs, link URLs or clipboard contents are included.
export function trackConversion(name, browser = typeof window === "undefined" ? null : window) {
  try {
    if (!conversionEvents.includes(name) || !eligibleConversionPage(browser?.location)) return false;
    (browser.dataLayer = browser.dataLayer || []).push({ event: name });
    return true;
  } catch {
    // An analytics failure must never interrupt enquiries or contact actions.
    return false;
  }
}

export function contactLinkEvent(href, base = "https://blorencedesign.com/") {
  if (typeof href !== "string") return null;
  try {
    const url = new URL(href, base);
    if (url.protocol === "tel:") return "phone_click";
    if (url.protocol === "mailto:") return "email_click";
    if (url.protocol === "https:" && (
      (url.hostname === "api.whatsapp.com" && url.pathname === "/send") ||
      (url.hostname === "web.whatsapp.com" && url.pathname === "/send") ||
      url.hostname === "wa.me")) return "whatsapp_click";
  } catch {}
  return null;
}

export function installContactConversionTracking(browser = typeof window === "undefined" ? null : window) {
  if (!browser?.document) return () => {};
  const listener = event => {
    if (!event.isTrusted || (event.type === "auxclick" && event.button !== 1)) return;
    const anchor = event.target?.closest?.("a[href]");
    if (!anchor) return;
    const name = contactLinkEvent(anchor.getAttribute("href"), browser.location.href);
    if (name) trackConversion(name, browser);
  };
  browser.document.addEventListener("click", listener, true);
  browser.document.addEventListener("auxclick", listener, true);
  return () => {
    browser.document.removeEventListener("click", listener, true);
    browser.document.removeEventListener("auxclick", listener, true);
  };
}
