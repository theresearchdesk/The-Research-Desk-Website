import Link from "next/link";

// Shown inside the site's header and footer when a page calls notFound()
// (an unknown service, case study, website or post). The layout already
// provides <main>, so this renders a section, not a second main landmark.
export const metadata = {
  title: "Page not found",
  description: "The page you requested doesn't exist or has moved. Find services, case studies and contact details here.",
};

export default function SiteNotFound() {
  return (
    <section aria-labelledby="nf-title" className="hero-glow">
      <div className="wrap flex min-h-[60vh] flex-col justify-center py-20">
        <p className="label text-gold">Error 404</p>
        <h1 id="nf-title" className="mt-6 max-w-[16ch] text-h1 text-mist">
          This page isn&apos;t part of the system.
        </h1>
        <p className="mt-6 max-w-[52ch] text-lede text-mist-2">It may have moved during our redesign. These will get you back on track:</p>
        <ul className="mt-10 flex flex-wrap gap-3">
          {[
            ["/", "Home"],
            ["/services", "Services"],
            ["/case-studies", "Case studies"],
            ["/blog", "Insights"],
            ["/contact", "Contact"],
          ].map(([href, label]) => (
            <li key={href}>
              <Link href={href!} className="btn btn-line-light">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
