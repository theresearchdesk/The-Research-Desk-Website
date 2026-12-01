"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cx } from "@/lib/utils";

export function AdminNav({ groups }: { groups: Array<{ group: string; items: Array<{ href: string; label: string }> }> }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => (href === "/admin-site" ? pathname === "/admin-site" : pathname === href || pathname.startsWith(`${href}/`));
  return (
    <>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="mx-5 mb-4 w-[calc(100%-2.5rem)] rounded-sm border border-navy-line px-3 py-2 text-left text-sm text-mist-2 lg:hidden">
        {open ? "Close menu" : "Menu"}
      </button>
      <nav aria-label="Admin" className={cx("px-3 pb-6", open ? "block" : "hidden lg:block")}>
        {groups.map((g) => (
          <div key={g.group} className="mt-4 first:mt-0">
            <p className="label px-2 pb-2 text-mist-3">{g.group}</p>
            <ul>
              {g.items.map((i) => (
                <li key={i.href}>
                  <Link
                    href={i.href}
                    onClick={() => setOpen(false)}
                    aria-current={isActive(i.href) ? "page" : undefined}
                    className={cx(
                      "block rounded-sm px-2 py-1.5 text-[0.92rem] transition-colors",
                      isActive(i.href) ? "bg-accent/10 text-ink shadow-[inset_2px_0_0_var(--color-accent)]" : "text-ink-3 hover:bg-white/[0.04] hover:text-ink",
                    )}
                  >
                    {i.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </>
  );
}
