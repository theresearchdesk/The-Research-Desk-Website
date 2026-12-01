import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { NavProgress } from "@/components/NavProgress";
import { SITE_URL, siteDefaults } from "@/lib/site";
import { display, mono, sans } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${siteDefaults.name} — Automation, Software & Web Systems`,
    template: "%s | TRD",
  },
  description: siteDefaults.description,
  applicationName: siteDefaults.name,
  authors: [{ name: siteDefaults.name, url: SITE_URL }],
  creator: siteDefaults.name,
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#0a0f14",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        <Suspense fallback={null}>
          <NavProgress />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
