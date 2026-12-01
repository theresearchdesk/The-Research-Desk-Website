"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Cookieless first-party page-view counter (path only; no identifiers). */
export function PageViewBeacon() {
  const pathname = usePathname();
  useEffect(() => {
    if (!pathname || navigator.webdriver) return;
    const body = JSON.stringify({ path: pathname });
    // Same-origin keepalive fetch: survives navigation and sends the JSON content type the endpoint requires.
    fetch("/api/pv", { method: "POST", body, keepalive: true, headers: { "content-type": "application/json" } }).catch(() => {});
  }, [pathname]);
  return null;
}
