import Link from "next/link";
import { Logo } from "./Logo";
import { MobileNav } from "./MobileNav";
import { NavLink } from "./NavLink";
import { NavDropdown } from "./ServicesMenu";
import { navLinks, navMenus } from "./nav";

export function Header({
  logoUrl,
  announcement,
  whatsapp,
}: {
  whatsapp: string;
  logoUrl?: string | null;
  announcement?: { text: string; href?: string } | null;
}) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-gold focus:px-4 focus:py-2 focus:text-navy-950"
      >
        Skip to content
      </a>
      {announcement?.text && (
        <aside
          aria-label="Announcement"
          className="border-b border-gold/20 bg-gold/[0.08] text-gold"
        >
          <div className="wrap flex min-h-9 items-center justify-center py-2 text-center text-sm">
            {announcement.href ? (
              <Link
                href={announcement.href}
                className="underline decoration-gold/40 underline-offset-4 hover:decoration-gold"
              >
                {announcement.text}
              </Link>
            ) : (
              announcement.text
            )}
          </div>
        </aside>
      )}
      <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-navy-900/80 backdrop-blur-md supports-[backdrop-filter]:bg-navy-900/70">
        <div className="wrap relative flex h-[4.5rem] items-center justify-between gap-6">
          <Logo tone="light" logoUrl={logoUrl} />
          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-7">
              {navMenus.map((m) => (
                <NavDropdown key={m.key} menu={m} />
              ))}
              {navLinks.map((item) => (
                <li key={item.href}>
                  <NavLink href={item.href}>{item.label}</NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="hidden items-center gap-5 lg:flex">
            {/* TRD Office is a separate application proxied at /portals, so this leaves the site: a plain
                anchor does a full navigation instead of a client-side route change into a route that is
                not part of this app. */}
            <a
              href="/portals"
              className="text-[0.88rem] text-ink-3 transition-colors hover:text-ink"
            >
              Portals
            </a>
            <Link href="/contact" className="btn btn-gold py-2 text-[0.88rem]">
              Contact
            </Link>
          </div>
          <MobileNav whatsapp={whatsapp} />
        </div>
      </header>
    </>
  );
}
