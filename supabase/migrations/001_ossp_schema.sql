-- =============================================================================
-- Ofentse Seshabela Studio and Projects (OSSP)
-- Complete PostgreSQL Schema, RLS Policies, Storage Buckets, and RPC Functions
-- CIPC Reg: 2025/310963/07 | 101 Plein Street, Cape Town, 8000
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. TABLES
-- -----------------------------------------------------------------------------

create table if not exists public.catalogue_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null check (category in ('artwork', 'merchandise', 'product')),
  artist_name text not null default 'Ofentse Seshabela',
  price_zar numeric(12,2) not null check (price_zar >= 0),
  medium text not null default '',
  dimensions text not null default '',
  year text not null default '',
  edition text not null default 'Unique work',
  description text not null default '',
  image_url text not null default '',
  status text not null default 'available' check (status in ('available', 'sold', 'reserved')),
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.exhibitions (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  subtitle text not null default '',
  status text not null default 'past' check (status in ('current', 'upcoming', 'past')),
  date_label text not null default '',
  start_date date,
  end_date date,
  venue text not null default '101 Plein Street, Cape Town',
  curator text not null default 'Ofentse Seshabela',
  overview text not null default '',
  participating_artists text[] not null default '{}',
  banner_url text not null default '',
  gallery_urls text[] not null default '{}',
  youtube_url text not null default '',
  archive_links jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  programme text not null default 'UMphakathi – Artist Development Programme',
  sequence_number integer not null default 1,
  title text not null,
  facilitator text not null,
  discipline text not null default '',
  date_label text not null default '',
  venue text not null default 'Peter Clarke Art Centre, Newlands, Cape Town',
  summary text not null default '',
  facilitator_notes text not null default '',
  cover_url text not null default '',
  gallery_urls text[] not null default '{}',
  archive_url text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.artists (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null default 'Featured Artist & Facilitator',
  disciplines text[] not null default '{}',
  bio text not null default '',
  portrait_url text not null default '',
  instagram_url text not null default '',
  featured boolean not null default false,
  sort_order integer not null default 10,
  created_at timestamptz not null default now()
);

create table if not exists public.artist_submissions (
  id uuid primary key default gen_random_uuid(),
  artist_name text not null,
  artist_email text not null,
  artist_phone text not null default '',
  artwork_title text not null,
  medium_dimensions text not null default '',
  proposed_price_zar numeric(12,2) not null default 0,
  description text not null default '',
  submission_method text not null default 'digital' check (submission_method in ('digital', 'physical')),
  artwork_file_url text not null default '',
  preferred_dropoff_date text not null default '',
  dropoff_notes text not null default '',
  review_status text not null default 'pending' check (review_status in ('pending', 'approved', 'published', 'declined')),
  published_catalogue_item_id uuid references public.catalogue_items(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.channel_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  full_name text not null default '',
  source text not null default 'website',
  is_subscribed boolean not null default true,
  unsubscribe_token uuid not null unique default gen_random_uuid(),
  subscribed_at timestamptz not null default now(),
  unsubscribed_at timestamptz
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_reference text not null unique,
  catalogue_item_id uuid references public.catalogue_items(id) on delete set null,
  item_title text not null,
  item_type text not null check (item_type in ('artwork', 'merchandise', 'product')),
  artist_name text not null default '',
  amount_zar numeric(12,2) not null,
  buyer_name text not null,
  buyer_email text not null,
  buyer_phone text not null,
  delivery_method text not null check (delivery_method in ('studio_collection', 'nationwide_courier')),
  shipping_address text not null default '',
  payment_gateway text not null default 'payfast',
  payment_reference text not null default '',
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  fulfillment_status text not null default 'unfulfilled' check (fulfillment_status in ('unfulfilled', 'ready_for_collection', 'shipped', 'collected')),
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 2. UPDATED_AT TRIGGERS
-- -----------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_catalogue_items_updated on public.catalogue_items;
create trigger trg_catalogue_items_updated before update on public.catalogue_items
  for each row execute function public.set_updated_at();

drop trigger if exists trg_exhibitions_updated on public.exhibitions;
create trigger trg_exhibitions_updated before update on public.exhibitions
  for each row execute function public.set_updated_at();

drop trigger if exists trg_projects_updated on public.projects;
create trigger trg_projects_updated before update on public.projects
  for each row execute function public.set_updated_at();

drop trigger if exists trg_artist_submissions_updated on public.artist_submissions;
create trigger trg_artist_submissions_updated before update on public.artist_submissions
  for each row execute function public.set_updated_at();

drop trigger if exists trg_orders_updated on public.orders;
create trigger trg_orders_updated before update on public.orders
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 3. SECURE PUBLIC RPC HELPERS (CHANNEL SUBSCRIBE, UNSUBSCRIBE, ORDER PAYMENT)
-- -----------------------------------------------------------------------------

create or replace function public.subscribe_to_channel(
  p_email text,
  p_full_name text default '',
  p_source text default 'website'
)
returns table (
  id uuid,
  email text,
  full_name text,
  is_subscribed boolean,
  unsubscribe_token uuid
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_clean_email text := lower(trim(p_email));
begin
  return query
  insert into public.channel_subscribers (email, full_name, source, is_subscribed, subscribed_at, unsubscribed_at)
  values (v_clean_email, coalesce(trim(p_full_name), ''), coalesce(p_source, 'website'), true, now(), null)
  on conflict (email) do update
    set is_subscribed = true,
        full_name = case when length(trim(excluded.full_name)) > 0 then excluded.full_name else channel_subscribers.full_name end,
        unsubscribed_at = null,
        subscribed_at = now()
  returning channel_subscribers.id, channel_subscribers.email, channel_subscribers.full_name, channel_subscribers.is_subscribed, channel_subscribers.unsubscribe_token;
end;
$$;

create or replace function public.unsubscribe_by_token(p_token uuid)
returns table (
  email text,
  is_subscribed boolean,
  unsubscribed_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
begin
  return query
  update public.channel_subscribers
  set is_subscribed = false,
      unsubscribed_at = now()
  where unsubscribe_token = p_token
  returning channel_subscribers.email, channel_subscribers.is_subscribed, channel_subscribers.unsubscribed_at;
end;
$$;

create or replace function public.resubscribe_by_token(p_token uuid)
returns table (
  email text,
  is_subscribed boolean
)
language plpgsql
security definer
set search_path = public
as $$
begin
  return query
  update public.channel_subscribers
  set is_subscribed = true,
      unsubscribed_at = null,
      subscribed_at = now()
  where unsubscribe_token = p_token
  returning channel_subscribers.email, channel_subscribers.is_subscribed;
end;
$$;

create or replace function public.confirm_order_payment(
  p_order_id uuid,
  p_payment_reference text default ''
)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders;
begin
  update public.orders
  set payment_status = 'paid',
      payment_reference = coalesce(nullif(p_payment_reference, ''), payment_reference),
      paid_at = now()
  where id = p_order_id
  returning * into v_order;

  if v_order.id is not null and v_order.item_type = 'artwork' and v_order.catalogue_item_id is not null then
    update public.catalogue_items
    set status = 'sold'
    where id = v_order.catalogue_item_id;
  end if;

  return v_order;
end;
$$;

-- -----------------------------------------------------------------------------
-- 4. ROW LEVEL SECURITY (RLS)
-- -----------------------------------------------------------------------------

alter table public.catalogue_items enable row level security;
alter table public.exhibitions enable row level security;
alter table public.projects enable row level security;
alter table public.artists enable row level security;
alter table public.artist_submissions enable row level security;
alter table public.channel_subscribers enable row level security;
alter table public.orders enable row level security;

-- Public read access for storefront / gallery content
create policy "Public read catalogue_items" on public.catalogue_items for select using (true);
create policy "Admin manage catalogue_items" on public.catalogue_items for all to authenticated using (true) with check (true);

create policy "Public read exhibitions" on public.exhibitions for select using (true);
create policy "Admin manage exhibitions" on public.exhibitions for all to authenticated using (true) with check (true);

create policy "Public read projects" on public.projects for select using (true);
create policy "Admin manage projects" on public.projects for all to authenticated using (true) with check (true);

create policy "Public read artists" on public.artists for select using (true);
create policy "Admin manage artists" on public.artists for all to authenticated using (true) with check (true);

-- Artist submissions: anyone can submit, authenticated gallery owners can view/update/delete
create policy "Public insert artist_submissions" on public.artist_submissions for insert with check (true);
create policy "Admin manage artist_submissions" on public.artist_submissions for all to authenticated using (true) with check (true);

-- Channel subscribers: managed via RPC for public subscribe/unsubscribe, full access for authenticated admins
create policy "Public insert channel_subscribers" on public.channel_subscribers for insert with check (true);
create policy "Admin manage channel_subscribers" on public.channel_subscribers for all to authenticated using (true) with check (true);

-- Orders: public can create pending orders, authenticated admins can manage all orders
create policy "Public insert orders" on public.orders for insert with check (payment_status = 'pending');
create policy "Admin manage orders" on public.orders for all to authenticated using (true) with check (true);

-- -----------------------------------------------------------------------------
-- 5. STORAGE BUCKETS & POLICIES
-- -----------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values
  ('studio-media', 'studio-media', true),
  ('artist-submissions', 'artist-submissions', true),
  ('brand-assets', 'brand-assets', true)
on conflict (id) do nothing;

create policy "Public read studio-media" on storage.objects
  for select using (bucket_id = 'studio-media');
create policy "Admin write studio-media" on storage.objects
  for all to authenticated using (bucket_id = 'studio-media') with check (bucket_id = 'studio-media');

create policy "Public upload artist-submissions" on storage.objects
  for insert with check (bucket_id = 'artist-submissions');
create policy "Public read artist-submissions" on storage.objects
  for select using (bucket_id = 'artist-submissions');
create policy "Admin delete artist-submissions" on storage.objects
  for delete to authenticated using (bucket_id = 'artist-submissions');

create policy "Public read brand-assets" on storage.objects
  for select using (bucket_id = 'brand-assets');
create policy "Admin write brand-assets" on storage.objects
  for all to authenticated using (bucket_id = 'brand-assets') with check (bucket_id = 'brand-assets');
