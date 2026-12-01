"use client";
import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  CATEGORY_INFO,
  CONSENT_CHANGE_EVENT,
  CONSENT_KEY,
  CONSENT_OPEN_EVENT,
  type ConsentCategory,
  type ConsentState,
  type Integration,
} from "@/lib/consent";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: ((...args: unknown[]) => void) & { callMethod?: unknown; queue?: unknown[]; loaded?: boolean; version?: string; push?: unknown };
    _fbq?: unknown;
    _linkedin_partner_id?: string;
    _linkedin_data_partner_ids?: string[];
  }
}

const CATEGORIES: ConsentCategory[] = ["analytics", "marketing", "functional"];
const NONE: Omit<ConsentState, "at"> = { v: 2, analytics: false, marketing: false, functional: false };

function readConsent(): ConsentState | null {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    const parsed = raw ? (JSON.parse(raw) as ConsentState) : null;
    return parsed?.v === 2 ? parsed : null;
  } catch {
    return null;
  }
}

function addScript(id: string, src: string) {
  if (document.getElementById(id)) return;
  const s = document.createElement("script");
  s.id = id;
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

/** Loaders run only after the visitor allows the integration's category. */
const LOADERS: Record<string, (ids: ConsentIds) => void> = {
  ga4: ({ ga }) => {
    if (!ga || window.gtag) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer!.push(args);
    };
    window.gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "granted" });
    window.gtag("js", new Date());
    window.gtag("config", ga, { anonymize_ip: true, allow_google_signals: false });
    addScript("ga-src", `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga)}`);
  },
  "meta-pixel": ({ meta }) => {
    if (!meta || window.fbq) return;
    const fbq = function (...args: unknown[]) {
      (fbq as unknown as { callMethod?: (...a: unknown[]) => void; queue: unknown[] }).callMethod
        ? (fbq as unknown as { callMethod: (...a: unknown[]) => void }).callMethod(...args)
        : (fbq as unknown as { queue: unknown[] }).queue.push(args);
    } as NonNullable<Window["fbq"]>;
    Object.assign(fbq, { queue: [], loaded: true, version: "2.0", push: fbq });
    window.fbq = fbq;
    window._fbq = fbq;
    fbq("init", meta);
    fbq("track", "PageView");
    addScript("meta-pixel-src", "https://connect.facebook.net/en_US/fbevents.js");
  },
  "linkedin-insight": ({ linkedin }) => {
    if (!linkedin || window._linkedin_partner_id) return;
    window._linkedin_partner_id = linkedin;
    window._linkedin_data_partner_ids = [...(window._linkedin_data_partner_ids ?? []), linkedin];
    addScript("linkedin-insight-src", "https://snap.licdn.com/li/insight.min.js");
  },
  // Embeds render through <ConsentGate category="functional">; nothing to load globally.
  embeds: () => {},
};

function clearCookies(prefixes: string[]) {
  const host = location.hostname.replace(/^www\./, "");
  for (const c of document.cookie.split(";")) {
    const name = c.split("=")[0]?.trim();
    if (!name || !prefixes.some((p) => (p.endsWith("*") ? name.startsWith(p.slice(0, -1)) : name === p))) continue;
    for (const domain of ["", `; domain=.${host}`, `; domain=${location.hostname}`]) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
    }
  }
}

export interface ConsentIds {
  ga: string;
  meta: string;
  linkedin: string;
}

const ConsentCtx = createContext<{ consent: ConsentState | null; open: () => void }>({ consent: null, open: () => {} });
export const useConsent = () => useContext(ConsentCtx);

/**
 * Consent manager: banner (only when non-essential integrations are configured),
 * preferences dialog (always available from the footer), stored choices, and
 * script loading gated by category. Accept all / Reject all have equal weight.
 */
export function ConsentManager({ integrations, ids, children }: { integrations: Integration[]; ids: ConsentIds; children?: React.ReactNode }) {
  const active = CATEGORIES.filter((c) => integrations.some((i) => i.category === c));
  const [consent, setConsent] = useState<ConsentState | null>(null);
  const [banner, setBanner] = useState(false);
  const [dialog, setDialog] = useState(false);

  const apply = useCallback(
    (state: Pick<ConsentState, ConsentCategory>) => {
      for (const i of integrations) if (state[i.category]) LOADERS[i.id]?.(ids);
    },
    [integrations, ids],
  );

  useEffect(() => {
    const saved = readConsent();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-only storage read after hydration
    setConsent(saved);
    // Ask again if a new kind of technology was added since the visitor's last choice.
    const undecided = !saved || active.some((c) => !(saved.seen ?? []).includes(c));
    if (active.length && undecided) setBanner(true);
    if (saved) apply(saved);
    const open = () => setDialog(true);
    window.addEventListener(CONSENT_OPEN_EVENT, open);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, open);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = (choice: Pick<ConsentState, ConsentCategory>) => {
    const next: ConsentState = { ...NONE, ...choice, at: new Date().toISOString(), seen: active };
    // Only categories actually in use can be on.
    for (const c of CATEGORIES) if (!active.includes(c)) next[c] = false;
    const revoked = consent ? CATEGORIES.some((c) => consent[c] && !next[c]) : false;
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify(next));
    } catch {
      /* storage blocked: the choice applies to this page view only */
    }
    setConsent(next);
    setBanner(false);
    setDialog(false);
    window.dispatchEvent(new CustomEvent(CONSENT_CHANGE_EVENT, { detail: next }));
    if (revoked) {
      // Scripts can't be unloaded: remove their cookies and reload without them.
      clearCookies(integrations.filter((i) => !next[i.category]).flatMap((i) => i.cookies.map((c) => c.name.split(",")[0]!.trim())));
      window.gtag?.("consent", "update", { analytics_storage: next.analytics ? "granted" : "denied" });
      location.reload();
      return;
    }
    apply(next);
  };

  const all = (on: boolean) => save({ analytics: on, marketing: on, functional: on });

  return (
    <ConsentCtx.Provider value={{ consent, open: () => setDialog(true) }}>
      {children}
      {banner && !dialog && (
        <section
          role="region"
          aria-label="Cookie choices"
          className="fixed inset-x-3 bottom-3 z-40 mx-auto max-w-2xl rounded-lg border border-white/15 bg-navy-850 p-5 shadow-[0_24px_60px_-12px_rgb(0_0_0/0.8)] sm:bottom-5 sm:p-6"
        >
          <p className="text-[0.95rem] leading-relaxed text-ink-2">
            We use optional cookies for {active.map((c) => CATEGORY_INFO[c].label.toLowerCase()).join(" and ")}. They stay off unless you allow them.
            See our{" "}
            <Link href="/cookies" className="underline underline-offset-2 hover:text-ink">
              Cookie Policy
            </Link>
            .
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={() => all(true)} className="btn btn-gold py-2.5 text-[0.9rem]">
              Accept all
            </button>
            <button type="button" onClick={() => all(false)} className="btn btn-gold py-2.5 text-[0.9rem]">
              Reject all
            </button>
            <button type="button" onClick={() => setDialog(true)} className="btn btn-line-light py-2.5 text-[0.9rem]">
              Customise
            </button>
          </div>
        </section>
      )}
      {dialog && (
        <PreferencesDialog
          active={active}
          integrations={integrations}
          initial={consent}
          onClose={() => setDialog(false)}
          onSave={save}
          onAll={all}
        />
      )}
    </ConsentCtx.Provider>
  );
}

function PreferencesDialog({
  active,
  integrations,
  initial,
  onClose,
  onSave,
  onAll,
}: {
  active: ConsentCategory[];
  integrations: Integration[];
  initial: ConsentState | null;
  onClose: () => void;
  onSave: (c: Pick<ConsentState, ConsentCategory>) => void;
  onAll: (on: boolean) => void;
}) {
  const [draft, setDraft] = useState<Pick<ConsentState, ConsentCategory>>({
    analytics: initial?.analytics ?? false,
    marketing: initial?.marketing ?? false,
    functional: initial?.functional ?? false,
  });
  const ref = useRef<HTMLDivElement>(null);

  // Modal behaviour: focus in, Tab trapped, Escape closes, focus returns.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>("h2")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !ref.current) return;
      const els = [...ref.current.querySelectorAll<HTMLElement>("button:not([disabled]), input:not([disabled]), a[href]")];
      const first = els[0];
      const last = els[els.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      opener?.focus?.();
    };
  }, [onClose]);

  const rows: Array<"necessary" | ConsentCategory> = ["necessary", ...CATEGORIES];

  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/70 p-3 sm:items-center" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cookie-prefs-title"
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-lg border border-white/15 bg-navy-850 p-6 shadow-2xl"
      >
        <h2 id="cookie-prefs-title" tabIndex={-1} className="font-display text-[1.4rem] tracking-[-0.02em] text-ink outline-none">
          Cookie preferences
        </h2>
        <p className="mt-2 text-[0.92rem] leading-relaxed text-ink-3">
          {active.length
            ? "Choose which optional cookies we may use. You can change this at any time from the footer."
            : "This site currently uses no optional cookies. Only necessary storage is used, so there's nothing to switch on."}{" "}
          <Link href="/cookies" className="underline underline-offset-2 hover:text-ink">
            Cookie Policy
          </Link>
        </p>
        <ul className="mt-5 divide-y divide-white/10 border-y border-white/10">
          {rows.map((c) => {
            const info = CATEGORY_INFO[c];
            const inUse = c === "necessary" || active.includes(c);
            const tools = c === "necessary" ? [] : integrations.filter((i) => i.category === c);
            const id = `consent-${c}`;
            return (
              <li key={c} className="flex items-start gap-4 py-4">
                <div className="min-w-0 flex-1">
                  <label htmlFor={id} className="text-[1rem] font-medium text-ink">
                    {info.label}
                  </label>
                  <p id={`${id}-desc`} className="mt-1 text-[0.88rem] leading-relaxed text-ink-3">
                    {info.description}
                    {c !== "necessary" && (tools.length ? ` Used for: ${tools.map((t) => t.name).join(", ")}.` : " Not used on this site.")}
                  </p>
                </div>
                <input
                  id={id}
                  type="checkbox"
                  role="switch"
                  aria-describedby={`${id}-desc`}
                  className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-accent)] disabled:opacity-60"
                  checked={c === "necessary" ? true : inUse && draft[c]}
                  disabled={c === "necessary" || !inUse}
                  onChange={(e) => c !== "necessary" && setDraft((d) => ({ ...d, [c]: e.target.checked }))}
                />
              </li>
            );
          })}
        </ul>
        <div className="mt-5 flex flex-wrap gap-3">
          {active.length > 0 ? (
            <>
              <button type="button" onClick={() => onAll(true)} className="btn btn-gold py-2.5 text-[0.9rem]">
                Accept all
              </button>
              <button type="button" onClick={() => onAll(false)} className="btn btn-gold py-2.5 text-[0.9rem]">
                Reject all
              </button>
              <button type="button" onClick={() => onSave(draft)} className="btn btn-line-light py-2.5 text-[0.9rem]">
                Save my choices
              </button>
            </>
          ) : (
            <button type="button" onClick={onClose} className="btn btn-gold py-2.5 text-[0.9rem]">
              Close
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/** Footer / policy control that opens the preferences dialog. */
export function CookiePreferencesButton({ className, label = "Cookie Preferences" }: { className?: string; label?: string }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))} className={className}>
      {label}
    </button>
  );
}

/**
 * Wrap any future third-party embed (video, map, chat widget). It renders only
 * after the visitor allows the category; until then a placeholder explains why.
 */
export function ConsentGate({ category, label, children }: { category: ConsentCategory; label: string; children: React.ReactNode }) {
  const { consent, open } = useConsent();
  if (consent?.[category]) return <>{children}</>;
  return (
    <div className="card flex flex-col items-start gap-3 p-6">
      <p className="text-[0.95rem] text-ink-2">
        {label} is hidden until you allow {CATEGORY_INFO[category].label.toLowerCase()} cookies.
      </p>
      <button type="button" onClick={open} className="btn btn-line-light py-2 text-[0.9rem]">
        Cookie Preferences
      </button>
    </div>
  );
}
