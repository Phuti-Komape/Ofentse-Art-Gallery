import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import {
  SEED_ARTISTS,
  SEED_CATALOGUE,
  SEED_EXHIBITIONS,
  SEED_NEWS_POSTS,
  SEED_ORDERS,
  SEED_PROJECTS,
  SEED_SUBMISSIONS,
  SEED_SUBSCRIBERS,
} from '@/data/seedData';
import { generateOrderReference, getSiteOrigin } from '@/lib/utils';
import type {
  Artist,
  ArtistSubmission,
  CatalogueCategory,
  CatalogueItem,
  CatalogueStatus,
  ChannelSubscriber,
  DeliveryMethod,
  Exhibition,
  FulfillmentStatus,
  NewsPost,
  Order,
  StudioProject,
  SubmissionMethod,
} from '@/types/database';

// -----------------------------------------------------------------------------
// Strict PostgreSQL UUID validation & legacy localStorage cleanup
// -----------------------------------------------------------------------------

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUuid(id: string | null | undefined): boolean {
  return Boolean(id && UUID_REGEX.test(id.trim()));
}

const STORAGE_PREFIX = 'ossp_store_v12_uuid_';

// Scrub any stale legacy string-slug mock caches from previous versions
try {
  if (typeof localStorage !== 'undefined') {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (
        k &&
        (k.startsWith('ossp_store_v1_') ||
          k.startsWith('ossp_store_v2_') ||
          k.startsWith('ossp_store_v3_') ||
          k.startsWith('ossp_store_v4_') ||
          k.startsWith('ossp_store_v5_') ||
          k.startsWith('ossp_store_v6_') ||
          k.startsWith('ossp_store_v7_') ||
          k.startsWith('ossp_store_v8_') ||
          k.startsWith('ossp_store_v9_') ||
          k.startsWith('ossp_store_v10_') ||
          k.startsWith('ossp_store_v11_'))
      ) {
        localStorage.removeItem(k);
      }
    }
  }
} catch {
  // ignore storage errors
}

function readLocal<T extends { id?: string }>(key: string, seed: T[]): T[] {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) {
      const validSeed = seed.filter((item) => !item.id || isValidUuid(item.id));
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(validSeed));
      return [...validSeed];
    }
    const parsed = JSON.parse(raw) as T[];
    return parsed.filter((item) => !item.id || isValidUuid(item.id));
  } catch {
    return [...seed];
  }
}

function writeLocal<T>(key: string, items: T[]): void {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

function makeUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

// -----------------------------------------------------------------------------
// Storage Uploads (studio-media | artist-submissions | brand-assets)
// -----------------------------------------------------------------------------

export async function uploadStorageFile(
  bucket: 'studio-media' | 'artist-submissions' | 'brand-assets',
  file: File,
  folder = 'uploads'
): Promise<string> {
  if (supabase) {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `${folder}/${Date.now()}-${safeName}`;
    const { error } = await supabase.storage.from(bucket).upload(path, file, {
      cacheControl: '3600',
      upsert: false,
    });
    if (error) throw new Error(`Storage upload failed (${bucket}): ${error.message}`);
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  }
  return fileToDataUrl(file);
}

// -----------------------------------------------------------------------------
// Transactional Email Dispatch (send-studio-email with send-email fallback)
// -----------------------------------------------------------------------------

async function triggerEmailFunction(type: string, data: Record<string, unknown>): Promise<void> {
  if (!supabase) return;
  try {
    const first = await supabase.functions.invoke('send-studio-email', {
      body: { type, data },
    });
    if (!first.error) return;
  } catch {
    // fallback to send-email below
  }
  try {
    await supabase.functions.invoke('send-email', {
      body: { type, data },
    });
  } catch (err) {
    console.warn('[OSSP] Email edge function unavailable or unconfigured:', err);
  }
}

// -----------------------------------------------------------------------------
// CATALOGUE ITEMS (Artworks, Merchandise & Products) — Strictly Real Supabase Rows
// -----------------------------------------------------------------------------

export async function fetchCatalogueItems(): Promise<CatalogueItem[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('catalogue_items')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data && data.length > 0) {
        return (data as CatalogueItem[])
          .filter((item) => isValidUuid(item.id))
          .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
      }
    } catch (err) {
      console.warn('[OSSP] Falling back to studio preview catalogue:', err);
    }
  }
  return readLocal<CatalogueItem>('catalogue_items', SEED_CATALOGUE);
}

export async function createCatalogueItem(
  payload: Omit<CatalogueItem, 'id' | 'created_at' | 'updated_at'>
): Promise<CatalogueItem> {
  if (supabase) {
    const { data, error } = await supabase
      .from('catalogue_items')
      .insert(payload)
      .select('*')
      .single();
    if (error) throw error;
    return data as CatalogueItem;
  }
  const items = readLocal<CatalogueItem>('catalogue_items', SEED_CATALOGUE);
  const created: CatalogueItem = {
    ...payload,
    id: makeUuid(),
    created_at: new Date().toISOString(),
  };
  writeLocal('catalogue_items', [created, ...items]);
  return created;
}

export async function updateCatalogueItem(
  id: string,
  updates: Partial<CatalogueItem>
): Promise<CatalogueItem> {
  if (supabase && isValidUuid(id)) {
    const { data, error } = await supabase
      .from('catalogue_items')
      .update(updates)
      .eq('id', id)
      .select('*')
      .maybeSingle();
    if (!error && data) {
      return data as CatalogueItem;
    }
    if (error) throw error;
  }
  // If the item is currently in the local preview set (not yet inserted into Supabase), update locally cleanly
  const items = readLocal<CatalogueItem>('catalogue_items', SEED_CATALOGUE);
  let updatedItem: CatalogueItem | null = null;
  const next = items.map((item) => {
    if (item.id === id) {
      updatedItem = { ...item, ...updates, updated_at: new Date().toISOString() };
      return updatedItem;
    }
    return item;
  });
  writeLocal('catalogue_items', next);
  if (!updatedItem) throw new Error('Item not found');
  return updatedItem;
}

export async function deleteCatalogueItem(id: string): Promise<void> {
  if (supabase && isValidUuid(id)) {
    const { error } = await supabase.from('catalogue_items').delete().eq('id', id);
    if (error) throw error;
  }
  const items = readLocal<CatalogueItem>('catalogue_items', SEED_CATALOGUE);
  writeLocal(
    'catalogue_items',
    items.filter((i) => i.id !== id)
  );
}

// -----------------------------------------------------------------------------
// EXHIBITIONS
// -----------------------------------------------------------------------------

export async function fetchExhibitions(adminOnly = false): Promise<Exhibition[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('exhibitions')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      if (adminOnly) throw error;
      console.warn('[OSSP] Public exhibitions fallback:', error.message);
      return readLocal<Exhibition>('exhibitions', SEED_EXHIBITIONS);
    }
    const rows = ((data as Exhibition[]) ?? []).filter((e) => isValidUuid(e.id));
    if (adminOnly || rows.length > 0) return rows;
  }
  return adminOnly ? [] : readLocal<Exhibition>('exhibitions', SEED_EXHIBITIONS);
}

export async function createExhibition(
  payload: Omit<Exhibition, 'id' | 'created_at'>
): Promise<Exhibition> {
  if (supabase) {
    const { data, error } = await supabase
      .from('exhibitions')
      .insert(payload)
      .select('*')
      .single();
    if (error) throw error;
    return data as Exhibition;
  }
  const items = readLocal<Exhibition>('exhibitions', SEED_EXHIBITIONS);
  const created: Exhibition = { ...payload, id: makeUuid(), created_at: new Date().toISOString() };
  writeLocal('exhibitions', [created, ...items]);
  return created;
}

export async function updateExhibition(
  id: string,
  updates: Partial<Exhibition>
): Promise<Exhibition> {
  if (supabase) {
    if (!isValidUuid(id)) {
      const items = readLocal<Exhibition>('exhibitions', []);
      writeLocal(
        'exhibitions',
        items.filter((e) => e.id !== id)
      );
      throw new Error('Removed non-UUID local entry. Add or edit live Supabase exhibitions below.');
    }
    const { data, error } = await supabase
      .from('exhibitions')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw error;
    return data as Exhibition;
  }
  const items = readLocal<Exhibition>('exhibitions', SEED_EXHIBITIONS);
  let updated: Exhibition | null = null;
  const next = items.map((e) => {
    if (e.id === id) {
      updated = { ...e, ...updates };
      return updated;
    }
    return e;
  });
  writeLocal('exhibitions', next);
  if (!updated) throw new Error('Exhibition not found');
  return updated;
}

export async function deleteExhibition(id: string): Promise<void> {
  if (supabase) {
    if (!isValidUuid(id)) {
      const items = readLocal<Exhibition>('exhibitions', []);
      writeLocal(
        'exhibitions',
        items.filter((e) => e.id !== id)
      );
      return;
    }
    const { error } = await supabase.from('exhibitions').delete().eq('id', id);
    if (error) throw error;
    return;
  }
  const items = readLocal<Exhibition>('exhibitions', SEED_EXHIBITIONS);
  writeLocal(
    'exhibitions',
    items.filter((e) => e.id !== id)
  );
}

// -----------------------------------------------------------------------------
// PROJECTS & PLAYSHOPS
// -----------------------------------------------------------------------------

export async function fetchProjects(adminOnly = false): Promise<StudioProject[]> {
  if (supabase) {
    const { data, error } = await supabase.from('projects').select('*');
    if (error) {
      if (adminOnly) throw error;
      console.warn('[OSSP] Public projects fallback:', error.message);
      return readLocal<StudioProject>('projects', SEED_PROJECTS);
    }
    const rows = ((data as StudioProject[]) ?? [])
      .filter((p) => isValidUuid(p.id))
      .sort((a, b) => (a.sequence_number ?? 99) - (b.sequence_number ?? 99));
    if (adminOnly || rows.length > 0) return rows;
  }
  return adminOnly
    ? []
    : readLocal<StudioProject>('projects', SEED_PROJECTS).sort(
        (a, b) => a.sequence_number - b.sequence_number
      );
}

export async function createProject(
  payload: Omit<StudioProject, 'id' | 'created_at'>
): Promise<StudioProject> {
  if (supabase) {
    const { data, error } = await supabase.from('projects').insert(payload).select('*').single();
    if (error) throw error;
    return data as StudioProject;
  }
  const items = readLocal<StudioProject>('projects', SEED_PROJECTS);
  const created: StudioProject = { ...payload, id: makeUuid(), created_at: new Date().toISOString() };
  writeLocal('projects', [...items, created]);
  return created;
}

export async function updateProject(
  id: string,
  updates: Partial<StudioProject>
): Promise<StudioProject> {
  if (supabase) {
    if (!isValidUuid(id)) {
      const items = readLocal<StudioProject>('projects', []);
      writeLocal(
        'projects',
        items.filter((p) => p.id !== id)
      );
      throw new Error('Removed non-UUID local entry.');
    }
    const { data, error } = await supabase
      .from('projects')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw error;
    return data as StudioProject;
  }
  const items = readLocal<StudioProject>('projects', SEED_PROJECTS);
  let updated: StudioProject | null = null;
  const next = items.map((p) => {
    if (p.id === id) {
      updated = { ...p, ...updates };
      return updated;
    }
    return p;
  });
  writeLocal('projects', next);
  if (!updated) throw new Error('Project not found');
  return updated;
}

export async function deleteProject(id: string): Promise<void> {
  if (supabase) {
    if (!isValidUuid(id)) {
      const items = readLocal<StudioProject>('projects', []);
      writeLocal(
        'projects',
        items.filter((p) => p.id !== id)
      );
      return;
    }
    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (error) throw error;
    return;
  }
  const items = readLocal<StudioProject>('projects', SEED_PROJECTS);
  writeLocal(
    'projects',
    items.filter((p) => p.id !== id)
  );
}

// -----------------------------------------------------------------------------
// ARTISTS DIRECTORY
// -----------------------------------------------------------------------------

export async function fetchArtists(adminOnly = false): Promise<Artist[]> {
  if (supabase) {
    const { data, error } = await supabase.from('artists').select('*');
    if (error) {
      if (adminOnly) throw error;
      console.warn('[OSSP] Public artists fallback:', error.message);
      return readLocal<Artist>('artists', SEED_ARTISTS);
    }
    const rows = ((data as Artist[]) ?? [])
      .filter((a) => isValidUuid(a.id))
      .sort((a, b) => (a.sort_order ?? 99) - (b.sort_order ?? 99));
    if (adminOnly || rows.length > 0) return rows;
  }
  return adminOnly
    ? []
    : readLocal<Artist>('artists', SEED_ARTISTS).sort((a, b) => a.sort_order - b.sort_order);
}

export async function createArtist(payload: Omit<Artist, 'id' | 'created_at'>): Promise<Artist> {
  if (supabase) {
    const { data, error } = await supabase.from('artists').insert(payload).select('*').single();
    if (error) throw error;
    return data as Artist;
  }
  const list = readLocal<Artist>('artists', SEED_ARTISTS);
  const created: Artist = { ...payload, id: makeUuid(), created_at: new Date().toISOString() };
  writeLocal('artists', [...list, created]);
  return created;
}

export async function updateArtist(id: string, updates: Partial<Artist>): Promise<Artist> {
  if (supabase) {
    if (!isValidUuid(id)) {
      const list = readLocal<Artist>('artists', []);
      writeLocal(
        'artists',
        list.filter((a) => a.id !== id)
      );
      throw new Error('Removed non-UUID local entry.');
    }
    const { data, error } = await supabase
      .from('artists')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw error;
    return data as Artist;
  }
  const list = readLocal<Artist>('artists', SEED_ARTISTS);
  let updated: Artist | null = null;
  const next = list.map((a) => {
    if (a.id === id) {
      updated = { ...a, ...updates };
      return updated;
    }
    return a;
  });
  writeLocal('artists', next);
  if (!updated) throw new Error('Artist not found');
  return updated;
}

export async function deleteArtist(id: string): Promise<void> {
  if (supabase) {
    if (!isValidUuid(id)) {
      const list = readLocal<Artist>('artists', []);
      writeLocal(
        'artists',
        list.filter((a) => a.id !== id)
      );
      return;
    }
    const { error } = await supabase.from('artists').delete().eq('id', id);
    if (error) throw error;
    return;
  }
  const list = readLocal<Artist>('artists', SEED_ARTISTS);
  writeLocal(
    'artists',
    list.filter((a) => a.id !== id)
  );
}

// -----------------------------------------------------------------------------
// WORKFLOW C: ARTIST SUBMISSIONS (Digital & Physical)
// -----------------------------------------------------------------------------

export interface CreateSubmissionInput {
  artist_name: string;
  artist_email: string;
  artist_phone: string;
  artwork_title: string;
  medium_dimensions: string;
  proposed_price_zar: number;
  description: string;
  submission_method: SubmissionMethod;
  artwork_file_url: string;
  preferred_dropoff_date?: string;
  dropoff_notes?: string;
}

export async function fetchArtistSubmissions(): Promise<ArtistSubmission[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('artist_submissions')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return ((data as ArtistSubmission[]) ?? []).filter((s) => isValidUuid(s.id));
  }
  return readLocal<ArtistSubmission>('artist_submissions', SEED_SUBMISSIONS);
}

export async function submitArtistWork(input: CreateSubmissionInput): Promise<ArtistSubmission> {
  const rowPayload = {
    artist_name: input.artist_name.trim(),
    artist_email: input.artist_email.trim(),
    artist_phone: input.artist_phone.trim(),
    artwork_title: input.artwork_title.trim(),
    medium_dimensions: input.medium_dimensions.trim(),
    proposed_price_zar: Number(input.proposed_price_zar || 0),
    description: input.description.trim(),
    submission_method: input.submission_method,
    artwork_file_url: input.artwork_file_url,
    preferred_dropoff_date: input.preferred_dropoff_date?.trim() || '',
    dropoff_notes: input.dropoff_notes?.trim() || '',
    review_status: 'pending' as const,
  };

  let created: ArtistSubmission;

  if (supabase) {
    const { data, error } = await supabase
      .from('artist_submissions')
      .insert(rowPayload)
      .select('*')
      .single();
    if (error) throw error;
    created = data as ArtistSubmission;
  } else {
    const existing = readLocal<ArtistSubmission>('artist_submissions', SEED_SUBMISSIONS);
    created = {
      ...rowPayload,
      id: makeUuid(),
      published_catalogue_item_id: null,
      created_at: new Date().toISOString(),
    };
    writeLocal('artist_submissions', [created, ...existing]);
  }

  await triggerEmailFunction('submission_receipt', {
    artistName: created.artist_name,
    artistEmail: created.artist_email,
    artistPhone: created.artist_phone,
    artworkTitle: created.artwork_title,
    mediumDimensions: created.medium_dimensions,
    proposedPriceZar: created.proposed_price_zar,
    submissionMethod: created.submission_method,
    preferredDropoffDate: created.preferred_dropoff_date,
  });

  return created;
}

export async function approveAndPublishSubmission(
  submission: ArtistSubmission,
  category: CatalogueCategory = 'artwork'
): Promise<{ submission: ArtistSubmission; catalogueItem: CatalogueItem }> {
  const [mediumPart, dimensionsPart] = submission.medium_dimensions.includes('·')
    ? submission.medium_dimensions.split('·').map((s) => s.trim())
    : [submission.medium_dimensions, ''];

  const catalogueItem = await createCatalogueItem({
    title: submission.artwork_title,
    category,
    artist_name: submission.artist_name,
    price_zar: Number(submission.proposed_price_zar || 0),
    medium: mediumPart || submission.medium_dimensions,
    dimensions: dimensionsPart || '',
    year: String(new Date().getFullYear()),
    edition: 'Unique original work',
    description: submission.description,
    image_url: submission.artwork_file_url || '/assets/artworks/asina-mali-supermarket.jpg',
    status: 'available',
    featured: false,
  });

  let updatedSubmission: ArtistSubmission;
  if (supabase && isValidUuid(submission.id)) {
    const { data, error } = await supabase
      .from('artist_submissions')
      .update({
        review_status: 'published',
        published_catalogue_item_id: catalogueItem.id,
      })
      .eq('id', submission.id)
      .select('*')
      .single();
    if (error) throw error;
    updatedSubmission = data as ArtistSubmission;
  } else {
    const list = readLocal<ArtistSubmission>('artist_submissions', SEED_SUBMISSIONS);
    updatedSubmission = {
      ...submission,
      review_status: 'published',
      published_catalogue_item_id: catalogueItem.id,
    };
    writeLocal(
      'artist_submissions',
      list.map((s) => (s.id === submission.id ? updatedSubmission : s))
    );
  }

  await triggerEmailFunction('submission_published', {
    artistName: submission.artist_name,
    artistEmail: submission.artist_email,
    artworkTitle: submission.artwork_title,
    siteUrl: getSiteOrigin(),
  });

  return { submission: updatedSubmission, catalogueItem };
}

export async function updateSubmissionStatus(
  id: string,
  review_status: ArtistSubmission['review_status']
): Promise<void> {
  if (supabase) {
    if (!isValidUuid(id)) {
      const list = readLocal<ArtistSubmission>('artist_submissions', []);
      writeLocal(
        'artist_submissions',
        list.filter((s) => s.id !== id)
      );
      return;
    }
    const { error } = await supabase
      .from('artist_submissions')
      .update({ review_status })
      .eq('id', id);
    if (error) throw error;
    return;
  }
  const list = readLocal<ArtistSubmission>('artist_submissions', SEED_SUBMISSIONS);
  writeLocal(
    'artist_submissions',
    list.map((s) => (s.id === id ? { ...s, review_status } : s))
  );
}

// -----------------------------------------------------------------------------
// WORKFLOW B: STUDIO CHANNEL SUBSCRIPTION, BROADCAST & ONE-CLICK UNSUBSCRIBE
// -----------------------------------------------------------------------------

export async function subscribeToStudioChannel(
  email: string,
  fullName = '',
  source = 'website'
): Promise<ChannelSubscriber> {
  const cleanEmail = email.trim().toLowerCase();
  let subscriber: ChannelSubscriber;

  if (supabase) {
    const { data, error } = await supabase.rpc('subscribe_to_channel', {
      p_email: cleanEmail,
      p_full_name: fullName.trim(),
      p_source: source,
    });
    if (error) throw error;
    const row = Array.isArray(data) ? data[0] : data;
    subscriber = {
      id: row.id,
      email: row.email,
      full_name: row.full_name || '',
      source,
      is_subscribed: row.is_subscribed,
      unsubscribe_token: row.unsubscribe_token,
      subscribed_at: new Date().toISOString(),
      unsubscribed_at: null,
    };
  } else {
    const list = readLocal<ChannelSubscriber>('channel_subscribers', SEED_SUBSCRIBERS);
    const existing = list.find((s) => s.email.toLowerCase() === cleanEmail);
    if (existing) {
      subscriber = {
        ...existing,
        full_name: fullName.trim() || existing.full_name,
        is_subscribed: true,
        unsubscribed_at: null,
        subscribed_at: new Date().toISOString(),
      };
      writeLocal(
        'channel_subscribers',
        list.map((s) => (s.id === existing.id ? subscriber : s))
      );
    } else {
      subscriber = {
        id: makeUuid(),
        email: cleanEmail,
        full_name: fullName.trim(),
        source,
        is_subscribed: true,
        unsubscribe_token: makeUuid(),
        subscribed_at: new Date().toISOString(),
        unsubscribed_at: null,
      };
      writeLocal('channel_subscribers', [subscriber, ...list]);
    }
  }

  await triggerEmailFunction('channel_welcome', {
    email: subscriber.email,
    fullName: subscriber.full_name,
    unsubscribeToken: subscriber.unsubscribe_token,
    siteUrl: getSiteOrigin(),
  });

  return subscriber;
}

export async function unsubscribeByToken(
  token: string
): Promise<{ email: string; is_subscribed: boolean } | null> {
  if (!isValidUuid(token)) return null;
  if (supabase) {
    const { data, error } = await supabase.rpc('unsubscribe_by_token', { p_token: token });
    if (error) throw error;
    const row = Array.isArray(data) ? data[0] : data;
    return row ? { email: row.email, is_subscribed: row.is_subscribed } : null;
  }
  const list = readLocal<ChannelSubscriber>('channel_subscribers', SEED_SUBSCRIBERS);
  const found = list.find((s) => s.unsubscribe_token === token);
  if (!found) return null;
  const updated: ChannelSubscriber = {
    ...found,
    is_subscribed: false,
    unsubscribed_at: new Date().toISOString(),
  };
  writeLocal(
    'channel_subscribers',
    list.map((s) => (s.id === found.id ? updated : s))
  );
  return { email: updated.email, is_subscribed: false };
}

export async function resubscribeByToken(
  token: string
): Promise<{ email: string; is_subscribed: boolean } | null> {
  if (!isValidUuid(token)) return null;
  if (supabase) {
    const { data, error } = await supabase.rpc('resubscribe_by_token', { p_token: token });
    if (error) throw error;
    const row = Array.isArray(data) ? data[0] : data;
    return row ? { email: row.email, is_subscribed: row.is_subscribed } : null;
  }
  const list = readLocal<ChannelSubscriber>('channel_subscribers', SEED_SUBSCRIBERS);
  const found = list.find((s) => s.unsubscribe_token === token);
  if (!found) return null;
  const updated: ChannelSubscriber = {
    ...found,
    is_subscribed: true,
    unsubscribed_at: null,
    subscribed_at: new Date().toISOString(),
  };
  writeLocal(
    'channel_subscribers',
    list.map((s) => (s.id === found.id ? updated : s))
  );
  return { email: updated.email, is_subscribed: true };
}

export async function fetchSubscribers(): Promise<ChannelSubscriber[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('channel_subscribers')
      .select('*')
      .order('subscribed_at', { ascending: false });
    if (error) throw error;
    return ((data as ChannelSubscriber[]) ?? []).filter((s) => isValidUuid(s.id));
  }
  return readLocal<ChannelSubscriber>('channel_subscribers', SEED_SUBSCRIBERS);
}

export async function sendChannelBroadcast(payload: {
  subject: string;
  headline: string;
  message: string;
  featuredUrl?: string;
}): Promise<{ sentCount: number; totalActive: number }> {
  if (supabase) {
    const { data, error } = await supabase.functions.invoke('broadcast-channel', {
      body: { ...payload, siteUrl: getSiteOrigin() },
    });
    if (error) throw error;
    return {
      sentCount: data?.sentCount ?? 0,
      totalActive: data?.totalActive ?? 0,
    };
  }
  const active = readLocal<ChannelSubscriber>('channel_subscribers', SEED_SUBSCRIBERS).filter(
    (s) => s.is_subscribed
  );
  return { sentCount: active.length, totalActive: active.length };
}

// -----------------------------------------------------------------------------
// WORKFLOW A: BUYER PURCHASE, PAYMENT GATEWAY & INVENTORY LOCK
// -----------------------------------------------------------------------------

export interface CreateOrderInput {
  item: CatalogueItem;
  buyer_name: string;
  buyer_email: string;
  buyer_phone: string;
  delivery_method: DeliveryMethod;
  shipping_address?: string;
  payment_gateway?: string;
}

export async function createPendingOrder(input: CreateOrderInput): Promise<Order> {
  const orderPayload = {
    order_reference: generateOrderReference(),
    catalogue_item_id: isValidUuid(input.item.id) ? input.item.id : null,
    item_title: input.item.title,
    item_type: input.item.category,
    artist_name: input.item.artist_name,
    amount_zar: input.item.price_zar,
    buyer_name: input.buyer_name.trim(),
    buyer_email: input.buyer_email.trim(),
    buyer_phone: input.buyer_phone.trim(),
    delivery_method: input.delivery_method,
    shipping_address:
      input.delivery_method === 'nationwide_courier' ? (input.shipping_address || '').trim() : '',
    payment_gateway: input.payment_gateway || 'payfast',
    payment_reference: '',
    payment_status: 'pending' as const,
    fulfillment_status: 'unfulfilled' as const,
  };

  if (supabase) {
    const { data, error } = await supabase.from('orders').insert(orderPayload).select('*').single();
    if (error) {
      // If a preview merch item is not yet persisted in catalogue_items, retry cleanly with null FK
      if (error.code === '23503' && orderPayload.catalogue_item_id !== null) {
        const retry = await supabase
          .from('orders')
          .insert({ ...orderPayload, catalogue_item_id: null })
          .select('*')
          .single();
        if (retry.error) throw retry.error;
        return retry.data as Order;
      }
      throw error;
    }
    return data as Order;
  }

  const orders = readLocal<Order>('orders', SEED_ORDERS);
  const created: Order = {
    ...orderPayload,
    id: makeUuid(),
    created_at: new Date().toISOString(),
    paid_at: null,
  };
  writeLocal('orders', [created, ...orders]);
  return created;
}

export async function confirmOrderPayment(
  order: Order,
  paymentReference = `STG-${Date.now()}`
): Promise<Order> {
  if (supabase && isValidUuid(order.id)) {
    const { data: fnData, error: fnErr } = await supabase.functions.invoke('payment-webhook', {
      body: {
        orderId: order.id,
        paymentReference,
        status: 'paid',
      },
    });
    if (!fnErr && fnData?.order) {
      return fnData.order as Order;
    }

    const { data: rpcOrder, error: rpcErr } = await supabase.rpc('confirm_order_payment', {
      p_order_id: order.id,
      p_payment_reference: paymentReference,
    });
    if (rpcErr) throw rpcErr;

    await triggerEmailFunction('order_confirmation', {
      orderReference: order.order_reference,
      itemTitle: order.item_title,
      itemType: order.item_type,
      amountZar: order.amount_zar,
      buyerName: order.buyer_name,
      buyerEmail: order.buyer_email,
      buyerPhone: order.buyer_phone,
      deliveryMethod: order.delivery_method,
      shippingAddress: order.shipping_address,
    });
    return rpcOrder as Order;
  }

  const orders = readLocal<Order>('orders', SEED_ORDERS);
  const confirmed: Order = {
    ...order,
    payment_status: 'paid',
    payment_reference: paymentReference,
    paid_at: new Date().toISOString(),
  };
  writeLocal(
    'orders',
    orders.map((o) => (o.id === order.id ? confirmed : o))
  );

  if (order.item_type === 'artwork' && order.catalogue_item_id) {
    const catalogue = readLocal<CatalogueItem>('catalogue_items', SEED_CATALOGUE);
    writeLocal(
      'catalogue_items',
      catalogue.map((c) =>
        c.id === order.catalogue_item_id ? { ...c, status: 'sold' as CatalogueStatus } : c
      )
    );
  }

  return confirmed;
}

export async function fetchOrders(): Promise<Order[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return ((data as Order[]) ?? []).filter((o) => isValidUuid(o.id));
  }
  return readLocal<Order>('orders', SEED_ORDERS);
}

export async function updateOrderFulfillment(
  orderId: string,
  fulfillment_status: FulfillmentStatus
): Promise<Order> {
  if (supabase) {
    if (!isValidUuid(orderId)) {
      throw new Error('Order ID is not a valid UUID.');
    }
    const { data, error } = await supabase
      .from('orders')
      .update({ fulfillment_status })
      .eq('id', orderId)
      .select('*')
      .single();
    if (error) throw error;
    return data as Order;
  }
  const orders = readLocal<Order>('orders', SEED_ORDERS);
  let updated: Order | null = null;
  const next = orders.map((o) => {
    if (o.id === orderId) {
      updated = { ...o, fulfillment_status };
      return updated;
    }
    return o;
  });
  writeLocal('orders', next);
  if (!updated) throw new Error('Order not found');
  return updated;
}

// -----------------------------------------------------------------------------
// NEWS, OPEN CALLS & JOB OPPORTUNITIES (public.news_posts)
// -----------------------------------------------------------------------------

export async function fetchNewsPosts(
  includeDrafts = false,
  adminOnly = false
): Promise<NewsPost[]> {
  if (supabase) {
    let query = supabase.from('news_posts').select('*');
    if (!includeDrafts) {
      query = query.eq('published', true);
    }
    const { data, error } = await query;
    if (error) {
      if (adminOnly) {
        // Gracefully return empty if news_posts migration hasn't been executed yet
        console.warn('[OSSP] news_posts query error:', error.message);
        return [];
      }
      return readLocal<NewsPost>('news_posts', SEED_NEWS_POSTS);
    }
    const rows = ((data as NewsPost[]) ?? [])
      .filter((n) => isValidUuid(n.id))
      .sort((a, b) => (a.sort_order ?? 99) - (b.sort_order ?? 99));
    if (adminOnly || rows.length > 0) return rows;
  }
  if (adminOnly) return [];
  const posts = readLocal<NewsPost>('news_posts', SEED_NEWS_POSTS).sort(
    (a, b) => (a.sort_order ?? 99) - (b.sort_order ?? 99)
  );
  return includeDrafts ? posts : posts.filter((p) => p.published);
}

export async function createNewsPost(
  payload: Omit<NewsPost, 'id' | 'created_at' | 'updated_at'>
): Promise<NewsPost> {
  if (supabase) {
    const { data, error } = await supabase.from('news_posts').insert(payload).select('*').single();
    if (error) throw error;
    return data as NewsPost;
  }
  const list = readLocal<NewsPost>('news_posts', SEED_NEWS_POSTS);
  const created: NewsPost = {
    ...payload,
    id: makeUuid(),
    created_at: new Date().toISOString(),
  };
  writeLocal('news_posts', [created, ...list]);
  return created;
}

export async function updateNewsPost(id: string, updates: Partial<NewsPost>): Promise<NewsPost> {
  if (supabase) {
    if (!isValidUuid(id)) {
      const list = readLocal<NewsPost>('news_posts', []);
      writeLocal(
        'news_posts',
        list.filter((n) => n.id !== id)
      );
      throw new Error('Removed non-UUID local entry.');
    }
    const { data, error } = await supabase
      .from('news_posts')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw error;
    return data as NewsPost;
  }
  const list = readLocal<NewsPost>('news_posts', SEED_NEWS_POSTS);
  let updated: NewsPost | null = null;
  const next = list.map((n) => {
    if (n.id === id) {
      updated = { ...n, ...updates, updated_at: new Date().toISOString() };
      return updated;
    }
    return n;
  });
  writeLocal('news_posts', next);
  if (!updated) throw new Error('News post not found');
  return updated;
}

export async function deleteNewsPost(id: string): Promise<void> {
  if (supabase) {
    if (!isValidUuid(id)) {
      const list = readLocal<NewsPost>('news_posts', []);
      writeLocal(
        'news_posts',
        list.filter((n) => n.id !== id)
      );
      return;
    }
    const { error } = await supabase.from('news_posts').delete().eq('id', id);
    if (error) throw error;
    return;
  }
  const list = readLocal<NewsPost>('news_posts', SEED_NEWS_POSTS);
  writeLocal(
    'news_posts',
    list.filter((n) => n.id !== id)
  );
}

export { isSupabaseConfigured };
