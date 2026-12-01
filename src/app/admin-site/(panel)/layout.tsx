import Link from "next/link";
import { AdminNav } from "@/components/admin/AdminNav";
import { signOutAction } from "../login/actions";
import { PERMS, requireStaff, ROLE_LABEL } from "@/lib/admin/guard";

const NAV = [
  { group: "Overview", items: [
    { href: "/admin-site", label: "Dashboard", perm: "any" },
    { href: "/admin-site/analytics", label: "Analytics", perm: "any" },
  ]},
  { group: "Pipeline", items: [
    { href: "/admin-site/leads", label: "Leads", perm: "leads" },
  ]},
  { group: "Content", items: [
    { href: "/admin-site/case-studies", label: "Case studies", perm: "content" },
    { href: "/admin-site/websites", label: "Website showcase", perm: "content" },
    { href: "/admin-site/posts", label: "Blog", perm: "content" },
    { href: "/admin-site/faqs", label: "FAQs", perm: "content" },
    { href: "/admin-site/pages", label: "Page builder", perm: "content" },
    { href: "/admin-site/media", label: "Media library", perm: "content" },
    { href: "/admin-site/taxonomies", label: "Taxonomies", perm: "content" },
    { href: "/admin-site/seo", label: "SEO", perm: "content" },
  ]},
  { group: "System", items: [
    { href: "/admin-site/users", label: "Users & roles", perm: "users" },
    { href: "/admin-site/settings", label: "Settings", perm: "settings" },
    { href: "/admin-site/account", label: "My account", perm: "any" },
  ]},
] as const;

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff();
  const groups = NAV.map((g) => ({
    group: g.group,
    items: g.items.filter((i) => PERMS[i.perm].includes(staff.role)).map(({ href, label }) => ({ href, label })),
  })).filter((g) => g.items.length);

  return (
    <div className="lg:grid lg:min-h-screen lg:grid-cols-[15.5rem_1fr]">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-sm focus:bg-ink focus:px-4 focus:py-2 focus:text-navy-950">
        Skip to content
      </a>
      <aside className="border-b border-white/[0.06] bg-navy-950 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-5 py-5">
          <Link href="/admin-site" className="flex items-center gap-3">
            <span className="font-display text-xl font-bold tracking-[-0.02em] text-ink">TRD</span>
            <span className="label text-mist-3">Admin</span>
          </Link>
          <Link href="/" className="label text-ink-3 hover:text-accent" target="_blank">
            View site <span aria-hidden="true">↗</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </Link>
        </div>
        <AdminNav groups={groups} />
        <div className="border-t border-navy-line px-5 py-5 text-[0.85rem]">
          <p className="truncate text-mist-2">{staff.full_name || staff.email}</p>
          <p className="label mt-1 text-gold">{ROLE_LABEL[staff.role]}</p>
          <form action={signOutAction} className="mt-3">
            <button className="text-mist-3 underline hover:text-mist">Sign out</button>
          </form>
        </div>
      </aside>
      <div className="flex min-w-0 flex-col">
        <main id="main" tabIndex={-1} className="flex-1 outline-none px-5 py-8 sm:px-8 lg:px-12 lg:py-10">{children}</main>
      </div>
    </div>
  );
}
