import Link from "next/link";
import { LegalPage } from "@/components/site/LegalPage";
import { getSettings } from "@/lib/cms/queries";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 86400;

export function generateMetadata() {
  return buildMetadata({
    path: "/terms",
    title: "Terms & Conditions",
    description: "The terms that apply when you use theresearchdesks.com or engage The Research Desk for automation, software, web or research services.",
  });
}

export default async function TermsPage() {
  const s = await getSettings();
  const email = <a href={`mailto:${s.contact.email}`}>{s.contact.email}</a>;
  return (
    <LegalPage
      path="/terms"
      title="Terms & Conditions"
      lede="The terms that apply when you use this website or work with The Research Desk. Your written scope or signed agreement for a specific project takes priority over these general terms wherever they differ."
      sections={[
        {
          id: "about",
          title: "Who we are",
          body: (
            <p>
              &ldquo;The Research Desk&rdquo;, &ldquo;TRD&rdquo;, &ldquo;we&rdquo; and &ldquo;us&rdquo; refer to The Research Desk, a business operated by its
              founder, {s.founder.name}, as a sole proprietorship, which provides business automation, software and web development, and research and
              academic support services. &ldquo;You&rdquo; means the person or organisation
              using this website or engaging our services. You can reach us at {email}.
            </p>
          ),
        },
        {
          id: "website",
          title: "Using this website",
          body: (
            <>
              <p>
                The information on this website describes our services in general terms. It is not an offer or a quotation. We may update pages, services
                and these terms at any time; the version published here applies from its &ldquo;last updated&rdquo; date.
              </p>
              <p>
                You may not copy, scrape or republish the website&apos;s content, design or code for commercial use without our written permission, or use
                the website or its forms to send unsolicited messages, attempt unauthorised access or disrupt the service.
              </p>
            </>
          ),
        },
        {
          id: "engagements",
          title: "How projects are agreed",
          body: (
            <>
              <p>
                Every project starts with a written scope that sets out the deliverables, timeline, price and payment schedule. Work begins only after you
                approve that scope. Anything not listed in the scope is outside it; changes are quoted and agreed in writing before they are carried out.
              </p>
              <p>
                You agree to give us accurate information, timely access to the accounts, data and people the work depends on, and feedback within a
                reasonable time. Timelines move by the length of any delay on your side.
              </p>
            </>
          ),
        },
        {
          id: "payment",
          title: "Fees and payment",
          body: (
            <>
              <p>
                Unless your scope says otherwise, projects are billed 50% before work starts and 50% on delivery, payable by bank transfer, Wise or
                Remitly. Prices are fixed for the agreed scope. Transfer fees and currency conversion costs on your side are yours to cover.
              </p>
              <p>
                We may pause work or withhold handover of source code and credentials while an invoice is overdue. Ongoing costs of third-party services
                used by your project (hosting, databases, APIs, domains, AI usage) are billed to you by those providers unless agreed otherwise.
              </p>
            </>
          ),
        },
        {
          id: "revisions",
          title: "Revisions, acceptance and support",
          body: (
            <>
              <p>
                The number of revision rounds included is stated in your scope. A delivery is accepted when you confirm it, or 14 days after delivery if
                we have not received a list of issues by then. We fix defects in what we delivered, against the agreed scope, after acceptance too.
              </p>
              <p>New features, changes in requirements and ongoing maintenance are separate work and are quoted separately.</p>
            </>
          ),
        },
        {
          id: "ownership",
          title: "Ownership and licences",
          body: (
            <>
              <p>
                When the project is paid in full, you own the deliverables created specifically for you, including the source code, and we transfer any
                accounts, repositories and credentials we set up on your behalf. Until full payment, we grant you a licence to use the work for review only.
              </p>
              <p>
                Open-source libraries, third-party services and our own pre-existing tools remain under their original licences; where they are part of
                your deliverable, you receive the right to use them as part of it. We may describe the project in general terms in our portfolio only with
                your permission; confidential clients are never named.
              </p>
            </>
          ),
        },
        {
          id: "confidentiality",
          title: "Confidentiality and data",
          body: (
            <p>
              We keep your business information, data and materials confidential and use them only to deliver the work. We will sign your NDA on request.
              Access you give us to your systems is used only for the agreed work and can be revoked by you at any time. How we handle personal data sent
              through this website is described in our <Link href="/privacy">Privacy Policy</Link>.
            </p>
          ),
        },
        {
          id: "academic",
          title: "Research and academic support",
          body: (
            <p>
              Research and academic services are tutoring, guidance, feedback, proofreading and, for organisations, research consultancy. We do not
              write, complete or take part in any work that a student will submit for assessment, and we do not provide work intended for submission.
              You remain the author of your work and are responsible for following your institution&apos;s rules on academic integrity and outside help.
              We may decline or end an engagement, without charge for the work not done, if a request would breach those rules. We do not guarantee any
              grade, mark or outcome.
            </p>
          ),
        },
        {
          id: "liability",
          title: "Warranties and liability",
          body: (
            <>
              <p>
                We carry out work with reasonable skill and care. We do not guarantee specific business results, search rankings or uninterrupted
                operation of third-party platforms (such as Google Workspace, hosting providers or payment gateways) that your project relies on.
              </p>
              <p>
                To the extent the law allows, our total liability for any project is limited to the fees you paid for that project, and we are not liable
                for indirect or consequential loss, such as lost profits or data. Nothing in these terms limits liability that cannot be limited by law.
              </p>
            </>
          ),
        },
        {
          id: "cancellation",
          title: "Cancellation",
          body: (
            <p>
              Either side may end a project in writing. You pay for work completed up to that point, and we hand over that work once it is paid. Refunds
              are covered in our <Link href="/refund-policy">Refund &amp; Cancellation Policy</Link>.
            </p>
          ),
        },
        {
          id: "contact",
          title: "Questions",
          body: <p>If anything in these terms is unclear, email {email} before you start a project and we will explain or put it in writing.</p>,
        },
      ]}
    />
  );
}
