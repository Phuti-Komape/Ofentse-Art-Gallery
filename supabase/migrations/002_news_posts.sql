-- =============================================================================
-- Additive Migration: public.news_posts
-- Stores Open Calls for Artists, Job Opportunities, and Studio News posters
-- =============================================================================

create table if not exists public.news_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'open_call' check (category in ('open_call', 'job_opportunity', 'studio_news')),
  summary text not null default '',
  details text not null default '',
  poster_url text not null default '',
  secondary_poster_url text not null default '',
  application_url text not null default '',
  opens_label text not null default '',
  deadline_label text not null default '',
  location text not null default 'Cape Town',
  published boolean not null default true,
  sort_order integer not null default 10,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_news_posts_updated on public.news_posts;
create trigger trg_news_posts_updated before update on public.news_posts
  for each row execute function public.set_updated_at();

alter table public.news_posts enable row level security;

create policy "Public read news_posts" on public.news_posts
  for select using (published = true);

create policy "Admin manage news_posts" on public.news_posts
  for all to authenticated using (true) with check (true);
