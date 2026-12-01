-- ════════════════════════════════════════════════════════════════════════════
-- Reference taxonomies (optional). These are tags, not content: nothing here is
-- published or shown on the site until a case study, website or post uses it.
-- Edit freely in Admin → Taxonomies. Safe to re-run.
-- ════════════════════════════════════════════════════════════════════════════

insert into public.categories (kind, name, slug, sort_order) values
  ('work', 'Automation systems',    'automation-systems',   10),
  ('work', 'Internal systems',      'internal-systems',     20),
  ('work', 'Client & team portals', 'portals',              30),
  ('work', 'Dashboards & reporting','dashboards',           40),
  ('work', 'SaaS platforms',        'saas',                 50),
  ('work', 'Websites',              'websites',             60),
  ('website', 'Company website',    'company-website',      10),
  ('website', 'E-commerce',         'ecommerce',            20),
  ('website', 'Web platform',       'web-platform',         30),
  ('website', 'Landing page',       'landing-page',         40),
  ('blog', 'Google Workspace automation', 'google-workspace-automation', 10),
  ('blog', 'Business process automation', 'business-process-automation', 20),
  ('blog', 'Software & web',        'software-and-web',     30),
  ('blog', 'Research methods',      'research-methods',     40)
on conflict (kind, slug) do nothing;

insert into public.technologies (name, slug, tech_group) values
  ('Google Apps Script', 'google-apps-script', 'automation'),
  ('Google Sheets',      'google-sheets',      'automation'),
  ('Looker Studio',      'looker-studio',      'data'),
  ('n8n',                'n8n',                'automation'),
  ('Make',               'make',               'automation'),
  ('Zapier',             'zapier',             'automation'),
  ('Next.js',            'nextjs',             'frontend'),
  ('React',              'react',              'frontend'),
  ('TypeScript',         'typescript',         'frontend'),
  ('Tailwind CSS',       'tailwind-css',       'frontend'),
  ('Supabase',           'supabase',           'backend'),
  ('PostgreSQL',         'postgresql',         'data'),
  ('Node.js',            'nodejs',             'backend'),
  ('Vercel',             'vercel',             'infrastructure'),
  ('Stripe',             'stripe',             'backend'),
  ('WhatsApp Business API', 'whatsapp-business-api', 'backend'),
  ('OpenAI API',         'openai-api',         'ai'),
  ('Anthropic API',      'anthropic-api',      'ai'),
  ('.NET / Avalonia',    'dotnet-avalonia',    'other')
on conflict (slug) do nothing;

insert into public.industries (name, slug) values
  ('Insurance', 'insurance'),
  ('Cleaning & facility services', 'cleaning-services'),
  ('IT services', 'it-services'),
  ('Retail & e-commerce', 'retail-ecommerce'),
  ('Manufacturing & export', 'manufacturing-export'),
  ('Travel', 'travel'),
  ('Professional services', 'professional-services'),
  ('Education & research', 'education-research'),
  ('Events', 'events')
on conflict (slug) do nothing;
