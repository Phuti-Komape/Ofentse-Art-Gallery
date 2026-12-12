-- =============================================================================
-- Additive Migration: Artist Profile Slug, Section, Works & Catalogue PDF
-- Keeps existing public.artists table intact while adding optional fields.
-- =============================================================================

alter table public.artists
  add column if not exists slug text,
  add column if not exists section text not null default 'artist',
  add column if not exists catalogue_pdf_url text not null default '',
  add column if not exists works_urls text[] not null default '{}';

create unique index if not exists idx_artists_slug on public.artists (slug) where slug is not null;
