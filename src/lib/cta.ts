import type { ServiceGroupKey } from "@/lib/services";

/**
 * Conversion copy per kind of work. WhatsApp is the preferred first step, so each
 * offer is framed as a low-commitment conversation, and the pre-filled message
 * asks the three questions we'd ask anyway. That makes the first reply useful
 * and qualifies the enquiry without a form.
 */
export interface CtaCopy {
  /** The free first step, shown as the button label. */
  offer: string;
  /** Short reassurance under the heading. */
  body: string;
  /** Builds the pre-filled WhatsApp message. */
  message: (topic?: string) => string;
}

const ask = (opening: string, prompts: string[]) => `${opening}\n\n${prompts.map((p) => `${p}:`).join("\n")}`;

export const CTA: Record<ServiceGroupKey | "general" | "web-review", CtaCopy> = {
  automation: {
    offer: "Get a free automation assessment",
    body: "Tell us the process that eats your team's time. We'll reply with what we'd automate first, how, and roughly what it would cost to run.",
    message: (t) =>
      ask(`Hi TRD team, I'd like a free automation assessment${t ? ` (${t})` : ""}.`, [
        "What we do by hand today",
        "Tools we use (e.g. Google Sheets, CRM)",
        "What a good result looks like",
      ]),
  },
  software: {
    offer: "Discuss your software requirements",
    body: "Describe the system you need, or the spreadsheet you've outgrown. We'll ask the right questions and reply with a sensible first version.",
    message: (t) =>
      ask(`Hi TRD team, I'd like to discuss a software project${t ? ` (${t})` : ""}.`, [
        "Who will use it",
        "What it needs to do",
        "What we use today",
      ]),
  },
  web: {
    offer: "Request a free project review",
    body: "Share your current site or idea. We'll tell you what we'd keep, what we'd change and what the build would involve.",
    message: (t) =>
      ask(`Hi TRD team, I'd like a project review${t ? ` for ${t}` : ""}.`, ["Our current website (if any)", "What the site or app needs to do", "Timeline"]),
  },
  ai: {
    offer: "Discuss an integration or AI project",
    body: "Tell us which systems need to talk to each other, or where AI could take work off your team. We'll say honestly whether it's reliable enough.",
    message: (t) =>
      ask(`Hi TRD team, I'd like to discuss ${t ? t : "an integration / AI"} project.`, ["The systems or documents involved", "What should happen automatically", "Volume (roughly per week)"]),
  },
  consulting: {
    offer: "Book a free discovery call",
    body: "Not sure what to build yet? A short call to map the process and decide the first step, with no obligation to build with us.",
    message: () => ask("Hi TRD team, I'd like a discovery call.", ["What we're trying to improve", "Tools we use today", "A few times that suit me"]),
  },
  "web-review": {
    offer: "Request a free project review",
    body: "Tell us what you'd like built. We'll reply with questions, an approach and a realistic timeline.",
    message: (t) => ask(`Hi TRD team, I saw ${t ?? "your work"} and I'd like something similar.`, ["What we do", "What the site or system needs to do", "Timeline"]),
  },
  general: {
    offer: "Start a conversation on WhatsApp",
    body: "Send a short description of the process or system. You'll hear from the person who would build it, and we aim to reply within one working day.",
    message: (t) => ask(`Hi TRD team${t ? `, ${t}` : ""}. I'd like to discuss a project.`, ["What we do today", "What we'd like to happen", "Timeline"]),
  },
};
