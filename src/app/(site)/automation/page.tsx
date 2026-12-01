import { HubPage } from "@/components/site/HubPage";
import { CTA } from "@/lib/cta";
import { getCaseStudies, getFaqs, getSettings } from "@/lib/cms/queries";
import { buildMetadata } from "@/lib/seo";
import { services, servicesInGroup } from "@/lib/services";

export const revalidate = 3600;

export function generateMetadata() {
  return buildMetadata({
    path: "/automation",
    title: "Business Automation Services",
    description:
      "Business automation for teams running on spreadsheets and inboxes: Google Sheets and Apps Script systems, workflows, dashboards and integrations.",
  });
}

const faqsCode = [
  {
    id: "a1",
    question: "What should we automate first?",
    answer_md:
      "The task that is repeated most often, follows clear rules and causes the most damage when it's late or wrong. That's usually intake, reminders or reporting. We rank candidates by time saved and risk removed before quoting anything.",
  },
  {
    id: "a2",
    question: "Will automation work with our existing Google Workspace?",
    answer_md:
      "Yes. Most of our automation runs inside your own Google Workspace using Apps Script, so there's no new platform to license or learn.",
  },
  {
    id: "a3",
    question: "What if our process changes later?",
    answer_md:
      "Rules that change often (rates, recipients, deadlines, templates) are kept in a settings sheet or admin screen so you can adjust them without editing code.",
  },  {
    id: "a4",
    question: "How long does an automation project take?",
    answer_md: "Most automations are delivered in 2–4 weeks from an approved scope. Larger multi-step workflows take longer; your scope states the timeline.",
  },
  {
    id: "a5",
    question: "Do we need to pay for Zapier, Make or other tools?",
    answer_md:
      "Not necessarily. Much of our automation runs on Google Apps Script, which is included in Google Workspace. If a paid platform is the better fit, we explain the running cost before you approve anything.",
  },
  {
    id: "a6",
    question: "What happens if an automation fails?",
    answer_md: "Every job logs what it did. If something can't complete, a named person is alerted with the reason, and the step can be retried or handled by hand. Nothing fails silently.",
  },
  {
    id: "a7",
    question: "Is it safe to give you access to our Google account?",
    answer_md:
      "We request only the permissions each script needs, work with the access you grant, and you can revoke it at any time. Credentials and API keys stay in your accounts.",
  },
  {
    id: "a8",
    question: "Will you train our team?",
    answer_md: "Yes. Handover includes a walkthrough for the people who'll use it and written documentation of every trigger, setting and schedule.",
  },
];

export default async function AutomationPage() {
  const [work, cmsFaqs, settings] = await Promise.all([getCaseStudies(), getFaqs("automation"), getSettings()]);
  const slugs = new Set(servicesInGroup("automation").map((s) => s.slug));
  const hubServices = [...servicesInGroup("automation"), ...services.filter((s) => s.slug === "api-integration")];
  return (
    <HubPage
      path="/automation"
      crumbName="Automation"
      label="01 · Automation"
      title="Business automation for the work nobody should be doing by hand."
      lede="Copying rows, rebuilding reports, sending reminders, re-typing orders. We automate the repetitive, rule-based work around your team, mostly inside the Google Workspace and tools you already pay for."
      serviceType="Business process automation"
      services={hubServices}
      thesis={{
        heading: "Automation that survives contact with a real business",
        points: [
          { title: "Fix the data before the flow", body: "Automations fail on messy inputs. We give every record an ID, a single home and validation before we automate what happens to it." },
          { title: "Automate the rule, keep the decision", body: "Systems do the chasing, copying and calculating. People keep the approvals and judgement calls, with everything they need in front of them." },
          { title: "Nothing fails silently", body: "Every job logs what it did. When something can't complete, a named person is told why and what to do." },
          { title: "Settings, not code", body: "Rates, recipients, templates and deadlines live in a settings sheet or admin screen your team controls." },
        ],
      }}
      comparison={{
        caption: "Apps Script, no-code or custom code?",
        columns: ["Google Apps Script", "Zapier / Make / n8n", "Custom application"],
        rows: [
          { label: "Best for", cells: ["Teams whose data already lives in Google Workspace", "Connecting SaaS tools with simple, linear flows", "Complex rules, many users, customer-facing access"] },
          { label: "Running cost", cells: ["Included in Google Workspace", "Per task or per run; grows with volume", "Hosting and database; predictable"] },
          { label: "Limits", cells: ["Execution time and daily quotas", "Branching logic and error handling get awkward", "Higher build effort up front"] },
          { label: "Ownership", cells: ["Scripts in your Google account", "Flows in your platform account", "Code in your repository"] },
        ],
      }}
      work={work.filter((c) => c.service_slugs.some((s) => slugs.has(s)))}
      faqs={[...faqsCode, ...cmsFaqs]}
      whatsapp={settings.contact.whatsapp}
      cta={CTA.automation}
    />
  );
}
