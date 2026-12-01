import { FaqList, PageHero } from "@/components/site/blocks";
import { Arrow, ArrowLink, JsonLd } from "@/components/site/primitives";
import { getFaqsOrDefault, getSettings } from "@/lib/cms/queries";
import { breadcrumbLd, buildMetadata, faqLd } from "@/lib/seo";
import { whatsappLink } from "@/lib/site";
import { pad2 } from "@/lib/utils";

export const revalidate = 3600;

export function generateMetadata() {
  return buildMetadata({
    path: "/portals",
    title: "Portals — Client & Team Access",
    description: "Sign in to The Research Desk client portal or team portal to track projects, deliverables, deadlines and payments.",
    noindex: true, // a sign-in hub with no search value
  });
}

export default async function PortalsPage() {
  const [settings, faqs] = await Promise.all([getSettings(), getFaqsOrDefault("portals")]);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Portals", path: "/portals" },
  ];
  return (
    <>
      <JsonLd data={[breadcrumbLd(crumbs), faqLd(faqs)]} />
      <PageHero
        crumbs={crumbs}
        label="Secure access"
        title="Portals"
        lede="Clients and team members sign in here. Each portal shows only the projects, files and figures that belong to you."
      />
      <section className="section">
        <div className="wrap">
          <ul className="grid gap-4 md:grid-cols-2">
            {settings.portals.map((p, i) => (
              <li key={p.name} data-spotlight className="card card-hover reveal flex flex-col p-8 sm:p-10">
                <p className="label text-gold-ink">
                  {pad2(i + 1)} · For {p.audience}
                </p>
                <h2 className="mt-4 text-h2 text-ink">{p.name}</h2>
                <p className="mt-4 flex-1 text-[1rem] leading-relaxed text-ink-2">{p.description}</p>
                <a href={p.url} className="btn btn-navy mt-8 self-start" rel="noopener">
                  Open {p.name} <Arrow />
                </a>
              </li>
            ))}
          </ul>
          <div data-spotlight className="card reveal mt-6 grid gap-8 p-8 sm:p-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <p className="label flex items-center gap-2.5 text-gold">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                New here?
              </p>
              <h2 className="mt-4 text-h3">Want to sign up for a portal?</h2>
              <p className="mt-3 max-w-[56ch] text-[1rem] leading-relaxed text-ink-2">
                Accounts are created by our team so every client and team member sees only their own work. Send us your full name and the email address
                you want to sign in with, and tell us which portal you need. We&apos;ll set up your access and reply with a sign-in link.
              </p>
            </div>
            <div className="flex flex-col gap-3 lg:col-span-5">
              <a
                href={`mailto:${settings.contact.email}?subject=${encodeURIComponent("Portal access request")}&body=${encodeURIComponent(
                  "Hi TRD team,\n\nPlease create a portal account for me.\n\nFull name:\nEmail to sign in with:\nPortal (Client / Team):\nProject or reference (if any):\n\nThank you",
                )}`}
                className="btn btn-gold"
              >
                Email {settings.contact.email}
              </a>
              <a
                href={whatsappLink(
                  settings.contact.whatsapp,
                  "Hi TRD team, I'd like to sign up for a portal account.\n\nFull name:\nEmail to sign in with:\nPortal (Client / Team):",
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-line-light"
              >
                WhatsApp us now
              </a>
            </div>
          </div>
          <p className="mt-8 text-[0.95rem] text-ink-3">
            Trouble signing in?{" "}
            <a href={whatsappLink(settings.contact.whatsapp, "Hi TRD team, I need help accessing my portal.")} target="_blank" rel="noopener noreferrer" className="text-ink underline decoration-accent underline-offset-4">
              Message us on WhatsApp
            </a>{" "}
            or email{" "}
            <a href={`mailto:${settings.contact.email}`} className="text-ink underline decoration-accent underline-offset-4">
              {settings.contact.email}
            </a>
            .
          </p>
        </div>
      </section>
      <section className="bg-paper-2">
        <div className="wrap grid gap-6 py-14 lg:grid-cols-12 lg:items-center">
          <p className="label text-ink-3 lg:col-span-3">Built in-house</p>
          <p className="font-display text-[1.5rem] leading-snug text-ink lg:col-span-6">
            These portals run TRD&apos;s own operations. We build the same kind of system for other businesses.
          </p>
          <div className="lg:col-span-3 lg:text-right">
            <ArrowLink href="/services/client-portal-development" className="text-ink">
              Client portal development
            </ArrowLink>
          </div>
        </div>
      </section>
      {faqs.length > 0 && (
        <section aria-labelledby="faq" className="section">
          <div className="wrap grid gap-10 lg:grid-cols-12">
            <h2 id="faq" className="text-h2 lg:col-span-4">
              Portal questions
            </h2>
            <div className="lg:col-span-8">
              <FaqList faqs={faqs} />
            </div>
          </div>
        </section>
      )}
    </>
  );
}
