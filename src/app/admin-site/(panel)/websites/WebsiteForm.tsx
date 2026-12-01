import { ActionForm, GalleryEditor, MarkdownField, MediaPicker, SlugInput, SubmitButton, type GalleryRow, type PickedMedia } from "@/components/admin/client";
import { Card, Checkbox, CheckboxGroup, Input, Select, StatusOptions, Textarea, toLocalInput } from "@/components/admin/ui";
import type { Option } from "@/lib/admin/options";
import { saveWebsite } from "./actions";

export interface WebsiteFormData {
  id: string;
  name: string;
  slug: string;
  url: string | null;
  client_name: string | null;
  industry_id: string | null;
  summary: string;
  description_md: string;
  scope: string[];
  launched_on: string | null;
  case_study_id: string | null;
  status: string;
  featured: boolean;
  sort_order: number;
  seo_title: string | null;
  seo_description: string | null;
  published_at: string | null;
  category_ids: string[];
  technology_ids: string[];
  cover: PickedMedia | null;
  mobile: PickedMedia | null;
  gallery: GalleryRow[];
}

export function WebsiteForm({
  w,
  options,
}: {
  w?: WebsiteFormData;
  options: { categories: Option[]; technologies: Option[]; industries: Option[]; caseStudies: Option[] };
}) {
  return (
    <ActionForm action={saveWebsite} redirectOnCreate={w ? undefined : "/admin-site/websites/"}>
      {w && <input type="hidden" name="id" value={w.id} />}
      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Card title="Project">
            <div className="grid gap-5">
              <Input label="Website name" name="name" id="w-name" defaultValue={w?.name} required placeholder="e.g. Green Cleaners" />
              <SlugInput sourceId="w-name" prefix="/websites/" defaultValue={w?.slug} />
              <Input label="Live URL" name="url" type="url" defaultValue={w?.url ?? ""} placeholder="https://" />
              <Textarea label="Summary" name="summary" rows={3} defaultValue={w?.summary} hint="One or two sentences shown in the showcase and as the meta description." />
              <MarkdownField label="Description" name="description_md" defaultValue={w?.description_md} rows={8} hint="What the site does, who it's for, notable features and decisions." />
            </div>
          </Card>
          <Card title="Screens">
            <div className="grid gap-6 sm:grid-cols-2">
              <MediaPicker label="Desktop screenshot (cover)" name="cover_media_id" initial={w?.cover} hint="Full-width capture, 1600px+ wide." />
              <MediaPicker label="Mobile screenshot" name="mobile_media_id" initial={w?.mobile} hint="Portrait capture of the mobile layout." />
            </div>
            <div className="mt-8">
              <GalleryEditor name="gallery" initial={w?.gallery ?? []} withDevice />
            </div>
          </Card>
          <Card title="Search & sharing">
            <div className="grid gap-5">
              <Input label="SEO title" name="seo_title" defaultValue={w?.seo_title ?? ""} maxLength={120} hint="Defaults to “{Name} — Website by The Research Desk”." />
              <Textarea label="Meta description" name="seo_description" rows={2} defaultValue={w?.seo_description ?? ""} maxLength={300} />
            </div>
          </Card>
        </div>
        <div className="space-y-6">
          <Card title="Publishing">
            <div className="grid gap-5">
              <Select label="Status" name="status" options={StatusOptions()} defaultValue={w?.status ?? "draft"} />
              <Input label="Publish date (UTC)" name="published_at" type="datetime-local" defaultValue={toLocalInput(w?.published_at)} />
              <Checkbox label="Featured" name="featured" defaultChecked={w?.featured} hint="Featured sites are shown first and can take the spotlight." />
              <Input label="Sort order" name="sort_order" type="number" defaultValue={w?.sort_order ?? 0} />
              <SubmitButton className="w-full">{w ? "Save changes" : "Add website"}</SubmitButton>
            </div>
          </Card>
          <Card title="Details">
            <div className="grid gap-5">
              <Input label="Client" name="client_name" defaultValue={w?.client_name ?? ""} />
              <Select label="Client industry" name="industry_id" options={options.industries} defaultValue={w?.industry_id ?? ""} placeholder="—" />
              <Input label="Launched" name="launched_on" type="date" defaultValue={w?.launched_on ?? ""} />
              <Input label="Our scope" name="scope" defaultValue={(w?.scope ?? []).join(", ")} hint="Comma-separated, e.g. Design, Build, CMS, SEO migration" />
              <Select label="Linked case study" name="case_study_id" options={options.caseStudies} defaultValue={w?.case_study_id ?? ""} placeholder="—" />
            </div>
          </Card>
          <Card title="Categories">
            <CheckboxGroup label="Type" name="category_ids" options={options.categories} selected={w?.category_ids ?? []} />
          </Card>
          <Card title="Technology">
            <CheckboxGroup label="Stack" name="technology_ids" options={options.technologies} selected={w?.technology_ids ?? []} />
          </Card>
        </div>
      </div>
    </ActionForm>
  );
}
