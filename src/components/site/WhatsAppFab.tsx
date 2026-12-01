"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const STATIC: Record<string, string> = {
  "/": "Hi TRD team, I found you through your website and I'd like to discuss automating part of my business.",
  "/services":
    "Hi TRD team, I was looking through your services and I'd like to discuss a project.",
  "/automation":
    "Hi TRD team, I'm interested in business automation. Here's what we do manually today:",
  "/web-development":
    "Hi TRD team, I'm interested in a website / web application. Here's what I have in mind:",
  "/case-studies":
    "Hi TRD team, I was reading your case studies and I have a similar problem to solve.",
  "/websites":
    "Hi TRD team, I saw the websites you've built and I'd like one for my business.",
  "/about":
    "Hi TRD team, I read about how you work and I'd like to talk about a project.",
  "/contact": "Hi TRD team, I'd like to discuss a project.",
  "/partner":
    "Hi TRD team, I'm interested in partnering with you (referral / agency).",
  "/portals":
    "Hi TRD team, I'd like access to your portal. My name and email are:",
  "/academic": "Hi TRD team, I'd like a free consultation about research guidance. My subject and level:",
  "/blog": "Hi TRD team, I was reading your articles and I have a question.",
};

/**
 * Floating WhatsApp button. The pre-filled message changes with the page, so the
 * team knows what the visitor was looking at (service, case study, website…).
 */
export function WhatsAppFab({
  number,
  services,
}: {
  number: string;
  services: Record<string, string>;
}) {
  const pathname = usePathname();
  const [message, setMessage] = useState(STATIC["/"]!);

  useEffect(() => {
    const url = window.location.href.split("?")[0];
    const h1 =
      document
        .querySelector("main h1")
        ?.textContent?.trim()
        .replace(/\s+/g, " ") ?? "";
    let msg = STATIC[pathname];
    const [, section, slug] = pathname.split("/");
    if (!msg && section === "services" && slug) {
      msg = `Hi TRD team, I'm interested in your ${services[slug] ?? "services"}. Could we discuss my requirements?`;
    } else if (!msg && section === "case-studies" && slug) {
      msg = `Hi TRD team, I read your case study "${h1}" and I'd like something similar for my business.`;
    } else if (!msg && section === "websites" && slug) {
      msg = `Hi TRD team, I saw the ${h1} website you built and I'd like a website like this.`;
    } else if (!msg && section === "blog" && slug) {
      msg = `Hi TRD team, I read "${h1}" on your blog and I have a question.`;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads the rendered page title after navigation
    setMessage(`${msg ?? STATIC["/"]}\n\n(Page: ${url})`);
  }, [pathname, services]);

  const href = `https://wa.me/${number.replace(/[^\d]/g, "")}?text=${encodeURIComponent(message)}`;

  return (
    <aside aria-label="Quick contact">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with TRD on WhatsApp (opens in a new tab)"
        className="group fixed bottom-5 right-5 z-30 flex h-12 w-12 items-center justify-center rounded-full bg-[#25d366] text-[#0a0f14] shadow-[0_8px_24px_-6px_rgb(0_0_0/0.6)] transition-transform duration-200 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25d366] sm:bottom-6 sm:right-6"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-6 w-6"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35M12.05 21.4h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88a9.83 9.83 0 0 1 7 2.9 9.82 9.82 0 0 1 2.9 6.99c0 5.45-4.44 9.88-9.9 9.88m8.41-18.3A11.81 11.81 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.94L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.48-8.41" />
        </svg>
        <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-md border border-white/10 bg-navy-850 px-2.5 py-1 text-[0.78rem] text-ink opacity-0 transition-opacity duration-150 group-hover:opacity-100 sm:block">
          Chat on WhatsApp
        </span>
      </a>
    </aside>
  );
}
