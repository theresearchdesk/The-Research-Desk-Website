import Link from "next/link";
import { LegalPage } from "@/components/site/LegalPage";
import { getSettings } from "@/lib/cms/queries";
import { buildMetadata } from "@/lib/seo";
import { whatsappLink } from "@/lib/site";

export const revalidate = 86400;

export function generateMetadata() {
  return buildMetadata({
    path: "/refund-policy",
    title: "Refund & Cancellation Policy",
    description: "When and how deposits and payments to The Research Desk are refunded if a project is cancelled or cannot be delivered.",
  });
}

export default async function RefundPolicyPage() {
  const s = await getSettings();
  return (
    <LegalPage
      path="/refund-policy"
      title="Refund & Cancellation Policy"
      lede="Because every project is scoped and priced in advance, refunds follow how much of the agreed work has been done. This policy applies unless your written scope says otherwise."
      sections={[
        {
          id: "before",
          title: "Cancelling before work starts",
          body: (
            <p>
              If you cancel after paying the deposit but before we begin the agreed work, we refund the deposit in full, less any third-party costs already
              paid on your behalf (for example domains, licences or paid APIs) and money-transfer fees.
            </p>
          ),
        },
        {
          id: "during",
          title: "Cancelling during a project",
          body: (
            <>
              <p>
                If you cancel once work has started, you pay for the work completed up to the date of cancellation, measured against the milestones in your
                scope. If that amount is less than what you have paid, we refund the difference. If it is more, we invoice the balance.
              </p>
              <p>Completed work is handed over once it is paid for, including source code and anything set up in your name.</p>
            </>
          ),
        },
        {
          id: "our-side",
          title: "If we can't deliver",
          body: (
            <p>
              If we cancel a project, or cannot deliver what the scope describes for reasons on our side, we refund every payment for work not delivered.
            </p>
          ),
        },
        {
          id: "after",
          title: "After delivery",
          body: (
            <>
              <p>
                Delivered and accepted work is not refundable. If something we delivered does not work as the scope describes, tell us and we will fix it
                at no cost, as set out in our <Link href="/terms">Terms &amp; Conditions</Link>.
              </p>
              <p>
                Requests to change requirements after delivery are new work, not defects, and are quoted separately.
              </p>
            </>
          ),
        },
        {
          id: "third-party",
          title: "Third-party and recurring costs",
          body: (
            <p>
              Hosting, domains, software licences, API usage and other services bought from third parties for your project are governed by those
              providers&apos; own refund terms. Ongoing maintenance arrangements can be cancelled with notice for any future period not yet worked.
            </p>
          ),
        },
        {
          id: "how",
          title: "How to request a refund",
          body: (
            <p>
              Email <a href={`mailto:${s.contact.email}`}>{s.contact.email}</a> or{" "}
              <a href={whatsappLink(s.contact.whatsapp, "Hi TRD team, I'd like to discuss a cancellation / refund for my project.")}>message us on WhatsApp</a>{" "}
              with your project name. We confirm the amount in writing, and approved refunds are sent within 14 days using the method you paid with where
              possible.
            </p>
          ),
        },
      ]}
    />
  );
}
