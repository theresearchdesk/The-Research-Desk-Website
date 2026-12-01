-- ════════════════════════════════════════════════════════════════════════════
-- 0004 · Security & privacy hardening (launch audit, September 2026)
-- Run once in the Supabase SQL Editor after 0001–0003. Safe to re-run.
-- ════════════════════════════════════════════════════════════════════════════

-- 1. Profiles: a signed-in user may change their own name, nothing else.
--    Previously any authenticated account could rewrite its own `email`, which
--    let it "claim" an address an owner was about to invite and receive that
--    role. Role changes remain owner-only through RLS (profiles_owner_manage).
revoke update on public.profiles from authenticated;
grant update (full_name, role) on public.profiles to authenticated;

-- 2. Private settings: lead-notification recipients are not public.
--    site_settings.data is readable by anyone (the public site needs it), so the
--    recipient list moves to its own column that only the server can read.
alter table public.site_settings add column if not exists notify_emails text[] not null default '{}';
update public.site_settings
   set notify_emails = coalesce(
         (select array_agg(value) from jsonb_array_elements_text(coalesce(data->'forms'->'notifyEmails', '[]'::jsonb))),
         '{}'),
       data = data #- '{forms,notifyEmails}'
 where id = 1 and data->'forms' ? 'notifyEmails';
revoke select, update on public.site_settings from anon, authenticated;
grant select (id, data, logo_media_id, default_og_media_id, updated_at) on public.site_settings to anon, authenticated;
grant update (data, logo_media_id, default_og_media_id, notify_emails) on public.site_settings to authenticated;

-- 3. Lead notes: bounded length.
do $$ begin
  alter table public.lead_notes add constraint lead_notes_body_length check (char_length(body) <= 5000);
exception when duplicate_object then null; end $$;

-- 4. Enquiry rate limit enforced in the database as well as the app:
--    at most 5 enquiries per (hashed) network per hour.
create index if not exists leads_ip_hash_created_idx on public.leads (ip_hash, created_at desc) where ip_hash is not null;
create or replace function public.leads_rate_limit() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.ip_hash is not null and (
    select count(*) from public.leads
     where ip_hash = new.ip_hash and created_at > now() - interval '1 hour'
  ) >= 5 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists leads_rate_limit on public.leads;
create trigger leads_rate_limit before insert on public.leads
  for each row execute function public.leads_rate_limit();

-- 5. Retention, as stated in the Privacy Policy:
--    · network hash and browser string removed from enquiries after 30 days
--    · enquiries that did not become projects deleted after 24 months
--    · daily page-view counts kept for 25 months
create or replace function public.purge_personal_data() returns void
language sql security definer set search_path = public as $$
  update public.leads set ip_hash = null, user_agent = null
   where created_at < now() - interval '30 days' and (ip_hash is not null or user_agent is not null);
  delete from public.leads
   where status <> 'won' and created_at < now() - interval '24 months';
  delete from public.page_views_daily
   where day < (now() - interval '25 months')::date;
$$;
revoke all on function public.purge_personal_data() from public, anon, authenticated;

-- Schedule it daily with pg_cron when available (Supabase: Database → Extensions → pg_cron).
do $$
begin
  create extension if not exists pg_cron;
  perform cron.unschedule(jobid) from cron.job where jobname = 'trd-purge-personal-data';
  perform cron.schedule('trd-purge-personal-data', '17 3 * * *', 'select public.purge_personal_data()');
exception when others then
  raise notice 'pg_cron is not available (%). Enable it and re-run this block, or run select public.purge_personal_data() monthly.', sqlerrm;
end $$;

-- Apply the 30-day rule to existing rows now.
select public.purge_personal_data();

-- 6. Media: no SVG uploads (SVG can carry script). PNG/JPEG/WebP/AVIF/GIF/PDF only.
update storage.buckets
   set allowed_mime_types = array['image/png','image/jpeg','image/webp','image/avif','image/gif','application/pdf']
 where id = 'media';
