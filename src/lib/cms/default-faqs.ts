/**
 * Fallback FAQs, used for a scope until at least one FAQ with that scope is
 * published in Admin → FAQs. Every answer reflects how TRD already operates.
 */
export const defaultFaqs: Record<string, Array<{ question: string; answer_md: string }>> = {
  home: [
    {
      question: "What kind of businesses do you work with?",
      answer_md:
        "Owner-led and mid-sized businesses, agencies and founders in the UK, USA, Canada, Europe, Australia and the Middle East, usually at the point where spreadsheets, inboxes and a few SaaS tools can no longer keep up with the work.",
    },
    {
      question: "What exactly do you build?",
      answer_md:
        "Google Sheets and Apps Script automation, workflow automation, dashboards, internal business systems (CRM, operations, inventory), admin panels, client portals, SaaS platforms, company websites, e-commerce, API integrations and AI features. Most projects combine two or three of these.",
    },
    {
      question: "How is a project priced?",
      answer_md:
        "After a short study of your process we send a written scope with fixed deliverables, a timeline and a price. Nothing is charged before you approve it. Payment is typically 50% to start and 50% on delivery, by bank transfer, Wise or Remitly.",
    },
    {
      question: "How long does a typical project take?",
      answer_md:
        "Automations and company websites are usually delivered in 2–4 weeks. A SaaS MVP typically takes 4–10 weeks, and a full platform longer. Your scope document states the actual timeline.",
    },
    {
      question: "Who owns the code and the accounts?",
      answer_md:
        "You do. Scripts live in your Google account, repositories and hosting are in your name or transferred at handover, and you receive the full source code with documentation.",
    },
    {
      question: "Can you work with the tools we already have?",
      answer_md:
        "Yes, and we usually prefer to. If Google Sheets or your current CRM is working, we automate and integrate around it rather than replace it. We recommend a new system only when the current one is the bottleneck.",
    },
    {
      question: "Will we see progress during the project?",
      answer_md:
        "Yes. Work is delivered in stages on a link you can click through, not just status reports, and you can give feedback at each stage. You always know what's been agreed, what's being built and what's next.",
    },
    {
      question: "Is our data kept confidential?",
      answer_md:
        "Yes. We treat every brief and dataset as confidential, work inside your accounts with the minimum access needed, and sign your NDA on request. Clients are only named in our portfolio with permission.",
    },
    {
      question: "We're in a different time zone. How does communication work?",
      answer_md:
        "We work remotely with clients in several regions. Calls are scheduled in your working hours, and day-to-day updates happen by email or WhatsApp, whichever you prefer.",
    },
    {
      question: "What happens after launch?",
      answer_md:
        "We fix defects in what we delivered, and further changes or ongoing maintenance can be arranged whenever you need them. Because you have the code and documentation, you aren't locked in to us.",
    },
  ],
  contact: [
    {
      question: "How quickly will you reply?",
      answer_md: "We aim to reply within one working day by email. WhatsApp is usually quicker during our working hours.",
    },
    {
      question: "What should I include in my message?",
      answer_md:
        "What happens today, what goes wrong, and what a good result looks like. Screenshots or a copy of a spreadsheet (with sensitive data removed) help more than a feature list.",
    },
    {
      question: "I don't know exactly what I need. Should I still get in touch?",
      answer_md:
        "Yes. Most clients start with a problem, not a specification. We'll ask questions, look at how things work today and suggest the simplest approach.",
    },
    {
      question: "Is the first conversation free?",
      answer_md:
        "Yes. The initial conversation and the written scope and quotation cost nothing. You only pay once you approve the scope and the work begins.",
    },
    {
      question: "Will you sign an NDA?",
      answer_md: "Yes. We treat every brief as confidential by default and are happy to sign your NDA or ours before you share details.",
    },
    {
      question: "How do payments work for international clients?",
      answer_md:
        "Invoices can be paid by bank transfer, Wise or Remitly. The usual schedule is 50% to start and 50% on delivery.",
    },
    {
      question: "Can we get on a call?",
      answer_md: "Yes. Mention a few times that suit you in your message, or ask on WhatsApp, and we'll arrange a call in your working hours.",
    },
  ],
  partner: [
    {
      question: "Who can become a referral partner?",
      answer_md:
        "Anyone who can introduce a genuine client: consultants, accountants, freelancers, existing clients or anyone in a network of business owners. You don't need to be a TRD client to join.",
    },
    {
      question: "When is a referral commission paid?",
      answer_md: "When the client you referred has completed and paid for their project. Payouts are made by bank transfer, Wise or Remitly.",
    },
    {
      question: "How are referrals tracked?",
      answer_md:
        "When you join, you receive a referral identifier. Clients mention it when they get in touch, or you introduce them to us directly, and the referral is recorded against your name.",
    },
    {
      question: "Is there a limit on how much I can earn?",
      answer_md: "No. There's no cap on the number of referrals or the total commission.",
    },
    {
      question: "How does the agency partnership work?",
      answer_md:
        "You keep the client relationship; we scope and build the automation, integration or software work behind it under NDA. Each project has a written scope and fixed price so you can quote your client with confidence.",
    },
    {
      question: "Will you contact my clients directly?",
      answer_md: "Not for agency partnerships, unless you ask us to. For referrals, we contact the person you introduced and keep you informed.",
    },
    {
      question: "How do I get the commission terms?",
      answer_md: "Apply using the form on this page or message us on WhatsApp. We'll reply with the terms and your referral identifier.",
    },
  ],
  academic: [
    {
      question: "Will you write my assignment, essay or dissertation?",
      answer_md:
        "No. We don't write, complete or take part in any work you'll submit for assessment. We help you do it well yourself: tutoring on methods and statistics, feedback on drafts you've written, and proofreading within your institution's rules.",
    },
    {
      question: "So what can you help with?",
      answer_md:
        "Understanding your research design and methods, learning to run and interpret analyses in SPSS, R or NVivo, planning chapters, getting written feedback on your drafts, proofreading, and preparing for a viva or presentation. Most students start with a free consultation.",
    },
    {
      question: "Which subjects and levels do you support?",
      answer_md:
        "Undergraduate, Master's and doctoral students, early-career researchers and organisations, in areas including business, law, nursing and health, engineering, the humanities and data science. Tell us your subject and level and we'll confirm we have the right specialist before you commit.",
    },
    {
      question: "How does proofreading work, and is it allowed?",
      answer_md:
        "We correct spelling, grammar, punctuation, consistency and referencing format using tracked changes and comments, so you see and decide on every change. We don't rewrite your arguments or add content. Many universities publish a proofreading policy; tell us about yours and we'll follow it.",
    },
    {
      question: "Can you do my statistical analysis?",
      answer_md:
        "For your own assessed work, we teach you to do it: choosing the right tests, running them with your data in live sessions and interpreting the output so you can explain and defend it. For organisations and funded research projects, we can also carry out the analysis as consultants.",
    },
    {
      question: "How do sessions work and how quickly can we start?",
      answer_md:
        "Online sessions at a time that suits you, plus written feedback between sessions where it helps. Message us on WhatsApp with your subject, level and deadline, and we'll suggest a plan and a quote, usually the same day.",
    },
    {
      question: "Is my information kept confidential?",
      answer_md:
        "Yes. Your details and your work are shared only with the specialist helping you and the services we use to run the practice (see our Privacy Policy).",
    },
  ],
  portals: [
    {
      question: "How do I get a portal account?",
      answer_md:
        "Accounts are created by our team. Email info@theresearchdesks.com or message us on WhatsApp with your full name, the email you want to sign in with and which portal you need, and we'll send you a sign-in link.",
    },
    {
      question: "Which portal should I use?",
      answer_md: "The Client Portal is for clients tracking their projects, files and invoices. The Team Portal is for TRD's own team and specialists.",
    },
    {
      question: "I forgot my password or can't sign in.",
      answer_md: "Message us on WhatsApp or email us with the address you signed up with, and we'll restore your access.",
    },
    {
      question: "Who can see my information in the portal?",
      answer_md: "Only you and the TRD team members working on your projects. Each account sees only its own projects, files and figures.",
    },
    {
      question: "Can you build a portal like this for my business?",
      answer_md: "Yes. Client, team and partner portals are one of our core services. See Client Portal Development for how we build them.",
    },
  ],
};
