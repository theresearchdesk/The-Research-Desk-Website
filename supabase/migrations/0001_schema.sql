-- ════════════════════════════════════════════════════════════════════════════
-- The Research Desk — website CMS schema
-- Postgres 15+ / Supabase. Run in order: 0001_schema → 0002_policies → 0003_storage.
-- ════════════════════════════════════════════════════════════════════════════

create extension if not exists "pgcrypto";
create extension if not exists "citext";

-- ── Enums ───────────────────────────────────────────────────────────────────
do $$ begin
  create type public.app_role as enum ('owner', 'admin', 'editor', 'sales');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.content_status as enum ('draft', 'published', 'archived');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.lead_status as enum ('new', 'contacted', 'qualified', 'proposal', 'won', 'lost', 'spam');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.taxonomy_kind as enum ('work', 'website', 'blog');
exception when duplicate_object then null; end $$;

-- ── Shared trigger: updated_at ─────────────────────────────────────────────
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- ── Staff profiles (1:1 with auth.users) ───────────────────────────────────
-- role is NULL until an owner assigns one. A user without a role has no access,
-- so enabling public sign-ups by mistake never grants admin rights.
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       citext not null unique,
  full_name   text,
  role        public.app_role,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

create or replace function public.handle_new_auth_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', null),
    nullif(new.raw_app_meta_data ->> 'trd_role', '')::public.app_role
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_auth_user();

-- Role helpers used by every policy. SECURITY DEFINER so policies on profiles
-- itself do not recurse.
create or replace function public.current_app_role()
returns public.app_role language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.has_role(roles public.app_role[])
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select role = any(roles) from public.profiles where id = auth.uid()), false)
$$;

-- ── Media library ──────────────────────────────────────────────────────────
create table if not exists public.media (
  id           uuid primary key default gen_random_uuid(),
  bucket       text not null default 'media',
  path         text not null unique,
  mime_type    text not null,
  size_bytes   integer not null check (size_bytes >= 0),
  width        integer,
  height       integer,
  alt          text not null default '',
  caption      text,
  created_by   uuid references public.profiles (id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create trigger media_touch before update on public.media
  for each row execute function public.touch_updated_at();

-- ── Taxonomies ─────────────────────────────────────────────────────────────
create table if not exists public.categories (
  id          uuid primary key default gen_random_uuid(),
  kind        public.taxonomy_kind not null,
  name        text not null,
  slug        text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  unique (kind, slug)
);

create table if not exists public.technologies (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  tech_group  text not null default 'other'
              check (tech_group in ('frontend','backend','data','automation','ai','infrastructure','mobile','other')),
  website     text,
  created_at  timestamptz not null default now()
);

create table if not exists public.industries (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  created_at  timestamptz not null default now()
);

-- ── Case studies ───────────────────────────────────────────────────────────
create table if not exists public.case_studies (
  id                     uuid primary key default gen_random_uuid(),
  slug                   text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title                  text not null,
  client_name            text,
  client_confidential    boolean not null default false,
  industry_id            uuid references public.industries (id) on delete set null,
  category_id            uuid references public.categories (id) on delete set null,
  year                   smallint check (year between 2015 and 2100),
  duration               text,
  engagement             text,
  summary                text not null default '',
  problem_md             text not null default '',
  process_md             text not null default '',
  solution_md            text not null default '',
  architecture_md        text not null default '',
  outcome_md             text not null default '',
  -- Only verifiable figures: [{ "label": "...", "value": "...", "context": "..." }]
  metrics                jsonb not null default '[]'::jsonb check (jsonb_typeof(metrics) = 'array'),
  service_slugs          text[] not null default '{}',
  live_url               text,
  cover_media_id         uuid references public.media (id) on delete set null,
  architecture_media_id  uuid references public.media (id) on delete set null,
  status                 public.content_status not null default 'draft',
  featured               boolean not null default false,
  sort_order             integer not null default 0,
  seo_title              text,
  seo_description        text,
  og_media_id            uuid references public.media (id) on delete set null,
  published_at           timestamptz,
  created_by             uuid references public.profiles (id) on delete set null,
  updated_by             uuid references public.profiles (id) on delete set null,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now()
);
create index if not exists case_studies_public_idx on public.case_studies (status, featured, sort_order);
create trigger case_studies_touch before update on public.case_studies
  for each row execute function public.touch_updated_at();

create table if not exists public.case_study_technologies (
  case_study_id  uuid not null references public.case_studies (id) on delete cascade,
  technology_id  uuid not null references public.technologies (id) on delete cascade,
  primary key (case_study_id, technology_id)
);

create table if not exists public.case_study_media (
  id             uuid primary key default gen_random_uuid(),
  case_study_id  uuid not null references public.case_studies (id) on delete cascade,
  media_id       uuid not null references public.media (id) on delete cascade,
  caption        text,
  sort_order     integer not null default 0
);
create index if not exists case_study_media_idx on public.case_study_media (case_study_id, sort_order);

-- ── Website showcase ───────────────────────────────────────────────────────
create table if not exists public.websites (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name             text not null,
  url              text,
  client_name      text,
  industry_id      uuid references public.industries (id) on delete set null,
  summary          text not null default '',
  description_md   text not null default '',
  scope            text[] not null default '{}',
  launched_on      date,
  cover_media_id   uuid references public.media (id) on delete set null,
  mobile_media_id  uuid references public.media (id) on delete set null,
  case_study_id    uuid references public.case_studies (id) on delete set null,
  status           public.content_status not null default 'draft',
  featured         boolean not null default false,
  sort_order       integer not null default 0,
  seo_title        text,
  seo_description  text,
  published_at     timestamptz,
  created_by       uuid references public.profiles (id) on delete set null,
  updated_by       uuid references public.profiles (id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index if not exists websites_public_idx on public.websites (status, featured, sort_order);
create trigger websites_touch before update on public.websites
  for each row execute function public.touch_updated_at();

create table if not exists public.website_categories (
  website_id   uuid not null references public.websites (id) on delete cascade,
  category_id  uuid not null references public.categories (id) on delete cascade,
  primary key (website_id, category_id)
);

create table if not exists public.website_technologies (
  website_id     uuid not null references public.websites (id) on delete cascade,
  technology_id  uuid not null references public.technologies (id) on delete cascade,
  primary key (website_id, technology_id)
);

create table if not exists public.website_media (
  id          uuid primary key default gen_random_uuid(),
  website_id  uuid not null references public.websites (id) on delete cascade,
  media_id    uuid not null references public.media (id) on delete cascade,
  device      text not null default 'desktop' check (device in ('desktop','mobile','detail')),
  caption     text,
  sort_order  integer not null default 0
);
create index if not exists website_media_idx on public.website_media (website_id, sort_order);

-- ── Blog ───────────────────────────────────────────────────────────────────
create table if not exists public.posts (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title            text not null,
  excerpt          text not null default '',
  body_md          text not null default '',
  cover_media_id   uuid references public.media (id) on delete set null,
  category_id      uuid references public.categories (id) on delete set null,
  tags             text[] not null default '{}',
  author_id        uuid references public.profiles (id) on delete set null,
  author_name      text,
  status           public.content_status not null default 'draft',
  featured         boolean not null default false,
  seo_title        text,
  seo_description  text,
  published_at     timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index if not exists posts_public_idx on public.posts (status, published_at desc);
create trigger posts_touch before update on public.posts
  for each row execute function public.touch_updated_at();

-- ── FAQs (scoped: 'home', 'contact', 'partner', 'academic', 'service:<slug>') ─
create table if not exists public.faqs (
  id          uuid primary key default gen_random_uuid(),
  scope       text not null,
  question    text not null,
  answer_md   text not null,
  sort_order  integer not null default 0,
  published   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists faqs_scope_idx on public.faqs (scope, sort_order);
create trigger faqs_touch before update on public.faqs
  for each row execute function public.touch_updated_at();

-- ── Page builder controls ──────────────────────────────────────────────────
-- One row per section of a composed page. The frontend renders sections in
-- sort_order, skips disabled ones and merges `content` over code defaults.
create table if not exists public.page_sections (
  id           uuid primary key default gen_random_uuid(),
  page         text not null,
  section_key  text not null,
  enabled      boolean not null default true,
  sort_order   integer not null default 0,
  content      jsonb not null default '{}'::jsonb check (jsonb_typeof(content) = 'object'),
  updated_at   timestamptz not null default now(),
  unique (page, section_key)
);
create trigger page_sections_touch before update on public.page_sections
  for each row execute function public.touch_updated_at();

-- ── Per-path SEO overrides ─────────────────────────────────────────────────
create table if not exists public.seo_entries (
  path         text primary key check (path ~ '^/'),
  title        text,
  description  text,
  og_media_id  uuid references public.media (id) on delete set null,
  canonical    text,
  noindex      boolean not null default false,
  updated_at   timestamptz not null default now()
);
create trigger seo_entries_touch before update on public.seo_entries
  for each row execute function public.touch_updated_at();

-- ── Site settings (singleton) ──────────────────────────────────────────────
create table if not exists public.site_settings (
  id                   smallint primary key default 1 check (id = 1),
  data                 jsonb not null default '{}'::jsonb,
  logo_media_id        uuid references public.media (id) on delete set null,
  default_og_media_id  uuid references public.media (id) on delete set null,
  updated_at           timestamptz not null default now()
);
insert into public.site_settings (id) values (1) on conflict do nothing;
create trigger site_settings_touch before update on public.site_settings
  for each row execute function public.touch_updated_at();

-- ── Leads (contact + partner forms) ────────────────────────────────────────
create table if not exists public.leads (
  id                 uuid primary key default gen_random_uuid(),
  form               text not null default 'contact' check (form in ('contact','partner')),
  status             public.lead_status not null default 'new',
  name               text not null,
  email              citext not null,
  company            text,
  phone              text,
  country            text,
  service            text,
  budget             text,
  timeline           text,
  message            text not null,
  source_path        text,
  referrer           text,
  utm                jsonb not null default '{}'::jsonb,
  ip_hash            text,
  user_agent         text,
  assigned_to        uuid references public.profiles (id) on delete set null,
  last_contacted_at  timestamptz,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create index if not exists leads_status_idx on public.leads (status, created_at desc);
create index if not exists leads_ip_idx on public.leads (ip_hash, created_at desc);
create trigger leads_touch before update on public.leads
  for each row execute function public.touch_updated_at();

create table if not exists public.lead_notes (
  id          uuid primary key default gen_random_uuid(),
  lead_id     uuid not null references public.leads (id) on delete cascade,
  author_id   uuid references public.profiles (id) on delete set null,
  body        text not null,
  created_at  timestamptz not null default now()
);
create index if not exists lead_notes_idx on public.lead_notes (lead_id, created_at);

-- ── First-party, cookieless page-view counts (aggregated per day) ─────────
create table if not exists public.page_views_daily (
  day    date not null,
  path   text not null,
  views  integer not null default 0,
  primary key (day, path)
);

create or replace function public.record_page_view(p_path text)
returns void language sql security definer set search_path = public as $$
  insert into public.page_views_daily (day, path, views)
  values ((now() at time zone 'utc')::date, left(p_path, 300), 1)
  on conflict (day, path) do update set views = page_views_daily.views + 1
$$;
revoke all on function public.record_page_view(text) from public, anon, authenticated;

-- ── Audit log ──────────────────────────────────────────────────────────────
create table if not exists public.audit_log (
  id          bigint generated always as identity primary key,
  actor_id    uuid references public.profiles (id) on delete set null,
  action      text not null,
  entity      text not null,
  entity_id   text,
  detail      jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
create index if not exists audit_log_created_idx on public.audit_log (created_at desc);
