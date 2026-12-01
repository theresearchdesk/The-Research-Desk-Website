import Link from "next/link";
import { FaqList, PageHero } from "@/components/site/blocks";
import { JsonLd, SectionHead } from "@/components/site/primitives";
import { getFaqsOrDefault, getSettings } from "@/lib/cms/queries";
import { breadcrumbLd, buildMetadata, faqLd, serviceLd } from "@/lib/seo";
import { whatsappLink } from "@/lib/site";
import { pad2 } from "@/lib/utils";

export const revalidate = 3600;

export function generateMetadata() {
  return buildMetadata({
    path: "/academic",
    title: "Research Guidance, Tutoring & Academic Editing",
    description:
      "One-to-one research guidance, methodology and statistics tutoring (SPSS, NVivo, R), thesis mentoring and proofreading, within your institution's rules.",
  });
}

const areas = [
  {
    id: "research-consulting",
    title: "Research & proposal guidance",
    body: "One-to-one sessions to frame research questions, test a proposal's feasibility and plan the work. You write the proposal; we question, advise and review it.",
  },
  {
    id: "methodology",
    title: "Methodology tutoring",
    body: "Understand the options (quantitative, qualitative or mixed methods, sampling, instruments, ethics) and learn to justify the choices you make.",
  },
  {
    id: "data-analysis",
    title: "Statistics & qualitative analysis tutoring",
    body: "Learn to choose tests, run them in SPSS, R or NVivo and interpret the output, in live sessions using your own data. For organisations and funded projects we also carry out analysis as consultants.",
  },
  {
    id: "literature-review",
    title: "Literature search & review guidance",
    body: "Search strategies, screening and synthesis methods explained, with feedback on how you structure and argue your review.",
  },
  {
    id: "thesis",
    title: "Thesis & dissertation mentoring",
    body: "Chapter-planning sessions and written feedback on drafts you have written, the way a second reader would comment, through each round of revisions.",
  },
  {
    id: "editing",
    title: "Proofreading & editing",
    body: "Spelling, grammar, clarity, consistency and referencing format, marked with tracked changes and comments so you decide what to accept. We work within your institution's proofreading policy.",
  },
  {
    id: "presentations",
    title: "Presentation & viva coaching",
    body: "Feedback on the structure, slides and delivery you have prepared for vivas, defences and conferences, with practice sessions and mock questions.",
  },
];

const steps = [
  { title: "Tell us what you're working on", body: "Your subject, level, deadline and what you want to understand or improve. A few lines on WhatsApp is enough." },
  { title: "We suggest the right support", body: "Sessions, written feedback or proofreading, with a specialist in your field and a clear quote." },
  { title: "You learn and stay the author", body: "You work with your specialist and do the writing and analysis for anything you submit. We review, explain and give feedback." },
];

const WA_MESSAGE =
  "Hi TRD team, I'd like a free consultation about research guidance.\n\nSubject and level:\nWhat I'd like help understanding or improving:\nDeadline:";

export default async function AcademicPage() {
  const [faqs, settings] = await Promise.all([getFaqsOrDefault("academic"), getSettings()]);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Research & academic", path: "/academic" },
  ];
  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd(crumbs),
          serviceLd({
            name: "Research Guidance & Academic Tutoring",
            description: "Research guidance, methodology and statistics tutoring, thesis mentoring, proofreading and presentation coaching. We do not produce work for assessment.",
            path: "/academic",
            serviceType: "Tutoring and research consulting",
            offers: areas.map((a) => a.title),
          }),
          faqLd(faqs),
        ]}
      />
      <PageHero
        crumbs={crumbs}
        label="Secondary practice"
        title="Research guidance, tutoring and editing"
        lede="Where TRD began. Specialists who help students, researchers and organisations understand methods, strengthen their own work and meet their institution's standards, with the same confidentiality and process as our systems work."
      >
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <a href={whatsappLink(settings.contact.whatsapp, WA_MESSAGE)} target="_blank" rel="noopener noreferrer" className="btn btn-gold">
            Book a free consultation on WhatsApp
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <Link href="/contact?service=Research%20guidance%20%26%20tutoring" className="btn btn-line-light">
            Send your questions
          </Link>
        </div>
      </PageHero>

      <section aria-labelledby="areas" className="section">
        <div className="wrap">
          <SectionHead index="01" label="Areas" title={<span id="areas">How we help you learn and improve</span>} />
          <ol className="mt-14 grid gap-4 md:grid-cols-2 col-indent">
            {areas.map((a, i) => (
              <li key={a.id} id={a.id} data-spotlight className="card card-hover reveal scroll-mt-28 p-6">
                <span className="label text-gold-ink">{pad2(i + 1)}</span>
                <h3 className="mt-3 text-h3 text-ink">{a.title}</h3>
                <p className="mt-2 text-[0.98rem] leading-relaxed text-ink-2">{a.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="how" className="section bg-paper-2">
        <div className="wrap">
          <SectionHead index="02" label="How it works" title={<span id="how">From first message to your first session</span>} />
          <ol className="mt-12 grid gap-4 md:grid-cols-3 col-indent">
            {steps.map((st, i) => (
              <li key={st.title} className="card p-6">
                <span className="label text-gold-ink">{pad2(i + 1)}</span>
                <h3 className="mt-3 text-[1.15rem] leading-snug text-ink">{st.title}</h3>
                <p className="mt-2 text-[0.98rem] leading-relaxed text-ink-2">{st.body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 col-indent">
            <a href={whatsappLink(settings.contact.whatsapp, WA_MESSAGE)} target="_blank" rel="noopener noreferrer" className="btn btn-gold">
              Start with a free consultation
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
      </section>

      <section aria-labelledby="integrity">
        <div className="wrap grid gap-6 py-14 lg:grid-cols-12">
          <p className="label text-ink-3 lg:col-span-3">Academic integrity</p>
          <div className="lg:col-span-7">
            <h2 id="integrity" className="text-[1.5rem] leading-snug text-ink">
              You stay the author of everything you submit.
            </h2>
            <p className="mt-3 text-[1rem] leading-relaxed text-ink-2">
              Our role is tutoring, guidance, feedback and proofreading. We don&apos;t write, complete or take part in assignments, essays,
              dissertations, theses, exams or any other work that will be submitted for assessment, and we don&apos;t supply answers or
              &ldquo;model&rdquo; work for submission. If a request crosses that line we&apos;ll say so, and we may decline or stop the work.
            </p>
            <p className="mt-3 text-[1rem] leading-relaxed text-ink-2">
              Many institutions set rules for proofreading and outside help. Tell us about yours and we&apos;ll work within it; if in doubt, check
              with your supervisor.
            </p>
          </div>
        </div>
      </section>

      {faqs.length > 0 && (
        <section aria-labelledby="faq" className="section">
          <div className="wrap">
            <SectionHead index="03" label="FAQ" title={<span id="faq">Questions</span>} />
            <div className="mt-12 col-indent">
              <FaqList faqs={faqs} />
            </div>
          </div>
        </section>
      )}
    </>
  );
}
