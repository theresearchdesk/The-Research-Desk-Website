import Link from "next/link";
import { LegalPage } from "@/components/site/LegalPage";
import { CookiePreferencesButton } from "@/components/site/ConsentManager";
import { getSettings } from "@/lib/cms/queries";
import { CATEGORY_INFO, consentRequired, integrations, type ConsentCategory } from "@/lib/consent";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 86400;

export function generateMetadata() {
  return buildMetadata({
    path: "/cookies",
    title: "Cookie Policy",
    description:
      "Which cookies and similar technologies theresearchdesks.com uses, why, and how to change your choices with Cookie Preferences at any time.",
  });
}

const CATEGORIES: ConsentCategory[] = ["analytics", "marketing", "functional"];

export default async function CookiesPage() {
  const s = await getSettings();
  const email = <a href={`mailto:${s.contact.email}`}>{s.contact.email}</a>;
  const prefs = <CookiePreferencesButton className="underline underline-offset-2" label="Cookie Preferences" />;

  return (
    <LegalPage
      path="/cookies"
      title="Cookie Policy"
      lede="Cookies are small files a website stores in your browser. This page lists every cookie and similar technology this site uses, and why."
      sections={[
        {
          id: "summary",
          title: "In short",
          body: consentRequired ? (
            <p>
              Necessary storage keeps the site working. Everything else ({CATEGORIES.filter((c) => integrations.some((i) => i.category === c))
                .map((c) => CATEGORY_INFO[c].label.toLowerCase())
                .join(", ")}
              ) stays off until you allow it, and you can change your mind at any time in {prefs}.
            </p>
          ) : (
            <p>
              Browsing this site sets no cookies and stores nothing in your browser. The only cookie is a strictly necessary sign-in cookie for TRD staff
              using the private admin area, which is why you don&apos;t see a cookie banner. You can still review the categories in {prefs}.
            </p>
          ),
        },
        {
          id: "necessary",
          title: CATEGORY_INFO.necessary.label,
          body: (
            <>
              <p>{CATEGORY_INFO.necessary.description}</p>
              <table>
                <thead>
                  <tr>
                    <th scope="col">Name</th>
                    <th scope="col">Purpose</th>
                    <th scope="col">Duration</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <code>sb-…-auth-token</code>
                    </td>
                    <td>Keeps TRD staff signed in to the admin area. Never set for visitors.</td>
                    <td>Session, refreshed while signed in</td>
                  </tr>
                  <tr>
                    <td>
                      <code>trd-consent-v2</code> (browser storage)
                    </td>
                    <td>Remembers the choices you make in Cookie Preferences. Only saved once you make a choice.</td>
                    <td>Until you clear it</td>
                  </tr>
                </tbody>
              </table>
              <p>Strictly necessary storage doesn&apos;t need consent under UK and EU rules because the site can&apos;t work without it.</p>
            </>
          ),
        },
        ...CATEGORIES.map((c) => {
          const tools = integrations.filter((i) => i.category === c);
          return {
            id: c,
            title: CATEGORY_INFO[c].label,
            body: tools.length ? (
              <>
                <p>
                  {CATEGORY_INFO[c].description} These load only if you allow {CATEGORY_INFO[c].label.toLowerCase()} cookies.
                </p>
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Tool</th>
                      <th scope="col">Purpose</th>
                      <th scope="col">Cookies</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tools.map((t) => (
                      <tr key={t.id}>
                        <td>
                          {t.name} ({t.provider})
                        </td>
                        <td>{t.purpose}</td>
                        <td>
                          {t.cookies.map((k) => (
                            <span key={k.name} className="block">
                              <code>{k.name}</code>: {k.duration}
                            </span>
                          ))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            ) : (
              <p>
                {c === "analytics"
                  ? "We don't use analytics cookies. We count page views anonymously on our own server: each view adds one to a daily total for that page, with no cookie, device identifier or network address involved."
                  : c === "marketing"
                    ? "We don't use advertising or marketing cookies, pixels or tags."
                    : "We don't use functional cookies. There are no embedded videos, maps, chat widgets or social media plug-ins."}
              </p>
            ),
          };
        }),
        {
          id: "third-party",
          title: "Third-party links",
          body: (
            <p>
              The WhatsApp buttons are ordinary links: WhatsApp only receives anything if you click one and start a conversation, under WhatsApp&apos;s own
              policies. Fonts are served from this site, not from a font provider.
            </p>
          ),
        },
        {
          id: "control",
          title: "Your choices",
          body: (
            <p>
              Change your choices at any time in {prefs} (also linked in the footer of every page). Your browser settings also let you block or delete
              cookies. For how we handle personal data, see our <Link href="/privacy">Privacy Policy</Link>. Questions: {email}.
            </p>
          ),
        },
      ]}
    />
  );
}
