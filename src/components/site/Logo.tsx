"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/lib/utils";

/**
 * TRD wordmark as used on the original site ("TRD | The Research Desk"). An uploaded logo in
 * Admin → Settings replaces this rendition.
 */
export function Logo({ logoUrl, className }: { tone?: "light" | "dark"; logoUrl?: string | null; className?: string }) {
  const pathname = usePathname();
  return (
    <Link
      href="/"
      onClick={(e) => {
        // Already on the homepage: glide back to the top instead of doing nothing.
        if (pathname !== "/") return;
        e.preventDefault();
        window.dispatchEvent(new Event("trd:close-menu"));
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
        if (window.location.hash) history.replaceState(null, "", "/");
      }}
      className={cx("group inline-flex items-center gap-3", className)}
    >
      {logoUrl ? (
        <Image src={logoUrl} alt="The Research Desk, home" width={180} height={40} className="h-8 w-auto" priority />
      ) : (
        <>
          <span className="font-display text-[1.35rem] font-bold leading-none tracking-[-0.02em] text-ink">TRD</span>
          <span className="h-4 w-px bg-white/15" aria-hidden="true" />
          <span className="whitespace-nowrap text-[0.82rem] text-ink-3 transition-colors group-hover:text-ink-2">The Research Desk</span>
          <span className="sr-only">, home</span>
        </>
      )}
    </Link>
  );
}
