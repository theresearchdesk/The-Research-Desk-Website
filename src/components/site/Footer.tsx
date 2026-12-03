import Link from "next/link";
import { CTA } from "@/lib/cta";
import { consentRequired } from "@/lib/consent";
import { whatsappLink, type SiteSettings } from "@/lib/site";
import { CookiePreferencesButton } from "./ConsentManager";
import { Logo } from "./Logo";

const cols = [
  {
    title: "Services",
    links: [
      { href: "/automation", label: "Automation" },
      { href: "/services#software", label: "Software development" },
      { href: "/web-development", label: "Web development" },
      { href: "/services#ai", label: "AI & integrations" },
      { href: "/academic", label: "Academic support" },
    ],
  },
  {
    title: "Work",
    links: [
      { href: "/case-studies", label: "Case studies" },
      { href: "/websites", label: "Website showcase" },
      { href: "/blog", label: "Insights" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/partner", label: "Partner with us" },
      { href: "/portals", label: "Portals" },
      { href: "/contact", label: "Contact" },
    ],
  },
];

const legal = [
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/refund-policy", label: "Refunds" },
  { href: "/cookies", label: "Cookies" },
];

export function Footer({ settings }: { settings: SiteSettings }) {
  const year = new Date().getFullYear();
  return (
    <footer className="relative border-t border-white/[0.06] bg-navy-950 text-ink-2">
      <div className="wrap grid gap-14 py-16 sm:py-20 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Logo logoUrl={settings.logoUrl} />
          <p className="mt-6 max-w-sm text-[0.95rem] leading-relaxed text-mist-3">{settings.tagline}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a href={whatsappLink(settings.contact.whatsapp, CTA.general.message())} target="_blank" rel="noopener noreferrer" className="btn btn-gold py-2.5 text-[0.9rem]">
              Chat on WhatsApp
              <span className="sr-only"> (opens WhatsApp in a new tab)</span>
            </a>
            <a href={`mailto:${settings.contact.email}`} className="text-[0.95rem] text-ink transition-colors hover:text-accent">
              {settings.contact.email}
            </a>
          </div>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7">
          {cols.map((col) => (
            <div key={col.title}>
              <h2 className="label text-ink-3">{col.title}</h2>
              <ul className="mt-5 space-y-2.5 text-[0.92rem]">
                {col.links.map((l) => (
                  <li key={l.href}>
                    {/* /portals leaves this site for TRD Office (proxied), so it needs a full navigation. */}
                    {l.href === "/portals" ? (
                      <a href={l.href} className="text-ink-2 transition-colors hover:text-ink">{l.label}</a>
                    ) : (
                    <Link href={l.href} className="text-ink-2 transition-colors hover:text-ink">
                      {l.label}
                    </Link>)}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="border-t border-white/[0.06]">
        <div className="wrap flex flex-col gap-4 pb-20 pt-6 text-[0.82rem] text-ink-3 sm:flex-row sm:items-center sm:justify-between sm:pb-6 sm:pr-20">
          <p>
            © {year} {settings.legalName}
          </p>
          <nav aria-label="Legal">
            <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
              {legal.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="transition-colors hover:text-ink">
                    {l.label}
                  </Link>
                </li>
              ))}
              {/* Only needed (and only shown) once optional cookies are in use. */}
              {consentRequired && (
                <li>
                  <CookiePreferencesButton className="transition-colors hover:text-ink" />
                </li>
              )}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
