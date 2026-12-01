import { ActionForm, MarkdownField, MediaPicker, SlugInput, SubmitButton, type PickedMedia } from "@/components/admin/client";
import { Card, Checkbox, Input, Select, StatusOptions, Textarea, toLocalInput } from "@/components/admin/ui";
import type { Option } from "@/lib/admin/options";
import { savePost } from "./actions";

export interface PostFormData {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  body_md: string;
  category_id: string | null;
  tags: string[];
  author_name: string | null;
  status: string;
  featured: boolean;
  seo_title: string | null;
  seo_description: string | null;
  published_at: string | null;
  cover: PickedMedia | null;
}

export function PostForm({ p, categories, defaultAuthor }: { p?: PostFormData; categories: Option[]; defaultAuthor: string }) {
  return (
    <ActionForm action={savePost} redirectOnCreate={p ? undefined : "/admin-site/posts/"}>
      {p && <input type="hidden" name="id" value={p.id} />}
      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Card title="Article">
            <div className="grid gap-5">
              <Input label="Title" name="title" id="p-title" defaultValue={p?.title} required />
              <SlugInput sourceId="p-title" prefix="/blog/" defaultValue={p?.slug} />
              <Textarea label="Excerpt" name="excerpt" rows={2} defaultValue={p?.excerpt} hint="Shown on the blog index and as the default meta description." />
              <MarkdownField label="Body" name="body_md" defaultValue={p?.body_md} rows={22} />
            </div>
          </Card>
          <Card title="Search & sharing">
            <div className="grid gap-5">
              <Input label="SEO title" name="seo_title" defaultValue={p?.seo_title ?? ""} maxLength={120} />
              <Textarea label="Meta description" name="seo_description" rows={2} defaultValue={p?.seo_description ?? ""} maxLength={300} />
            </div>
          </Card>
        </div>
        <div className="space-y-6">
          <Card title="Publishing">
            <div className="grid gap-5">
              <Select label="Status" name="status" options={StatusOptions()} defaultValue={p?.status ?? "draft"} />
              <Input label="Publish date (UTC)" name="published_at" type="datetime-local" defaultValue={toLocalInput(p?.published_at)} />
              <Checkbox label="Featured" name="featured" defaultChecked={p?.featured} />
              <SubmitButton className="w-full">{p ? "Save changes" : "Create post"}</SubmitButton>
            </div>
          </Card>
          <Card title="Details">
            <div className="grid gap-5">
              <Input label="Author" name="author_name" defaultValue={p?.author_name ?? defaultAuthor} />
              <Select label="Category" name="category_id" options={categories} defaultValue={p?.category_id ?? ""} placeholder="—" />
              <Input label="Tags" name="tags" defaultValue={(p?.tags ?? []).join(", ")} hint="Comma-separated" />
              <MediaPicker label="Cover image" name="cover_media_id" initial={p?.cover} />
            </div>
          </Card>
        </div>
      </div>
    </ActionForm>
  );
}
