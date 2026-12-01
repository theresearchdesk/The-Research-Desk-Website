/**
 * Site navigation, shared by the desktop header and the mobile menu.
 * Kept deliberately short: two grouped menus, three direct links, and Contact
 * in its own position. Every service page is still one click away via the hubs
 * and "All services".
 */
export interface NavItem {
  href: string;
  name: string;
  desc?: string;
  /** Shown after a divider, visually quieter (secondary line of business). */
  secondary?: boolean;
}

export interface NavMenu {
  key: string;
  label: string;
  /** Paths that make this menu show as active. */
  match: string[];
  items: NavItem[];
  more?: { href: string; label: string };
}

export const navMenus: NavMenu[] = [
  {
    key: "services",
    label: "Services",
    match: ["/services", "/automation", "/web-development", "/academic"],
    items: [
      { href: "/automation", name: "Automation", desc: "Google Sheets, Apps Script and workflow automation" },
      { href: "/services#software", name: "Software Development", desc: "Client portals, admin panels, internal systems and SaaS" },
      { href: "/web-development", name: "Web Development", desc: "Company websites, e-commerce and web applications" },
      { href: "/services#ai", name: "AI & Integrations", desc: "Connect your tools and put AI to work reliably" },
      { href: "/academic", name: "Academic Support", desc: "Research guidance, tutoring and editing", secondary: true },
    ],
    more: { href: "/services", label: "All services" },
  },
  {
    key: "work",
    label: "Work",
    match: ["/case-studies", "/websites"],
    items: [
      { href: "/case-studies", name: "Case Studies", desc: "Systems we've built, from problem to outcome" },
      { href: "/websites", name: "Website Showcase", desc: "Sites and stores we've launched" },
    ],
  },
];

export const navLinks = [
  { href: "/blog", label: "Insights" },
  { href: "/about", label: "About" },
  { href: "/partner", label: "Partner" },
];
