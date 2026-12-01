import Link from "next/link";
import { CTA } from "@/lib/cta";
import { whatsappLink } from "@/lib/site";
import { Arrow } from "./primitives";

/**
 * End-of-page call to action. WhatsApp is the primary step (pre-filled with a
 * page-specific message); a written brief is the alternative for people who
 * prefer email. The reassurance line removes the usual reasons to hesitate.
 */
export function CtaBand({
  title = "Tell us what's slowing you down.",
  body = "Send a short description of the process or system. You'll hear from the person who would build it, and we aim to reply within one working day.",
  whatsapp,
  waLabel = "Discuss it on WhatsApp",
  waMessage,
  briefHref = "/contact",
}: {
  title?: string;
  body?: string;
  whatsapp: string;
  waLabel?: string;
  waMessage?: string;
  briefHref?: string;
}) {
  return (
    <section aria-labelledby="cta-title" className="py-20 sm:py-28">
      <div className="wrap">
        <div
          data-spotlight
          className="card reveal relative grid gap-10 px-6 py-14 sm:px-12 sm:py-16 lg:grid-cols-12 lg:items-end"
          style={{
            backgroundImage:
              "radial-gradient(48rem 22rem at 0% 0%, rgb(91 157 255 / 0.12), transparent 60%), radial-gradient(30rem 18rem at 100% 100%, rgb(220 181 127 / 0.07), transparent 60%)",
          }}
        >
          <div className="lg:col-span-8">
            <p className="label flex items-center gap-2.5 text-gold">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              Next step
            </p>
            <h2 id="cta-title" className="mt-5 max-w-[20ch] text-h2">
              {title}
            </h2>
            <p className="mt-6 max-w-[58ch] text-lede text-ink-2">{body}</p>
            <p className="mt-5 text-[0.88rem] text-ink-3">Free first conversation · No obligation · NDA on request</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:col-span-4 lg:flex-col lg:items-stretch">
            <a href={whatsappLink(whatsapp, waMessage ?? CTA.general.message())} target="_blank" rel="noopener noreferrer" className="btn btn-gold">
              {waLabel} <Arrow />
              <span className="sr-only"> (opens WhatsApp in a new tab)</span>
            </a>
            <Link href={briefHref} className="btn btn-line-light">
              Send a written brief
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
