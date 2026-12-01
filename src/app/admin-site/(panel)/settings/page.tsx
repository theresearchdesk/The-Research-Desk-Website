import { ActionForm, MediaPicker, RowsEditor, SubmitButton } from "@/components/admin/client";
import { Card, Input, PageHeader, Textarea } from "@/components/admin/ui";
import { PERMS, requireStaff } from "@/lib/admin/guard";
import { MEDIA_COLS, picked } from "@/lib/admin/options";
import { siteDefaults } from "@/lib/site";
import { serverClient } from "@/lib/supabase/server";
import { serviceClient } from "@/lib/supabase/service";
import { saveSettings } from "./actions";

export const metadata = { title: "Settings" };

export default async function SettingsAdmin() {
  await requireStaff(PERMS.settings);
  const db = await serverClient();
  const { data: row } = await db
    .from("site_settings")
    .select(`data, logo:media!site_settings_logo_media_id_fkey(${MEDIA_COLS}), og:media!site_settings_default_og_media_id_fkey(${MEDIA_COLS})`)
    .eq("id", 1)
    .maybeSingle();
   
  const d = (row?.data ?? {}) as any;
  // Notification recipients are private: read with the server key, never exposed to the browser client.
  const { data: priv } = (await serviceClient()?.from("site_settings").select("notify_emails").eq("id", 1).maybeSingle()) ?? { data: null };
  const notifyEmails: string[] = (priv as { notify_emails?: string[] } | null)?.notify_emails ?? [];
  const D = siteDefaults;
  const v = (x: unknown) => (typeof x === "string" ? x : "");

  return (
    <>
      <PageHeader title="Settings" description="Company details, contact channels, forms and portals. Empty fields fall back to the defaults shown as placeholders." />
      <ActionForm action={saveSettings}>
        <div className="grid gap-6 xl:grid-cols-2">
          <Card title="Company">
            <div className="grid gap-5">
              <Input label="Company name" name="name" defaultValue={v(d.name)} placeholder={D.name} />
              <Input label="Tagline" name="tagline" defaultValue={v(d.tagline)} placeholder={D.tagline} />
              <Textarea label="Description (Organization schema, default meta)" name="description" rows={4} defaultValue={v(d.description)} placeholder={D.description} />
              <div className="grid grid-cols-2 gap-4">
                <Input label="Founded" name="founding_year" type="number" defaultValue={d.foundingYear ?? ""} placeholder={String(D.foundingYear)} />
                <Input label="Regions served" name="regions" defaultValue={(d.regions ?? []).join(", ")} placeholder={D.regions.join(", ")} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input label="Founder name" name="founder_name" defaultValue={v(d.founder?.name)} placeholder={D.founder.name} />
                <Input label="Founder title" name="founder_role" defaultValue={v(d.founder?.role)} placeholder={D.founder.role} />
              </div>
              <Input label="Founder email" name="founder_email" type="email" defaultValue={v(d.founder?.email)} placeholder={D.founder.email} />
            </div>
          </Card>
          <Card title="Contact">
            <div className="grid gap-5">
              <Input label="Public email" name="contact_email" type="email" defaultValue={v(d.contact?.email)} placeholder={D.contact.email} />
              <div className="grid grid-cols-2 gap-4">
                <Input label="WhatsApp (international format)" name="whatsapp" defaultValue={v(d.contact?.whatsapp)} placeholder={D.contact.whatsapp} />
                <Input label="WhatsApp (display)" name="whatsapp_display" defaultValue={v(d.contact?.whatsappDisplay)} placeholder={D.contact.whatsappDisplay} />
              </div>
              <RowsEditor
                name="social"
                label="Social profiles (used in Organization schema)"
                columns={[{ key: "label", label: "Network, e.g. LinkedIn" }, { key: "url", label: "https://…", wide: true }]}
                initial={Object.entries((d.social ?? {}) as Record<string, string>).map(([label, url]) => ({ label, url }))}
              />
            </div>
          </Card>
          <Card title="Brand assets">
            <div className="grid gap-6 sm:grid-cols-2">
              <MediaPicker label="Logo (replaces the text wordmark)" name="logo_media_id" initial={picked(row?.logo as never)} hint="SVG or transparent PNG, light version for the navy header." />
              <MediaPicker label="Default share image (1200×630)" name="default_og_media_id" initial={picked(row?.og as never)} hint="Used when a page has no image of its own." />
            </div>
          </Card>
          <Card title="Announcement bar">
            <div className="grid gap-5">
              <Input label="Text" name="announcement_text" defaultValue={v(d.announcement?.text)} placeholder="Leave empty to hide" />
              <Input label="Link" name="announcement_href" defaultValue={v(d.announcement?.href)} placeholder="/case-studies/…" />
            </div>
          </Card>
          <Card title="Forms & lead notifications">
            <div className="grid gap-5">
              <Input label="Notify these emails of new leads" name="notify_emails" defaultValue={notifyEmails.join(", ")} placeholder={D.forms.notifyEmails.join(", ")} hint="Requires RESEND_API_KEY on the server." />
              <Textarea label="Message shown after submitting" name="success_message" rows={3} defaultValue={v(d.forms?.successMessage)} placeholder={D.forms.successMessage} />
              <Textarea label="Budget options (one per line)" name="budgets" rows={5} defaultValue={(d.forms?.budgets ?? []).join("\n")} placeholder={D.forms.budgets.join("\n")} />
              <Textarea label="Timeline options (one per line)" name="timelines" rows={4} defaultValue={(d.forms?.timelines ?? []).join("\n")} placeholder={D.forms.timelines.join("\n")} />
            </div>
          </Card>
          <Card title="Portals">
            <RowsEditor
              name="portals"
              label="Portal links on /portals"
              columns={[
                { key: "name", label: "Name" },
                { key: "audience", label: "Audience" },
                { key: "url", label: "URL", wide: true },
                { key: "description", label: "Description", wide: true },
              ]}
              initial={(d.portals?.length ? d.portals : D.portals) as Array<Record<string, string>>}
            />
          </Card>
        </div>
        <div className="mt-6"><SubmitButton>Save settings</SubmitButton></div>
      </ActionForm>
    </>
  );
}
