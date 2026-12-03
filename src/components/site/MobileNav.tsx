"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CTA } from "@/lib/cta";
import { whatsappLink } from "@/lib/site";
import { navLinks, navMenus } from "./nav";

/** Mobile menu: two collapsible groups, a few direct links, and the two ways to get in touch. */
export function MobileNav({ whatsapp }: { whatsapp: string }) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [top, setTop] = useState(72);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  // Close on navigation.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  const panelRef = useRef<HTMLDivElement>(null);

  // The logo closes the menu when it scrolls the homepage back to the top.
  useEffect(() => {
    const close = () => setOpen(false);
    window.addEventListener("trd:close-menu", close);
    return () => window.removeEventListener("trd:close-menu", close);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (!open) return;
    // While the menu is open, everything behind it is inert (not focusable or
    // readable), except the header that holds this toggle.
    const header = buttonRef.current?.closest("header");
    const behind = [...document.body.children].filter(
      (el): el is HTMLElement => el instanceof HTMLElement && el !== panelRef.current?.parentElement && !el.contains(header ?? null) && el !== panelRef.current,
    );
    const siblings = header?.parentElement ? [...header.parentElement.children].filter((el): el is HTMLElement => el instanceof HTMLElement && el !== header) : [];
    const targets = [...new Set([...behind, ...siblings])].filter((el) => !el.contains(panelRef.current));
    targets.forEach((el) => el.setAttribute("inert", ""));
    panelRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      targets.forEach((el) => el.removeAttribute("inert"));
    };
  }, [open]);

  const row = "flex w-full items-center py-4 text-left font-display text-[1.35rem] font-semibold tracking-[-0.02em] text-mist";

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        ref={buttonRef}
        onClick={() => {
          // The panel is portalled to <body> (the header's backdrop-filter would
          // otherwise trap a fixed child), so position it under the header.
          const header = buttonRef.current?.closest("header");
          if (header) setTop(Math.max(0, header.getBoundingClientRect().bottom));
          setOpen((v) => !v);
        }}
        className="flex h-11 w-11 items-center justify-center text-mist"
      >
        <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden="true">
          {open ? <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="1.5" /> : <path d="M3 7h18M3 12h18M3 17h12" stroke="currentColor" strokeWidth="1.5" />}
        </svg>
      </button>
      {open &&
        createPortal(
          <div id="mobile-menu" ref={panelRef} style={{ top }} className="fixed inset-x-0 bottom-0 z-40 flex flex-col overflow-y-auto overscroll-contain border-t border-white/[0.06] bg-navy-900 lg:hidden">
            <nav aria-label="Mobile" className="wrap flex-1 py-4">
              <ul className="divide-y divide-white/[0.06]">
                {navMenus.map((m) => {
                  const isOpen = expanded === m.key;
                  const panelId = `mobile-${m.key}`;
                  return (
                    <li key={m.key}>
                      <button type="button" aria-expanded={isOpen} aria-controls={panelId} onClick={() => setExpanded(isOpen ? null : m.key)} className={row}>
                        {m.label}
                        <svg viewBox="0 0 12 12" className={`ml-auto h-4 w-4 text-ink-3 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} fill="none" aria-hidden="true">
                          <path d="M2.5 4.5 6 8l3.5-3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                      <ul id={panelId} hidden={!isOpen} className="pb-4">
                        {m.items.map((item) => (
                          <li key={item.href}>
                            <Link
                              href={item.href}
                              aria-current={pathname === item.href ? "page" : undefined}
                              className={`block py-2.5 ${item.secondary ? "mt-2 border-t border-white/[0.06] pt-4 text-[0.95rem] text-ink-3" : "text-[1.02rem] text-ink-2"} hover:text-ink`}
                            >
                              {item.name}
                            </Link>
                          </li>
                        ))}
                        {m.more && (
                          <li>
                            <Link href={m.more.href} className="mt-1 inline-block py-2 text-[0.95rem] text-gold">
                              {m.more.label} <span aria-hidden="true">→</span>
                            </Link>
                          </li>
                        )}
                      </ul>
                    </li>
                  );
                })}
                {[...navLinks, { href: "/portals", label: "Portals" }].map((item) => (
                  <li key={item.href}>
                    {/* /portals leaves this site for TRD Office (proxied), so it needs a full navigation. */}
                    {item.href === "/portals" ? (
                      <a href={item.href} className={row}>{item.label}</a>
                    ) : (
                    <Link href={item.href} aria-current={pathname === item.href ? "page" : undefined} className={row}>
                      {item.label === "Partner" ? "Partner with us" : item.label}
                    </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
            <div className="wrap sticky bottom-0 grid gap-3 border-t border-white/[0.06] bg-navy-900 py-5">
              <a href={whatsappLink(whatsapp, CTA.general.message())} target="_blank" rel="noopener noreferrer" className="btn btn-gold w-full">
                Chat on WhatsApp
                <span className="sr-only"> (opens WhatsApp in a new tab)</span>
              </a>
              <Link href="/contact" className="btn btn-line-light w-full">
                Contact
              </Link>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
