/**
 * Consent configuration: the single place that decides which non-essential
 * technologies exist on the site. Each integration is switched on by an
 * environment variable and belongs to one consent category. Nothing in a
 * category loads until the visitor allows that category.
 *
 * With no integrations configured (the default), the site sets no visitor
 * cookies, so no banner appears. The footer's "Cookie Preferences" dialog is
 * still available and shows every category as "not in use".
 */

export type ConsentCategory = "analytics" | "marketing" | "functional";
export type ConsentState = { v: 2; analytics: boolean; marketing: boolean; functional: boolean; at: string; /** categories in use when the choice was made */ seen?: ConsentCategory[] };

export const CONSENT_KEY = "trd-consent-v2";
/** Fired to open the preferences dialog (footer link, Cookie Policy button). */
export const CONSENT_OPEN_EVENT = "trd:cookie-preferences";
/** Fired after a visitor saves a choice. detail: ConsentState */
export const CONSENT_CHANGE_EVENT = "trd:consent-changed";

export interface Integration {
  id: string;
  name: string;
  provider: string;
  category: ConsentCategory;
  purpose: string;
  cookies: Array<{ name: string; duration: string }>;
  /** Extra CSP sources needed once allowed. */
  csp: { script?: string[]; connect?: string[]; img?: string[]; frame?: string[] };
}

const env = (k: string) => (process.env[k] ?? "").trim();
const GA = env("NEXT_PUBLIC_GA_MEASUREMENT_ID");
const META = env("NEXT_PUBLIC_META_PIXEL_ID");
const LINKEDIN = env("NEXT_PUBLIC_LINKEDIN_PARTNER_ID");
const EMBEDS = env("NEXT_PUBLIC_ENABLE_THIRD_PARTY_EMBEDS") === "true";

export const GA_ID = /^G-[A-Z0-9]{4,}$/.test(GA) ? GA : "";
export const META_PIXEL_ID = /^\d{6,20}$/.test(META) ? META : "";
export const LINKEDIN_PARTNER_ID = /^\d{3,12}$/.test(LINKEDIN) ? LINKEDIN : "";

/** Every integration the site can run, filtered to the ones configured. */
export const integrations: Integration[] = [
  GA_ID && {
    id: "ga4",
    name: "Google Analytics 4",
    provider: "Google",
    category: "analytics" as const,
    purpose: "Measures visits and how pages are used. Advertising features are off.",
    cookies: [
      { name: "_ga", duration: "2 years" },
      { name: "_ga_*", duration: "2 years" },
    ],
    csp: {
      script: ["https://www.googletagmanager.com"],
      connect: ["https://*.google-analytics.com", "https://*.analytics.google.com", "https://www.googletagmanager.com"],
      img: ["https://*.google-analytics.com", "https://www.googletagmanager.com"],
    },
  },
  META_PIXEL_ID && {
    id: "meta-pixel",
    name: "Meta Pixel",
    provider: "Meta",
    category: "marketing" as const,
    purpose: "Measures the results of our adverts on Facebook and Instagram.",
    cookies: [
      { name: "_fbp", duration: "3 months" },
      { name: "fr", duration: "3 months" },
    ],
    csp: { script: ["https://connect.facebook.net"], connect: ["https://www.facebook.com", "https://connect.facebook.net"], img: ["https://www.facebook.com"] },
  },
  LINKEDIN_PARTNER_ID && {
    id: "linkedin-insight",
    name: "LinkedIn Insight Tag",
    provider: "LinkedIn",
    category: "marketing" as const,
    purpose: "Measures the results of our LinkedIn adverts.",
    cookies: [
      { name: "li_sugr", duration: "3 months" },
      { name: "bcookie", duration: "1 year" },
    ],
    csp: { script: ["https://snap.licdn.com"], connect: ["https://px.ads.linkedin.com"], img: ["https://px.ads.linkedin.com"] },
  },
  EMBEDS && {
    id: "embeds",
    name: "Embedded videos and maps",
    provider: "YouTube / Google Maps",
    category: "functional" as const,
    purpose: "Plays embedded videos and maps. Until allowed, a placeholder is shown instead.",
    cookies: [{ name: "YSC, VISITOR_INFO1_LIVE, NID", duration: "Session to 6 months" }],
    csp: { frame: ["https://www.youtube-nocookie.com", "https://www.google.com"] },
  },
].filter(Boolean) as Integration[];

export const CATEGORY_INFO: Record<"necessary" | ConsentCategory, { label: string; description: string }> = {
  necessary: {
    label: "Necessary",
    description: "Needed for the site to work, such as the staff sign-in cookie and remembering your cookie choices. Always on.",
  },
  analytics: { label: "Analytics", description: "Help us understand how the site is used so we can improve it." },
  marketing: { label: "Marketing", description: "Measure the results of our advertising on other platforms." },
  functional: { label: "Functional", description: "Enable extra features such as embedded videos and maps." },
};

/** Categories with at least one configured integration: only these can be switched on. */
export const activeCategories = [...new Set(integrations.map((i) => i.category))];
export const consentRequired = activeCategories.length > 0;
/** Kept for pages that only care about analytics. */
export const analyticsEnabled = activeCategories.includes("analytics");

/** CSP sources for configured integrations (used by next.config.ts). */
export function consentCspSources() {
  const pick = (k: keyof Integration["csp"]) => [...new Set(integrations.flatMap((i) => i.csp[k] ?? []))];
  return { script: pick("script"), connect: pick("connect"), img: pick("img"), frame: pick("frame") };
}
