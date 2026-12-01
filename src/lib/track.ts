/**
 * Conversion events. Sends to Google Analytics / Meta only if the visitor has
 * allowed them (those scripts don't exist otherwise), so this is always safe to call.
 * GA4 event names used here — mark these as Key events in GA4:
 *   generate_lead   form sent (method: "contact_form" | "partner_form")
 *   whatsapp_click  any WhatsApp link or button
 *   email_click / phone_click
 */
type Params = Record<string, string | number | undefined>;

export function track(event: string, params: Params = {}) {
  if (typeof window === "undefined") return;
  const w = window as unknown as { gtag?: (...a: unknown[]) => void; fbq?: (...a: unknown[]) => void };
  const data = { page_path: window.location.pathname, ...params };
  try {
    w.gtag?.("event", event, data);
    if (event === "generate_lead") w.fbq?.("track", "Lead");
    if (event === "whatsapp_click") w.fbq?.("track", "Contact");
  } catch {
    // Analytics must never break the page.
  }
}
