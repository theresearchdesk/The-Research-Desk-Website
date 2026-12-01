"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/lib/utils";

export function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cx(
        "relative py-2 text-[0.9rem] transition-colors",
        active ? "text-ink" : "text-ink-3 hover:text-ink",
        "after:absolute after:inset-x-0 after:-bottom-[1px] after:h-px after:origin-left after:bg-accent after:transition-transform after:duration-300",
        active ? "after:scale-x-100" : "after:scale-x-0 hover:after:scale-x-100",
      )}
    >
      {children}
    </Link>
  );
}
