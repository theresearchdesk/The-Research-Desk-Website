import Link from "next/link";
import { LegalPage } from "@/components/site/LegalPage";
import { getSettings } from "@/lib/cms/queries";
import { consentRequired, integrations } from "@/lib/consent";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 86400;

export function generateMetadata() {
  return buildMetadata({
    path: "/privacy",
    title: "Privacy Policy",
    description:
      "What personal data The Research Desk collects through this website and its forms, why, who processes it, how long it is kept and how to use your rights.",
  });
}

export default async function PrivacyPage() {
  const s = await getSettings();
  const email = <a href={`mailto:${s.contact.email}`}>{s.contact.email}</a>;
  return (
    <LegalPage
      path="/privacy"
      title="Privacy Policy"
      lede="What this website collects, why, who handles it and how long it is kept. Written to match what the site actually does."
      sections={[
        {
          id: "controller",
          title: "Who is responsible",
          body: (
            <>
              <p>
                {s.legalName} (&ldquo;TRD&rdquo;, &ldquo;we&rdquo;) is responsible for the personal data described here. TRD is operated by its founder,{" "}
                {s.founder.name}, as a sole proprietorship. For anything about privacy, email {email}.
              </p>
              <p>
                When we build systems for clients, the personal data inside those systems belongs to the client, and we handle it only on their written
                instructions under our agreement with them. This policy covers our own website and enquiries.
              </p>
            </>
          ),
        },
        {
          id: "collect",
          title: "What we collect",
          body: (
            <>
              <p>
                <strong>Enquiry and partner forms.</strong> Your name and email address, and anything else you choose to give us: company, phone or
                WhatsApp number, country, the service you&apos;re interested in, budget, timeline and your message. We also record the page you sent the
                form from, the address of the page that referred you (without any query string) and any campaign (UTM) tags in the link you followed.
              </p>
              <p>
                <strong>Spam and abuse protection.</strong> To limit repeated submissions we store a keyed, one-way code derived from your network address
                for 30 days. We never store the address itself, and we don&apos;t store your browser&apos;s identifying details.
              </p>
              <p>
                <strong>Page views.</strong> We count how many times each page is viewed per day. The count is anonymous: it records only the page and the
                date, uses no cookies and no identifiers, and can&apos;t be linked to you.
              </p>
              <p>
                <strong>Messages you send us</strong> by email or WhatsApp, and the information you share while we scope or deliver a project.
              </p>
              <p>
                <strong>Staff sign-in.</strong> People who work on TRD sign in to a private area of this site; their name, email address and role are stored
                for that purpose. Visitors never need an account.
              </p>
            </>
          ),
        },
        {
          id: "use",
          title: "Why we use it",
          body: (
            <>
              <ul>
                <li>
                  To reply to your enquiry and prepare a scope or quote, which are steps you ask us to take before a contract (UK/EU GDPR Article
                  6(1)(b)).
                </li>
                <li>To deliver and invoice work you engage us for, under our contract with you (Article 6(1)(b)).</li>
                <li>
                  To keep the site secure, prevent spam and understand which pages are useful, in our legitimate interest in running the website (Article
                  6(1)(f)).
                </li>
                <li>To keep financial and tax records, where the law requires it (Article 6(1)(c)).</li>
              </ul>
              <p>
                We don&apos;t send marketing emails, we don&apos;t sell personal data or share it for advertising, and we don&apos;t make automated
                decisions about you.
              </p>
            </>
          ),
        },
        {
          id: "processors",
          title: "Who handles it for us",
          body: (
            <>
              <p>We use a small number of service providers, each bound by a data processing agreement:</p>
              <ul>
                <li>
                  <strong>Supabase</strong>: the database and file storage behind this site, including form submissions.
                </li>
                <li>
                  <strong>Vercel</strong>: hosting and delivery of the website.
                </li>
                <li>
                  <strong>Resend</strong>: sends our team an email notification when a form is submitted.
                </li>
                <li>
                  <strong>Our email provider</strong>: for the emails you exchange with us.
                </li>
              </ul>
              <p>
                If you choose to message us on <strong>WhatsApp</strong>, WhatsApp (Meta) processes that conversation under its own privacy policy. The
                WhatsApp buttons on this site are plain links: nothing is sent to WhatsApp unless you click one.
              </p>
              {consentRequired ? (
                <p>
                  Only if you allow them in Cookie Preferences, these providers receive information about your visit:{" "}
                  {integrations.map((i) => `${i.name} (${i.provider}, ${i.category})`).join("; ")}. See our <Link href="/cookies">Cookie Policy</Link>.
                </p>
              ) : (
                <p>We don&apos;t embed third-party videos, maps, social widgets, advertising or tracking scripts on this website.</p>
              )}
            </>
          ),
        },
        {
          id: "transfers",
          title: "International transfers",
          body: (
            <p>
              We work with clients in several countries, and our providers may process data outside the country where you live, including in the United
              States. Where the law requires it, transfers rely on safeguards such as the European Commission&apos;s Standard Contractual Clauses and the
              UK International Data Transfer Addendum, included in our providers&apos; data processing terms.
            </p>
          ),
        },
        {
          id: "retention",
          title: "How long we keep it",
          body: (
            <ul>
              <li>Enquiries that don&apos;t become projects: deleted after 24 months.</li>
              <li>The spam-protection code: removed from each enquiry after 30 days.</li>
              <li>
                Client and project records, including invoices: kept for as long as we work together and afterwards for as long as tax and accounting
                law requires.
              </li>
              <li>Daily page-view counts: 25 months.</li>
            </ul>
          ),
        },
        {
          id: "security",
          title: "Security",
          body: (
            <p>
              Data is encrypted in transit, stored with access limited by role and enforced in the database, and only the people who need it can see it.
              Form submissions are protected against spam and repeated submissions. No system is perfectly secure, but we&apos;ll tell you promptly, and
              the authorities where required, if a breach affects your data.
            </p>
          ),
        },
        {
          id: "rights",
          title: "Your rights",
          body: (
            <>
              <p>
                You can ask us for a copy of your data, to correct or delete it, to restrict or object to how we use it, or to receive it in a portable
                format. Email {email} and we&apos;ll reply within one month.
              </p>
              <ul>
                <li>
                  <strong>UK and EU:</strong> you can also complain to your data protection authority, for example the Information Commissioner&apos;s
                  Office in the UK.
                </li>
                <li>
                  <strong>United States (including California):</strong> you can ask to know, correct or delete the personal information we hold. We
                  don&apos;t sell or share personal information for cross-context behavioural advertising, and we won&apos;t treat you differently for
                  using your rights.
                </li>
                <li>
                  <strong>Canada, Australia and the Middle East:</strong> you can ask to access and correct your personal information, and complain to
                  your privacy regulator if you&apos;re not satisfied with our reply.
                </li>
              </ul>
            </>
          ),
        },
        {
          id: "cookies",
          title: "Cookies",
          body: (
            <p>
              {consentRequired
                ? "Apart from necessary storage, cookies are set only for the categories you allow in Cookie Preferences, and you can change that choice at any time."
                : "Visitors to this website aren't sent any cookies. The only cookie is the sign-in cookie for staff."}{" "}
              Details are in our <Link href="/cookies">Cookie Policy</Link>.
            </p>
          ),
        },
        {
          id: "children",
          title: "Children",
          body: <p>This website and our services are intended for businesses and adults. We don&apos;t knowingly collect data from children under 16.</p>,
        },
        {
          id: "changes",
          title: "Changes",
          body: <p>If we change how we handle personal data, we&apos;ll update this page, and tell existing clients directly about any significant change.</p>,
        },
      ]}
    />
  );
}
