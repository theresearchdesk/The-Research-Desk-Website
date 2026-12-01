-- ════════════════════════════════════════════════════════════════════════════
-- Row Level Security
--   anon / public      → reads published content only; cannot read leads, drafts, audit
--   owner, admin       → everything; owner alone manages staff roles
--   editor             → all content, media, SEO, page sections; no leads, no users
--   sales              → leads + notes; read-only on content
-- Lead intake and page-view counting run server-side with the service role,
-- which bypasses RLS; there is deliberately no anon INSERT policy on leads.
-- ════════════════════════════════════════════════════════════════════════════

alter table public.profiles                 enable row level security;
alter table public.media                    enable row level security;
alter table public.categories               enable row level security;
alter table public.technologies             enable row level security;
alter table public.industries               enable row level security;
alter table public.case_studies             enable row level security;
alter table public.case_study_technologies  enable row level security;
alter table public.case_study_media         enable row level security;
alter table public.websites                 enable row level security;
alter table public.website_categories       enable row level security;
alter table public.website_technologies     enable row level security;
alter table public.website_media            enable row level security;
alter table public.posts                    enable row level security;
alter table public.faqs                     enable row level security;
alter table public.page_sections            enable row level security;
alter table public.seo_entries              enable row level security;
alter table public.site_settings            enable row level security;
alter table public.leads                    enable row level security;
alter table public.lead_notes               enable row level security;
alter table public.page_views_daily         enable row level security;
alter table public.audit_log                enable row level security;

-- Helper predicates ---------------------------------------------------------
create or replace function public.is_staff() returns boolean
language sql stable as $$ select public.has_role(array['owner','admin','editor','sales']::public.app_role[]) $$;

create or replace function public.can_edit_content() returns boolean
language sql stable as $$ select public.has_role(array['owner','admin','editor']::public.app_role[]) $$;

create or replace function public.can_manage_leads() returns boolean
language sql stable as $$ select public.has_role(array['owner','admin','sales']::public.app_role[]) $$;

create or replace function public.is_live(s public.content_status, published timestamptz) returns boolean
language sql immutable as $$ select s = 'published' and published is not null and published <= now() $$;

-- profiles ------------------------------------------------------------------
create policy profiles_self_or_staff_read on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_staff());
create policy profiles_self_update_name on public.profiles
  for update to authenticated using (id = auth.uid())
  with check (id = auth.uid() and role is not distinct from public.current_app_role());
create policy profiles_owner_manage on public.profiles
  for all to authenticated
  using (public.has_role(array['owner']::public.app_role[]))
  with check (public.has_role(array['owner']::public.app_role[]));

-- Public, fully readable reference tables ----------------------------------
create policy media_public_read        on public.media        for select using (true);
create policy categories_public_read   on public.categories   for select using (true);
create policy technologies_public_read on public.technologies for select using (true);
create policy industries_public_read   on public.industries   for select using (true);
create policy seo_public_read          on public.seo_entries  for select using (true);
create policy settings_public_read     on public.site_settings for select using (true);
create policy sections_public_read     on public.page_sections for select using (true);

create policy media_edit        on public.media        for all to authenticated using (public.can_edit_content()) with check (public.can_edit_content());
create policy categories_edit   on public.categories   for all to authenticated using (public.can_edit_content()) with check (public.can_edit_content());
create policy technologies_edit on public.technologies for all to authenticated using (public.can_edit_content()) with check (public.can_edit_content());
create policy industries_edit   on public.industries   for all to authenticated using (public.can_edit_content()) with check (public.can_edit_content());
create policy seo_edit          on public.seo_entries  for all to authenticated using (public.can_edit_content()) with check (public.can_edit_content());
create policy sections_edit     on public.page_sections for all to authenticated using (public.can_edit_content()) with check (public.can_edit_content());
create policy settings_edit     on public.site_settings for update to authenticated
  using (public.has_role(array['owner','admin']::public.app_role[]))
  with check (public.has_role(array['owner','admin']::public.app_role[]));

-- Publishable content ------------------------------------------------------
create policy case_studies_public_read on public.case_studies
  for select using (public.is_live(status, published_at) or public.is_staff());
create policy case_studies_edit on public.case_studies
  for all to authenticated using (public.can_edit_content()) with check (public.can_edit_content());

create policy websites_public_read on public.websites
  for select using (public.is_live(status, published_at) or public.is_staff());
create policy websites_edit on public.websites
  for all to authenticated using (public.can_edit_content()) with check (public.can_edit_content());

create policy posts_public_read on public.posts
  for select using (public.is_live(status, published_at) or public.is_staff());
create policy posts_edit on public.posts
  for all to authenticated using (public.can_edit_content()) with check (public.can_edit_content());

create policy faqs_public_read on public.faqs
  for select using (published or public.is_staff());
create policy faqs_edit on public.faqs
  for all to authenticated using (public.can_edit_content()) with check (public.can_edit_content());

-- Join tables follow their parent's visibility
create policy cst_read on public.case_study_technologies for select using (
  exists (select 1 from public.case_studies c where c.id = case_study_id
          and (public.is_live(c.status, c.published_at) or public.is_staff())));
create policy cst_edit on public.case_study_technologies for all to authenticated
  using (public.can_edit_content()) with check (public.can_edit_content());

create policy csm_read on public.case_study_media for select using (
  exists (select 1 from public.case_studies c where c.id = case_study_id
          and (public.is_live(c.status, c.published_at) or public.is_staff())));
create policy csm_edit on public.case_study_media for all to authenticated
  using (public.can_edit_content()) with check (public.can_edit_content());

create policy wc_read on public.website_categories for select using (
  exists (select 1 from public.websites w where w.id = website_id
          and (public.is_live(w.status, w.published_at) or public.is_staff())));
create policy wc_edit on public.website_categories for all to authenticated
  using (public.can_edit_content()) with check (public.can_edit_content());

create policy wt_read on public.website_technologies for select using (
  exists (select 1 from public.websites w where w.id = website_id
          and (public.is_live(w.status, w.published_at) or public.is_staff())));
create policy wt_edit on public.website_technologies for all to authenticated
  using (public.can_edit_content()) with check (public.can_edit_content());

create policy wm_read on public.website_media for select using (
  exists (select 1 from public.websites w where w.id = website_id
          and (public.is_live(w.status, w.published_at) or public.is_staff())));
create policy wm_edit on public.website_media for all to authenticated
  using (public.can_edit_content()) with check (public.can_edit_content());

-- Leads: staff with lead access only. No anon policies at all. ---------------
create policy leads_read   on public.leads for select to authenticated using (public.can_manage_leads());
create policy leads_update on public.leads for update to authenticated
  using (public.can_manage_leads()) with check (public.can_manage_leads());
create policy leads_delete on public.leads for delete to authenticated
  using (public.has_role(array['owner','admin']::public.app_role[]));

create policy lead_notes_read on public.lead_notes for select to authenticated using (public.can_manage_leads());
create policy lead_notes_insert on public.lead_notes for insert to authenticated
  with check (public.can_manage_leads() and author_id = auth.uid());
create policy lead_notes_delete on public.lead_notes for delete to authenticated
  using (author_id = auth.uid() or public.has_role(array['owner','admin']::public.app_role[]));

-- Analytics + audit -----------------------------------------------------------
create policy page_views_staff_read on public.page_views_daily for select to authenticated using (public.is_staff());

create policy audit_read on public.audit_log for select to authenticated
  using (public.has_role(array['owner','admin']::public.app_role[]));
create policy audit_insert on public.audit_log for insert to authenticated
  with check (public.is_staff() and actor_id = auth.uid());
