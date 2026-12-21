import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchCatalogueItems } from '@/lib/api';
import { cn, formatZar } from '@/lib/utils';
import type { CatalogueCategory, CatalogueItem } from '@/types/database';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ArtworkCheckoutModal } from '@/components/modals/ArtworkCheckoutModal';

type CategoryFilter = 'all' | CatalogueCategory;
type AvailabilityFilter = 'all' | 'available' | 'sold';

const CATEGORY_TABS: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'artwork', label: 'Original Artworks' },
  { id: 'merchandise', label: 'Studio Merchandise' },
  { id: 'product', label: 'Products' },
];

export function ArtworkPage() {
  const [items, setItems] = useState<CatalogueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [availability, setAvailability] = useState<AvailabilityFilter>('all');
  const [selectedItem, setSelectedItem] = useState<CatalogueItem | null>(null);

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchCatalogueItems();
      setItems(Array.isArray(data) ? data : []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (availability === 'available' && item.status !== 'available') return false;
      if (availability === 'sold' && item.status !== 'sold') return false;
      return true;
    });
  }, [items, category, availability]);

  const originalArtworks = useMemo(
    () => filtered.filter((i) => i.category === 'artwork'),
    [filtered]
  );
  const studioMerchandise = useMemo(
    () => filtered.filter((i) => i.category === 'merchandise' || i.category === 'product'),
    [filtered]
  );

  function renderCard(item: CatalogueItem) {
    const isSold = item.status === 'sold';
    return (
      <article
        key={item.id}
        data-cursor="View"
        onClick={() => setSelectedItem(item)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setSelectedItem(item);
          }
        }}
        className="group cursor-pointer flex flex-col"
      >
        <div className="relative aspect-[4/4] w-full overflow-hidden border border-[#E5E5E5] bg-white p-4 sm:p-5 transition-colors duration-300 group-hover:border-[#111111]">
          <img
            src={item.image_url}
            alt={`${item.title} by ${item.artist_name}`}
            loading="lazy"
            className={cn(
              'h-full w-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.03]',
              isSold && 'opacity-75'
            )}
          />
          <div className="absolute left-3.5 top-3.5">
            <Badge variant={isSold ? 'sold' : 'available'}>
              {isSold ? 'Sold' : item.status === 'reserved' ? 'Reserved' : 'Available'}
            </Badge>
          </div>
        </div>

        <div className="pt-4 space-y-1">
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-xs text-[#737373] truncate">{item.artist_name}</span>
            <span className="text-sm font-medium text-[#111111] shrink-0">
              {formatZar(item.price_zar)}
            </span>
          </div>
          <h3 className="font-serif text-[22px] italic text-[#111111] leading-snug group-hover:underline underline-offset-4">
            {item.title}
          </h3>
          <p className="text-xs text-[#737373] line-clamp-1">
            {[item.medium, item.dimensions].filter(Boolean).join(' · ')}
          </p>
        </div>
      </article>
    );
  }

  return (
    <div className="bg-[#FAFAFA]">
      {/* Header & Filter Controls */}
      <section className="border-b border-[#E5E5E5] bg-white">
        <div className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 pt-14 sm:pt-20 pb-8 space-y-6">
          <div className="max-w-2xl space-y-3">
            <h1 className="font-serif text-4xl sm:text-5xl text-[#111111]">Shop</h1>
            <p className="text-[15px] leading-relaxed text-[#525252]">
              Original contemporary artworks, studio editions, and merchandise released directly
              from Ofentse Seshabela Studio and Projects in Cape Town.
            </p>
          </div>

          <div className="flex flex-col gap-4 border-t border-[#E5E5E5] pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div
              role="tablist"
              aria-label="Filter catalogue by category"
              className="flex flex-wrap gap-2"
            >
              {CATEGORY_TABS.map((tab) => (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={category === tab.id}
                  onClick={() => setCategory(tab.id)}
                  className={cn(
                    'px-4 py-2 text-xs font-medium transition-colors border',
                    category === tab.id
                      ? 'border-[#111111] bg-[#111111] text-white'
                      : 'border-[#E5E5E5] bg-white text-[#525252] hover:border-[#111111] hover:text-[#111111]'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#737373] mr-1">Availability:</span>
              {(['all', 'available', 'sold'] as AvailabilityFilter[]).map((statusOption) => (
                <button
                  key={statusOption}
                  type="button"
                  onClick={() => setAvailability(statusOption)}
                  className={cn(
                    'px-3 py-1.5 capitalize border transition-colors',
                    availability === statusOption
                      ? 'border-[#111111] bg-[#FAFAFA] text-[#111111] font-medium'
                      : 'border-transparent text-[#737373] hover:text-[#111111]'
                  )}
                >
                  {statusOption}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Two-Section Storefront (Original Artworks + Studio Merchandise) */}
      <div className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 py-14 sm:py-20 space-y-16">
        {loading ? (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="space-y-3">
                <Skeleton className="aspect-[4/4] w-full" />
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-6 w-2/3" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="space-y-12">
            <div className="border border-[#E5E5E5] bg-white px-6 py-16 sm:py-20 text-center space-y-3">
              <h2 className="font-serif text-3xl text-[#111111]">
                No pieces currently available for online acquisition
              </h2>
              <p className="text-sm text-[#525252] max-w-lg mx-auto leading-relaxed">
                Subscribe to our Newsletter below for upcoming releases of Original Artworks and
                Studio Merchandise.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <section className="border border-[#E5E5E5] bg-white p-7 sm:p-8 space-y-2">
                <h3 className="font-serif text-2xl text-[#111111]">Original Artworks</h3>
                <p className="text-sm text-[#525252] leading-relaxed">
                  Curated original works by studio and collaborating artists will be released here
                  ahead of seasonal exhibitions.
                </p>
              </section>
              <section className="border border-[#E5E5E5] bg-white p-7 sm:p-8 space-y-2">
                <h3 className="font-serif text-2xl text-[#111111]">Studio Merchandise</h3>
                <p className="text-sm text-[#525252] leading-relaxed">
                  Limited-edition UMPHAKATHI apparel, gallery totes, and printed exhibition
                  catalogues will appear here as editions open.
                </p>
              </section>
            </div>
          </div>
        ) : (
          <>
            {(category === 'all' || category === 'artwork') && (
              <section aria-labelledby="shop-original-artworks" className="space-y-8">
                <div className="border-b border-[#E5E5E5] pb-4 flex items-baseline justify-between gap-4">
                  <h2
                    id="shop-original-artworks"
                    className="font-serif text-3xl text-[#111111]"
                  >
                    Original Artworks
                  </h2>
                  <span className="text-xs text-[#737373]">{originalArtworks.length} works</span>
                </div>
                {originalArtworks.length === 0 ? (
                  <div className="border border-[#E5E5E5] bg-white p-10 text-center text-sm text-[#525252]">
                    No original artworks currently listed in this view.
                  </div>
                ) : (
                  <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                    {originalArtworks.map(renderCard)}
                  </div>
                )}
              </section>
            )}

            {(category === 'all' || category === 'merchandise' || category === 'product') && (
              <section aria-labelledby="shop-studio-merchandise" className="space-y-8">
                <div className="border-b border-[#E5E5E5] pb-4 flex items-baseline justify-between gap-4">
                  <h2
                    id="shop-studio-merchandise"
                    className="font-serif text-3xl text-[#111111]"
                  >
                    Studio Merchandise
                  </h2>
                  <span className="text-xs text-[#737373]">{studioMerchandise.length} items</span>
                </div>
                {studioMerchandise.length === 0 ? (
                  <div className="border border-[#E5E5E5] bg-white p-10 text-center text-sm text-[#525252]">
                    No studio merchandise currently listed in this view.
                  </div>
                ) : (
                  <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                    {studioMerchandise.map(renderCard)}
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </div>

      <ArtworkCheckoutModal
        item={selectedItem}
        open={Boolean(selectedItem)}
        onOpenChange={(open) => {
          if (!open) setSelectedItem(null);
        }}
        onPurchaseComplete={() => {
          loadItems();
        }}
      />
    </div>
  );
}
