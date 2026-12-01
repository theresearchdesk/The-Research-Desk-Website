import Link from "next/link";
import { Logo } from "@/components/site/Logo";

// Next adds noindex to 404 responses automatically.
export const metadata = { title: "Page not found", description: "The page you requested doesn't exist or has moved. Find services, case studies and contact details here." };

export default function NotFound() {
  return (
    <main className="hero-glow flex min-h-screen flex-col">
      <div className="wrap flex h-[4.5rem] items-center">
        <Logo tone="light" />
      </div>
      <div className="wrap flex flex-1 flex-col justify-center py-20">
        <p className="label text-gold">Error 404</p>
        <h1 className="mt-6 max-w-[16ch] text-h1 text-mist">This page isn&apos;t part of the system.</h1>
        <p className="mt-6 max-w-[52ch] text-lede text-mist-2">It may have moved during our redesign. These will get you back on track:</p>
        <ul className="mt-10 flex flex-wrap gap-3">
          {[
            ["/", "Home"],
            ["/services", "Services"],
            ["/case-studies", "Case studies"],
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
    </main>
  );
}
