import { services, type Service } from "@/lib/services";

/**
 * Keywords that tie free-text content (blog posts, website entries) to service
 * pages, so every article links into the service it relates to. Order matters:
 * earlier services win ties.
 */
const KEYWORDS: Record<string, string[]> = {
  "google-sheets-automation": ["google sheets", "spreadsheet", "sheet"],
  "google-apps-script-development": ["apps script", "google workspace"],
  "business-process-automation": ["workflow", "automation", "automate", "whatsapp", "zapier", "make"],
  "client-portal-development": ["client portal", "portal"],
  "admin-panel-development": ["admin panel", "admin"],
  "dashboard-development": ["dashboard", "report", "looker"],
  "custom-saas-development": ["saas", "subscription"],
  "internal-business-systems": ["internal system", "crm", "operations"],
  "website-development": ["website", "redesign", "seo", "rankings", "migration"],
  "ecommerce-development": ["e-commerce", "ecommerce", "store", "shop"],
  "web-application-development": ["web app", "web application"],
  "ai-automation": [" ai ", "ai automation", "openai", "gpt", "llm"],
  "api-integration": ["api", "integration", "webhook"],
};

export function relatedServices(text: string, limit = 3): Service[] {
  const hay = ` ${text.toLowerCase()} `;
  const scored = services
    .map((s, i) => ({ s, i, score: (KEYWORDS[s.slug] ?? []).reduce((n, k) => n + (hay.includes(k) ? 1 : 0), 0) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.i - b.i);
  return scored.slice(0, limit).map((x) => x.s);
}
