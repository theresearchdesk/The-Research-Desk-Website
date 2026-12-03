import type { NextConfig } from "next";
import { consentCspSources } from "./src/lib/consent";

const supabaseUrl = (() => {
  try {
    return process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL) : null;
  } catch {
    return null;
  }
})();
const isLocalSupabase = Boolean(supabaseUrl && ["localhost", "127.0.0.1"].includes(supabaseUrl.hostname));

/**
 * 301 map from the previous site. Every URL in the old sitemap resolves to the
 * closest page in the new information architecture, so existing rankings and
 * backlinks carry over. Old service slugs that still exist keep their exact slug
 * under /services.
 */
const legacyRedirects: Array<[string, string]> = [
  ["/technical-solutions", "/services"],
  ["/google-sheets-automation", "/services/google-sheets-automation"],
  ["/google-apps-script-development", "/services/google-apps-script-development"],
  ["/dashboard-development", "/services/dashboard-development"],
  ["/business-process-automation", "/services/business-process-automation"],
  ["/custom-crm-development", "/services/internal-business-systems"],
  ["/custom-saas-development", "/services/custom-saas-development"],
  ["/website-development-services", "/services/website-development"],
  ["/ai-calling-agents", "/services/ai-automation"],
  ["/earn-with-us", "/partner"],
  ["/contact-us", "/contact"],
  ["/academic-help", "/academic"],
  ["/assignment-help", "/academic"],
  ["/academic-editing-proofreading", "/academic#editing"],
  ["/research-methodology", "/academic#methodology"],
  ["/spss-analysis", "/academic#data-analysis"],
  ["/nvivo-analysis-support", "/academic#data-analysis"],
  ["/data-analysis-consulting", "/academic#data-analysis"],
  ["/quantitative-research-support", "/academic#data-analysis"],
  ["/qualitative-research-support", "/academic#data-analysis"],
  ["/literature-review-assistance", "/academic#literature-review"],
  ["/research-consulting", "/academic#research-consulting"],
  ["/research-proposal-guidance", "/academic#research-consulting"],
];

/**
 * TRD Office (a separate Next.js app) is served under /portals on this domain, so staff, clients and team
 * members sign in on theresearchdesks.com rather than a vercel.app URL. The office app is built with
 * BASE_PATH=/portals, so its own pages and assets already live under that prefix and the rewrite below is a
 * straight pass-through. Override the origin with OFFICE_ORIGIN to point a preview of this site at a preview
 * of the office.
 */
const OFFICE_ORIGIN = (process.env.OFFICE_ORIGIN ?? "https://trd-office.vercel.app").replace(/\/$/, "");

const isDev = process.env.NODE_ENV !== "production";
// Non-essential integrations (analytics, marketing, embeds) configured by env;
// their origins are allowed only when switched on. They still load only after consent.
const extra = consentCspSources();
const add = (list: string[]) => (list.length ? ` ${list.join(" ")}` : "");
// Where the browser may load Supabase assets from: this project, or any hosted
// project when the env isn't set (e.g. a build made before .env.local existed).
const supabaseOrigin = supabaseUrl ? supabaseUrl.origin : "https://*.supabase.co";
const supabaseWs = supabaseUrl ? `${supabaseUrl.protocol === "http:" ? "ws" : "wss"}://${supabaseUrl.host}` : "wss://*.supabase.co";

/**
 * Content-Security-Policy. Pages are statically generated (ISR), so scripts can't
 * carry per-request nonces; 'unsafe-inline' covers Next's inline bootstrap
 * scripts, while every external origin stays locked down. No third-party scripts,
 * frames or fonts are used anywhere on the site.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}${add(extra.script)}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${supabaseOrigin}${add(extra.img)}`,
  "font-src 'self'",
  `connect-src 'self' ${supabaseOrigin} ${supabaseWs}${add(extra.connect)}${isDev ? " ws: http://localhost:* http://127.0.0.1:*" : ""}`,
  "media-src 'self'",
  `frame-src ${extra.frame.length ? extra.frame.join(" ") : "'none'"}`,
  "frame-ancestors 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

/**
 * Staff and client portals. Each clean URL (/admin-portal, /client-portal, /writer-portal)
 * serves a static page from public/ that embeds the Google Apps Script portal.
 * They are separate from /admin-site (the website CMS). These pages need their own
 * headers: the site-wide CSP blocks all frames, so here only Google's Apps Script
 * hosts may be framed, and nothing else is loaded from third parties.
 */
const portals = ["admin-portal", "client-portal", "writer-portal"];
const portalCsp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-src https://script.google.com https://*.googleusercontent.com",
  "frame-ancestors 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");
const portalHeaders = [
  { key: "Content-Security-Policy", value: portalCsp },
  // Google sign-in / file pickers inside the Apps Script frame may open pop-ups.
  { key: "Cross-Origin-Opener-Policy", value: "unsafe-none" },
  { key: "Permissions-Policy", value: 'camera=(self "https://script.google.com"), microphone=(self "https://script.google.com"), geolocation=(self "https://script.google.com"), interest-cohort=()' },
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
  { key: "Cache-Control", value: "public, max-age=0, must-revalidate" },
];

/**
 * The office app sets its own nosniff, Referrer-Policy, Permissions-Policy and X-Frame-Options, and those pass
 * through the rewrite — repeating them here would send each header twice. These are the ones it does not set.
 * Everything it loads (scripts, styles, API calls, uploaded files via /api/files) is same-origin once proxied,
 * so 'self' is enough; the site-wide CSP would have blocked its inline bootstrap script.
 */
const officeCsp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "media-src 'self'",
  "frame-src 'self'",
  "frame-ancestors 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");
const officeHeaders = [
  { key: "Content-Security-Policy", value: officeCsp },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  // A private operations app: never index it, and never follow links out of it.
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Dev only: let phones/tablets on the same Wi-Fi load the dev server's scripts
  // (e.g. http://192.168.x.x:3000). Without this, pages render but nothing
  // interactive (menu, forms) works on those devices. Ignored in production.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.*.*.*", "*.local"],
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 90],
    // Hosted Supabase storage is always allowed, so images work even if the dev
    // server was started before .env.local existed. A custom/self-hosted URL
    // from the env is added on top.
    // Only this project's public storage is optimised (the optimiser must not proxy
    // other Supabase projects). Without the env, any hosted project so images still work.
    remotePatterns: supabaseUrl
      ? [
          {
            protocol: supabaseUrl.protocol.replace(":", "") as "http" | "https",
            hostname: supabaseUrl.hostname,
            port: supabaseUrl.port,
            pathname: "/storage/v1/object/public/**",
          },
        ]
      : [{ protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" }],
    // Only for a local Supabase stack (supabase start); never true in production.
    dangerouslyAllowLocalIP: isLocalSupabase,
  },
  async redirects() {
    return [
      ...legacyRedirects.map(([source, destination]) => ({ source, destination, permanent: true })),
      // Old bookmarks for the Apps Script admin. Temporary, so /admin can be reused later.
      { source: "/admin", destination: "/admin-portal", permanent: false },
      { source: "/admin.html", destination: "/admin-portal", permanent: false },
    ];
  },
  async rewrites() {
    return {
      // Checked before the filesystem so the office app owns /portals and everything under it. ":path*" matches
      // the bare path too, so clicking "Portals" in the nav lands in the office, which then sends the visitor to
      // its sign-in page or straight to their workspace. This site's own /portals page is no longer served.
      beforeFiles: [
        // The bare path needs its own exact rule: an empty ":path*" interpolates to "/portals/", the office
        // (trailingSlash: false) answers 308 back to "/portals", and the proxy re-enters it — a loop that
        // surfaced as a 500 on /portals while every deeper path worked.
        { source: "/portals", destination: `${OFFICE_ORIGIN}/portals` },
        { source: "/portals/:path*", destination: `${OFFICE_ORIGIN}/portals/:path*` },
      ],
      // Unchanged: an array return is exactly afterFiles, so the legacy Apps Script portals behave as before.
      afterFiles: portals.map((p) => ({ source: `/${p}`, destination: `/${p}.html` })),
      fallback: [],
    };
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/admin-site/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      // After the site-wide rule, so the office app's own CSP replaces this site's on those paths.
      { source: "/portals", headers: officeHeaders },
      { source: "/portals/:path*", headers: officeHeaders },
      // Listed after the site-wide rule so these values replace it on the portal pages.
      ...portals.flatMap((p) => [
        { source: `/${p}`, headers: portalHeaders },
        { source: `/${p}.html`, headers: portalHeaders },
      ]),
    ];
  },
};

export default nextConfig;
