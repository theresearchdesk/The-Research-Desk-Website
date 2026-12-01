-- One-off content patch: removes "writer" wording from the TRD operations case study
-- and the client-portal article, so nothing on the site suggests TRD writes work for students.
-- Run once in the Supabase SQL editor. Safe to re-run (replacements are idempotent).
-- After running, open the case study and article in /admin-site and press Save to refresh the cache
-- (or wait for the hourly revalidation).

create or replace function pg_temp.trd_reword(t text) returns text language sql immutable as $$
  select case when t is null then null else
  replace(replace(replace(replace(replace(replace(replace(replace(replace(
  replace(replace(replace(replace(replace(replace(replace(replace(replace(
    t,
    'Client, Writer & Admin Portals', 'Client, Team & Admin Portals'),
    'client, writer and admin portals', 'client, team and admin portals'),
    'writer, client and admin portals', 'team, client and admin portals'),
    'the writer, client or admin portal', 'the team, client or admin portal'),
    'clients, writers, deadlines', 'clients, specialists, deadlines'),
    'a specialist writer', 'an assigned specialist'),
    'remind a writer', 'remind a team member'),
    'each writer''s own spreadsheet', 'each team member''s own spreadsheet'),
    'Writers receive', 'Team members receive'),
    'Each writer has', 'Each team member has'),
    'clients and writers', 'clients and team members'),
    'client and writer ledgers', 'client and team ledgers'),
    '**Writer Portal:** assigned work, submissions and revision threads', '**Team Portal:** assigned tasks, file hand-offs and revision threads'),
    'Writer Portal', 'Team Portal'),
    'writer performance panels', 'team workload panels'),
    'every client, writer and admin', 'every client, team member and admin'),
    'writer portal', 'team portal'),
    'writers', 'team members')
  end
$$;

update public.case_studies set
  title = pg_temp.trd_reword(title),
  summary = pg_temp.trd_reword(summary),
  seo_title = pg_temp.trd_reword(seo_title),
  seo_description = pg_temp.trd_reword(seo_description),
  problem_md = pg_temp.trd_reword(problem_md),
  process_md = pg_temp.trd_reword(process_md),
  solution_md = pg_temp.trd_reword(solution_md),
  architecture_md = pg_temp.trd_reword(architecture_md),
  outcome_md = pg_temp.trd_reword(outcome_md)
where slug = 'trd-operations-sheets-to-portals';

update public.posts set
  body_md = pg_temp.trd_reword(body_md),
  excerpt = pg_temp.trd_reword(excerpt)
where slug like 'what-a-client-portal-should%';

-- Check: both counts should be 0.
select
  (select count(*) from public.case_studies where concat_ws(' ', title, summary, seo_title, problem_md, process_md, solution_md, architecture_md, outcome_md) ~* '\mwriters?\M') as case_studies_with_writer,
  (select count(*) from public.posts where concat_ws(' ', title, excerpt, body_md) ~* '\mwriters?\M') as posts_with_writer;
