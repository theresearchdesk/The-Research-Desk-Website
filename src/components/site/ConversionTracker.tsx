"use client";
import { useEffect } from "react";
import { track } from "@/lib/track";

/** One delegated listener for every WhatsApp, email and phone link on the site. */
export function ConversionTracker() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.getAttribute("href") ?? "";
      const label = (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 80);
      if (/wa\.me\/|api\.whatsapp\.com/.test(href)) track("whatsapp_click", { link_text: label });
      else if (href.startsWith("mailto:")) track("email_click", { link_text: label });
      else if (href.startsWith("tel:")) track("phone_click", { link_text: label });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return null;
}
