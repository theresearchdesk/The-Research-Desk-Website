import { ActionForm, GalleryEditor, MarkdownField, MediaPicker, RowsEditor, SlugInput, SubmitButton, type GalleryRow, type PickedMedia } from "@/components/admin/client";
import { Card, Checkbox, CheckboxGroup, Input, Select, StatusOptions, Textarea, toLocalInput } from "@/components/admin/ui";
import type { Option } from "@/lib/admin/options";
import type { Metric } from "@/lib/cms/types";
import { services } from "@/lib/services";
import { saveCaseStudy } from "./actions";

export interface CaseStudyFormData {
  id: string;
  title: string;
  slug: string;
  client_name: string | null;
  client_confidential: boolean;
  industry_id: string | null;
  category_id: string | null;
  year: number | null;
  duration: string | null;
  engagement: string | null;
  summary: string;
  problem_md: string;
  process_md: string;
  solution_md: string;
  architecture_md: string;
  outcome_md: string;
  metrics: Metric[];
  service_slugs: string[];
  live_url: string | null;
  status: string;
  featured: boolean;
  sort_order: number;
  seo_title: string | null;
  seo_description: string | null;
  published_at: string | null;
  technology_ids: string[];
  cover: PickedMedia | null;
  architecture: PickedMedia | null;
  og: PickedMedia | null;
  gallery: GalleryRow[];
}

export function CaseStudyForm({
  cs,
  options,
}: {
  cs?: CaseStudyFormData;
  options: { categories: Option[]; technologies: Option[]; industries: Option[] };
}) {
  return (
    <ActionForm action={saveCaseStudy} redirectOnCreate={cs ? undefined : "/admin-site/case-studies/"}>
      {cs && <input type="hidden" name="id" value={cs.id} />}
      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Card title="Basics">
            <div className="grid gap-5">
              <Input label="Title" name="title" id="cs-title" defaultValue={cs?.title} required placeholder="e.g. Replacing a 14-tab order spreadsheet with a client portal" />
              <SlugInput sourceId="cs-title" prefix="/case-studies/" defaultValue={cs?.slug} />
              <Textarea
                label="Summary"
                name="summary"
                rows={3}
                defaultValue={cs?.summary}
                hint="One or two sentences. Used on listings, as the page intro and as the default meta description."
              />
            </div>
          </Card>

          <Card title="Story">
            <div className="grid gap-7">
              <MarkdownField label="Problem" name="problem_md" defaultValue={cs?.problem_md} hint="The situation in the client's words. What was breaking, costing time or risking money?" />
              <MarkdownField label="Process" name="process_md" defaultValue={cs?.process_md} hint="How you investigated, what you learned, the decisions and trade-offs." />
              <MarkdownField label="Solution" name="solution_md" defaultValue={cs?.solution_md} hint="What was built and how people use it now." />
              <MarkdownField label="Architecture" name="architecture_md" defaultValue={cs?.architecture_md} rows={8} hint="Data model, integrations, automations, permissions. Upload a diagram below." />
              <MediaPicker label="Architecture diagram" name="architecture_media_id" initial={cs?.architecture} />
              <MarkdownField label="Outcome" name="outcome_md" defaultValue={cs?.outcome_md} rows={6} hint="What changed. Only include figures the client can confirm." />
              <RowsEditor
                name="metrics"
                label="Verified results (optional)"
                columns={[
                  { key: "label", label: "Label, e.g. Weekly reporting time" },
                  { key: "value", label: "Value, e.g. 4 h → 0" },
                  { key: "context", label: "Context / source", wide: true },
                ]}
                initial={(cs?.metrics ?? []).map((m) => ({ label: m.label, value: m.value, context: m.context ?? "" }))}
                hint="Shown as headline figures. Leave empty rather than estimate."
              />
            </div>
          </Card>

          <Card title="Screenshots">
            <GalleryEditor name="gallery" initial={cs?.gallery ?? []} />
          </Card>

          <Card title="Search & sharing">
            <div className="grid gap-5">
              <Input label="SEO title" name="seo_title" defaultValue={cs?.seo_title ?? ""} hint="Defaults to “{Title} — Case Study”. Aim for under 60 characters." maxLength={120} />
              <Textarea label="Meta description" name="seo_description" rows={2} defaultValue={cs?.seo_description ?? ""} hint="Defaults to the summary. Aim for 140–160 characters." maxLength={300} />
              <MediaPicker label="Social share image (1200×630)" name="og_media_id" initial={cs?.og} hint="Defaults to the cover image." />
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Publishing">
            <div className="grid gap-5">
              <Select label="Status" name="status" options={StatusOptions()} defaultValue={cs?.status ?? "draft"} />
              <Input label="Publish date (UTC)" name="published_at" type="datetime-local" defaultValue={toLocalInput(cs?.published_at)} hint="Leave empty to publish now. A future date schedules it." />
              <Checkbox label="Featured" name="featured" defaultChecked={cs?.featured} hint="Featured studies appear on the homepage." />
              <Input label="Sort order" name="sort_order" type="number" defaultValue={cs?.sort_order ?? 0} hint="Lower numbers appear first." />
              <SubmitButton className="w-full">{cs ? "Save changes" : "Create case study"}</SubmitButton>
            </div>
          </Card>

          <Card title="Client & project">
            <div className="grid gap-5">
              <Input label="Client name" name="client_name" defaultValue={cs?.client_name ?? ""} />
              <Checkbox label="Keep client confidential" name="client_confidential" defaultChecked={cs?.client_confidential} hint="Shows “Confidential client” instead of the name." />
              <Select label="Industry" name="industry_id" options={options.industries} defaultValue={cs?.industry_id ?? ""} placeholder="—" />
              <Select label="Category" name="category_id" options={options.categories} defaultValue={cs?.category_id ?? ""} placeholder="—" />
              <div className="grid grid-cols-2 gap-3">
                <Input label="Year" name="year" type="number" min={2015} max={2100} defaultValue={cs?.year ?? ""} />
                <Input label="Duration" name="duration" defaultValue={cs?.duration ?? ""} placeholder="6 weeks" />
              </div>
              <Input label="Engagement" name="engagement" defaultValue={cs?.engagement ?? ""} placeholder="Fixed-scope build + support" />
              <Input label="Live URL" name="live_url" type="url" defaultValue={cs?.live_url ?? ""} placeholder="https://" />
            </div>
          </Card>

          <Card title="Cover image">
            <MediaPicker label="Cover" name="cover_media_id" initial={cs?.cover} hint="Wide screenshot, at least 1600px across." />
          </Card>

          <Card title="Services">
            <CheckboxGroup label="Linked services" name="service_slugs" columns={2} options={services.map((s) => ({ value: s.slug, label: s.name }))} selected={cs?.service_slugs ?? []} />
            <p className="mt-2 text-[0.82rem] text-ink-3">The study appears on these service pages.</p>
          </Card>

          <Card title="Technology">
            <CheckboxGroup label="Stack" name="technology_ids" options={options.technologies} selected={cs?.technology_ids ?? []} />
          </Card>
        </div>
      </div>
    </ActionForm>
  );
}
