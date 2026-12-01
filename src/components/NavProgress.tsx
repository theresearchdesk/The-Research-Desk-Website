"use client";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * Thin top progress bar shown while moving between pages, so every click gets
 * immediate feedback even when the next page is still loading on the server.
 * Starts on clicks on internal links; finishes when the URL changes.
 */
export function NavProgress() {
  const pathname = usePathname();
  const search = useSearchParams();
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // URL changed: the new page is on screen.
  const key = `${pathname}?${search.toString()}`;
  const [lastKey, setLastKey] = useState(key);
  if (key !== lastKey) {
    setLastKey(key);
    if (state === "loading") setState("done");
  }

  useEffect(() => {
    if (state !== "done") return;
    const t = setTimeout(() => setState("idle"), 350);
    return () => clearTimeout(t);
  }, [state]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || !a.href || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search) return; // same page / hash link
      setState("loading");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setState("idle"), 15000); // never spin forever
    };
    // Router pushes from code (e.g. after saving a form) announce themselves with this event.
    const onStart = () => setState("loading");
    document.addEventListener("click", onClick, true);
    window.addEventListener("trd:navigate", onStart);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("trd:navigate", onStart);
    };
  }, []);

  if (state === "idle") return null;
  return (
    <div role="progressbar" aria-label="Loading page" className="pointer-events-none fixed inset-x-0 top-0 z-[200] h-[2px] overflow-hidden">
      <div className={state === "loading" ? "nav-progress-run h-full bg-accent" : "nav-progress-done h-full bg-accent"} />
    </div>
  );
}
