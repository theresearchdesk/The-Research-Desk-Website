import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { PageViewBeacon } from "@/components/site/PageViewBeacon";
import { ConversionTracker } from "@/components/site/ConversionTracker";
import { Spotlight } from "@/components/site/Spotlight";
import { WhatsAppFab } from "@/components/site/WhatsAppFab";
import { ConsentManager } from "@/components/site/ConsentManager";
import { GA_ID, integrations, LINKEDIN_PARTNER_ID, META_PIXEL_ID } from "@/lib/consent";
import { services } from "@/lib/services";
import { JsonLd } from "@/components/site/primitives";
import { getSettings } from "@/lib/cms/queries";
import { organizationLd, websiteLd } from "@/lib/seo";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    // Always mounted: holds the Cookie Preferences dialog; the banner appears only
    // if a non-essential integration is configured (see src/lib/consent.ts).
    <ConsentManager integrations={integrations} ids={{ ga: GA_ID, meta: META_PIXEL_ID, linkedin: LINKEDIN_PARTNER_ID }}>
      <JsonLd data={[organizationLd(settings), websiteLd(settings)]} />
      <Header logoUrl={settings.logoUrl} announcement={settings.announcement} whatsapp={settings.contact.whatsapp} />
      <main id="main">{children}</main>
      <Footer settings={settings} />
      <PageViewBeacon />
      <ConversionTracker />
      <Spotlight />
      <WhatsAppFab number={settings.contact.whatsapp} services={Object.fromEntries(services.map((s) => [s.slug, s.name]))} />
    </ConsentManager>
  );
}
