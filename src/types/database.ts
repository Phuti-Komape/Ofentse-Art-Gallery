export type CatalogueCategory = 'artwork' | 'merchandise' | 'product';
export type CatalogueStatus = 'available' | 'sold' | 'reserved';
export type ExhibitionStatus = 'current' | 'upcoming' | 'past';
export type SubmissionMethod = 'digital' | 'physical';
export type ReviewStatus = 'pending' | 'approved' | 'published' | 'declined';
export type DeliveryMethod = 'studio_collection' | 'nationwide_courier';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';
export type FulfillmentStatus = 'unfulfilled' | 'ready_for_collection' | 'shipped' | 'collected';
export type NewsCategory = 'open_call' | 'job_opportunity' | 'studio_news';
export type ArtistSection = 'artist' | 'facilitator' | 'curator';

export interface CatalogueItem {
  id: string;
  title: string;
  category: CatalogueCategory;
  artist_name: string;
  price_zar: number;
  medium: string;
  dimensions: string;
  year: string;
  edition: string;
  description: string;
  image_url: string;
  status: CatalogueStatus;
  featured: boolean;
  created_at: string;
  updated_at?: string;
}

export interface ArchiveLink {
  label: string;
  url: string;
}

export interface Exhibition {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  status: ExhibitionStatus;
  date_label: string;
  start_date?: string | null;
  end_date?: string | null;
  venue: string;
  curator: string;
  overview: string;
  participating_artists: string[];
  banner_url: string;
  gallery_urls: string[];
  youtube_url: string;
  archive_links: ArchiveLink[];
  created_at: string;
}

export interface StudioProject {
  id: string;
  slug: string;
  programme: string;
  sequence_number: number;
  title: string;
  facilitator: string;
  discipline: string;
  date_label: string;
  venue: string;
  summary: string;
  facilitator_notes: string;
  cover_url: string;
  gallery_urls: string[];
  archive_url: string;
  created_at: string;
}

export interface ArtistWork {
  title: string;
  medium: string;
  year?: string;
  image_url: string;
}

export interface Artist {
  id: string;
  slug?: string;
  name: string;
  role: string;
  section?: ArtistSection;
  disciplines: string[];
  bio: string;
  portrait_url: string;
  catalogue_pdf_url?: string;
  works_urls?: string[];
  works?: ArtistWork[];
  instagram_url?: string;
  featured: boolean;
  sort_order: number;
  created_at: string;
}

export interface NewsPost {
  id: string;
  title: string;
  category: NewsCategory;
  summary: string;
  details: string;
  poster_url: string;
  secondary_poster_url: string;
  application_url: string;
  opens_label: string;
  deadline_label: string;
  location: string;
  published: boolean;
  sort_order: number;
  created_at: string;
  updated_at?: string;
}

export interface ArtistSubmission {
  id: string;
  artist_name: string;
  artist_email: string;
  artist_phone: string;
  artwork_title: string;
  medium_dimensions: string;
  proposed_price_zar: number;
  description: string;
  submission_method: SubmissionMethod;
  artwork_file_url: string;
  preferred_dropoff_date: string;
  dropoff_notes: string;
  review_status: ReviewStatus;
  published_catalogue_item_id?: string | null;
  created_at: string;
}

export interface ChannelSubscriber {
  id: string;
  email: string;
  full_name: string;
  source: string;
  is_subscribed: boolean;
  unsubscribe_token: string;
  subscribed_at: string;
  unsubscribed_at?: string | null;
}

export interface Order {
  id: string;
  order_reference: string;
  catalogue_item_id?: string | null;
  item_title: string;
  item_type: CatalogueCategory;
  artist_name: string;
  amount_zar: number;
  buyer_name: string;
  buyer_email: string;
  buyer_phone: string;
  delivery_method: DeliveryMethod;
  shipping_address: string;
  payment_gateway: string;
  payment_reference: string;
  payment_status: PaymentStatus;
  fulfillment_status: FulfillmentStatus;
  created_at: string;
  paid_at?: string | null;
}
