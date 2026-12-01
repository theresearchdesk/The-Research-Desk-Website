import localFont from "next/font/local";

// The typefaces of the original TRD site: Geist for display, Inter for text,
// Geist Mono for labels. Self-hosted (SIL OFL 1.1), subset to Latin and trimmed
// to the weights in use (see README → Fonts). No third-party font requests.
// display "optional" + metric-matched fallbacks: text paints immediately and
// never re-flows, which keeps LCP and CLS low on slow mobile connections.
export const display = localFont({
  src: [{ path: "../fonts/Geist.woff2", weight: "500 700", style: "normal" }],
  variable: "--font-geist",
  display: "optional",
  adjustFontFallback: "Arial",
  preload: true,
});

export const sans = localFont({
  src: [{ path: "../fonts/Inter.woff2", weight: "400 600", style: "normal" }],
  variable: "--font-inter",
  display: "optional",
  adjustFontFallback: "Arial",
  preload: true,
});

export const mono = localFont({
  src: [{ path: "../fonts/GeistMono.woff2", weight: "400 500", style: "normal" }],
  variable: "--font-geist-mono",
  display: "optional",
  preload: false,
});
