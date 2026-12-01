# theresearchdesks.com

Website and CMS for **The Research Desk**: automation, software and web systems, with research & academic support as a secondary practice.

- Strategy, IA, design system, SEO and schema rationale: [`docs/STRATEGY.md`](docs/STRATEGY.md)
- Stack: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Supabase (Postgres, Auth, Storage)

## 1. Set up Supabase

1. Create a Supabase project (region close to your main audience; `eu-west-2` London is a good default).
2. In **SQL Editor**, run in order:
   - `supabase/migrations/0001_schema.sql`
   - `supabase/migrations/0002_policies.sql`
   - `supabase/migrations/0003_storage.sql`
   - `supabase/migrations/0004_hardening.sql` (security and privacy hardening; also schedules data retention with pg_cron, so enable **Database → Extensions → pg_cron** first)
   - optional: `supabase/seed.sql` (reference categories, technologies and industries; no content)
3. **Authentication → Providers → Email**: keep email enabled, **turn off "Allow new users to sign up"**. Staff are added by invitation only.
4. **Authentication → URL Configuration**: set Site URL to `https://www.theresearchdesks.com` and add `https://www.theresearchdesks.com/admin-site/auth/callback` (plus `http://localhost:3000/admin-site/auth/callback` for local work) to Redirect URLs.
5. Create the first owner: **Authentication → Users → Add user** (email + password, tick *Auto Confirm User*), then in SQL Editor run the following. It works whether the user was created before or after the migrations:

   ```sql
   insert into public.profiles (id, email, full_name, role)
   select id, email, 'Omer Farrukh', 'owner' from auth.users
   where email = 'omer@theresearchdesks.com'
   on conflict (id) do update set role = 'owner', full_name = excluded.full_name;
   ```

   Check it worked with `select email, role from public.profiles;`. You should see your email with `owner`. No row means the email doesn't match the user exactly.

   Everyone else is invited from **Admin → Users & roles**.

## 2. Configure environment

Copy `.env.example` to `.env.local` and fill in:

| Variable | Where from |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://www.theresearchdesks.com` |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Same page. Server-only; never expose it |
| `RESEND_API_KEY`, `LEAD_EMAIL_FROM` | Optional. Emails each new lead to the addresses in Admin → Settings |
| `IP_HASH_SALT` | 32+ random characters (`openssl rand -hex 32`). Keys the one-way network hash used to rate-limit forms |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Optional GA4 ID. Leave empty for no analytics cookies and no cookie banner; when set, GA loads only after consent |

## 3. Run

```bash
npm install
npm run dev        # http://localhost:3000, admin at /admin-site (uses Webpack; see note below)
npm run build && npm start
npm run typecheck && npm run lint
```

**Windows note:** if Windows Smart App Control / Application Control blocks Next.js's native compiler (`next-swc.win32-x64-msvc.node`), Turbopack can't run. `npm run dev` and `npm run build:local` therefore use Webpack, which works with the fallback compiler. Vercel builds use the default `npm run build` (Turbopack) and are unaffected.

The public site builds and runs without Supabase configured: CMS-driven sections (case studies, showcase, blog) hide or show an honest "in preparation" state.

## 4. Deploy (Vercel)

1. Import the repository in Vercel (framework preset: Next.js). Node 20.9+.
2. Add the environment variables above for Production (and Preview if wanted).
3. Add the domain `www.theresearchdesks.com` (redirect the apex to `www`).
4. Before switching DNS: set the real portal URLs in Admin → Settings → Portals, re-create the four existing blog posts with the same slugs, and review `docs/STRATEGY.md` §12.
5. After launch: submit `https://www.theresearchdesks.com/sitemap.xml` in Google Search Console and Bing Webmaster Tools; spot-check a few old URLs (e.g. `/google-sheets-automation`, `/earn-with-us`) return 308 to the new pages.

## 5. How content works

| What | Where it lives |
|---|---|
| Service pages (15) and hub pages | Authored copy in `src/lib/services.ts` and the hub pages; SEO title/description overridable in Admin → SEO; extra FAQs via Admin → FAQs (`service:<slug>`) |
| Homepage sections | Admin → Page builder (order, visibility, copy); defaults in `src/lib/cms/sections.ts` |
| Case studies, websites, blog | Admin, with drafts, scheduling, featured flags and ordering |
| FAQs | Admin → FAQs per page; built-in defaults in `src/lib/cms/default-faqs.ts` until you copy and edit them |
| Company details, contact, portals, forms, logo, announcement bar | Admin → Settings; defaults in `src/lib/site.ts` |
| Leads | Admin → Leads (contact + partner forms), CSV export |

Every admin save invalidates the relevant cache tag, so changes appear on the live site on the next request. Pages also revalidate hourly, which is when scheduled items go live.

## 6. Security model

- `/admin-site` is guarded by `src/proxy.ts` (session), the admin layout and every server action (role), and Postgres row-level security (data). Roles: owner, admin, editor, sales (matrix in `docs/STRATEGY.md` §9.2). A signed-in account without a role has no access.
- The public site reads with the anon key and sees only published rows.
- Lead intake runs server-side with the service role: Zod validation, honeypot, minimum fill time, 5-per-hour limit per hashed IP. There is no anonymous insert policy on `leads`.
- Page views are counted per path per day with no cookies or identifiers.

## 7. Fonts

The original TRD typefaces: Geist (headings), Inter (text) and Geist Mono (labels), all SIL Open Font License 1.1, self-hosted from `src/fonts/`. They are subset to Latin and trimmed to the weights in use (Geist 500–700, Inter 400–600, Geist Mono 400–500) with `fonttools`:

```bash
pyftsubset in.woff2 --unicodes="U+0020-007E,U+00A0-00FF,U+2010-2015,U+2018-201F,U+2022,U+2026,U+2032-2033,U+2190-2193,U+20AC,U+2122,U+2212,U+2197" \
  --layout-features="kern,liga,calt,tnum,case,zero,cv11" --flavor=woff2 --no-hinting --desubroutinize --output-file=out.woff2
python -c "from fontTools.ttLib import TTFont; from fontTools.varLib import instancer as i; f=i.instantiateVariableFont(TTFont('out.woff2'),{'wght':(400,600)}); f.flavor='woff2'; f.save('out.woff2')"
```

## 8. Project structure

```
src/app/(site)/        public pages
src/app/admin-site/    login + CMS (panel routes under (panel)/)
src/app/api/pv/        page-view counter
src/components/site/   public UI
src/components/admin/  admin UI (server + client pieces)
src/lib/               services catalogue, SEO, markdown, CMS queries, admin helpers, Supabase clients
supabase/              migrations and optional seed
docs/STRATEGY.md       strategy, architecture and decisions
```

---

Built by The Research Desk · [theresearchdesks.com](https://www.theresearchdesks.com)
