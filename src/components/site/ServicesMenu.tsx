"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/utils";
import type { NavMenu } from "./nav";

/** Desktop dropdown (Services, Work): opens on hover or click, closes on Escape / outside click. */
export function NavDropdown({ menu }: { menu: NavMenu }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const rootRef = useRef<HTMLLIElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const active = menu.match.some((m) => pathname === m || pathname.startsWith(`${m}/`));
  const id = `menu-${menu.key}`;

  // Close on navigation.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (rootRef.current?.contains(document.activeElement)) rootRef.current.querySelector<HTMLButtonElement>("button")?.focus();
      setOpen(false);
    };
    const onClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  const show = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const hide = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), 180);
  };

  const primary = menu.items.filter((i) => !i.secondary);
  const secondary = menu.items.filter((i) => i.secondary);

  return (
    <li
      ref={rootRef}
      className="relative"
      onMouseEnter={show}
      onMouseLeave={hide}
      onBlur={(e) => {
        if (!rootRef.current?.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className={cx(
          "relative flex items-center gap-1.5 py-2 text-[0.9rem] transition-colors",
          active || open ? "text-ink" : "text-ink-3 hover:text-ink",
          "after:absolute after:inset-x-0 after:-bottom-[1px] after:h-px after:origin-left after:bg-accent after:transition-transform after:duration-300",
          active ? "after:scale-x-100" : "after:scale-x-0",
        )}
      >
        {menu.label}
        <svg viewBox="0 0 12 12" className={cx("h-3 w-3 transition-transform duration-200", open && "rotate-180")} fill="none" aria-hidden="true">
          <path d="M2.5 4.5 6 8l3.5-3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <div id={id} hidden={!open} className="absolute left-1/2 top-full w-[22rem] -translate-x-1/2 pt-3">
        <div className="rounded-2xl border border-white/[0.08] bg-navy-850 p-2 shadow-[0_24px_60px_-12px_rgb(0_0_0/0.8)]">
          <ul>
            {primary.map((item) => (
              <MenuLink key={item.href} item={item} current={pathname === item.href} />
            ))}
          </ul>
          {secondary.length > 0 && (
            <ul className="mt-1 border-t border-white/[0.06] pt-1">
              {secondary.map((item) => (
                <MenuLink key={item.href} item={item} current={pathname === item.href} quiet />
              ))}
            </ul>
          )}
          {menu.more && (
            <div className="mt-1 border-t border-white/[0.06] px-3 pb-1.5 pt-3">
              <Link href={menu.more.href} className="text-[0.85rem] text-ink-2 transition-colors hover:text-ink">
                {menu.more.label} <span aria-hidden="true">→</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </li>
  );
}

function MenuLink({ item, current, quiet }: { item: { href: string; name: string; desc?: string }; current: boolean; quiet?: boolean }) {
  return (
    <li>
      <Link
        href={item.href}
        aria-current={current ? "page" : undefined}
        className={cx("block rounded-xl px-3 py-2.5 transition-colors", current ? "bg-white/[0.06]" : "hover:bg-white/[0.04]")}
      >
        <span className={cx("block font-medium", quiet ? "text-[0.88rem] text-ink-2" : "text-[0.95rem] text-ink")}>{item.name}</span>
        {item.desc && <span className="mt-0.5 block text-[0.8rem] leading-snug text-ink-3">{item.desc}</span>}
      </Link>
    </li>
  );
}
