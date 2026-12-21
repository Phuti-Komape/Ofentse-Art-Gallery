import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, MapPin, User } from 'lucide-react';
import { fetchExhibitions } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { Exhibition, ExhibitionStatus } from '@/types/database';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Reveal } from '@/components/ui/Reveal';
import { StudioChannelSignup } from '@/components/layout/StudioChannelSignup';

type FilterTab = 'all' | ExhibitionStatus;

const FILTER_OPTIONS: { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'All Exhibitions' },
  { id: 'current', label: 'Current' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'past', label: 'Past' },
];

const REMOVED_SLUGS = new Set(['genesis', 'umphakathi-winter-salon', 'umphakathi-second-cycle']);

export function ExhibitionsPage() {
  const [exhibitions, setExhibitions] = useState<Exhibition[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterTab>('all');

  useEffect(() => {
    let active = true;
    fetchExhibitions()
      .then((data) => {
        if (!active) return;
        const cleaned = data
          .filter(
            (e) =>
              !REMOVED_SLUGS.has((e.slug || '').toLowerCase()) &&
              !(e.title || '').toLowerCase().includes('genesis') &&
              !(e.title || '').toLowerCase().includes('second cycle')
          )
          .map((e) => ({
            ...e,
            title: (e.title || '').replace(/umphakathi/gi, 'UMPHAKATHI'),
            subtitle: (e.subtitle || '').replace(/umphakathi/gi, 'UMPHAKATHI'),
            overview: (e.overview || '').replace(/umphakathi/gi, 'UMPHAKATHI'),
            gallery_urls: Array.isArray(e.gallery_urls) ? e.gallery_urls : [],
            participating_artists: Array.isArray(e.participating_artists)
              ? e.participating_artists
              : [],
            archive_links: Array.isArray(e.archive_links) ? e.archive_links : [],
          }));
        setExhibitions(cleaned);
      })
      .catch(() => {
        if (active) setExhibitions([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    if (filter === 'all') return exhibitions;
    return exhibitions.filter((e) => e.status === filter);
  }, [exhibitions, filter]);

  return (
    <div className="bg-[#FAFAFA]">
      {/* Exhibitions Directory Header */}
      <section className="border-b border-[#E5E5E5] bg-white">
        <div className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 pt-14 sm:pt-20 pb-10 space-y-6">
          <div className="max-w-2xl space-y-3">
            <h1 className="font-serif text-4xl sm:text-5xl text-[#111111]">Exhibitions</h1>
            <p className="text-[15px] leading-relaxed text-[#525252]">
              Curated solo and group presentations across Cape Town, connecting emerging and
              established artists with collectors, communities, and institutional audiences.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter exhibitions by timeline"
            className="flex flex-wrap gap-2 border-t border-[#E5E5E5] pt-6"
          >
            {FILTER_OPTIONS.map((tab) => {
              const count =
                tab.id === 'all'
                  ? exhibitions.length
                  : exhibitions.filter((e) => e.status === tab.id).length;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={filter === tab.id}
                  onClick={() => setFilter(tab.id)}
                  className={cn(
                    'px-4 py-2 text-xs font-medium transition-colors border',
                    filter === tab.id
                      ? 'border-[#111111] bg-[#111111] text-white'
                      : 'border-[#E5E5E5] bg-white text-[#525252] hover:border-[#111111] hover:text-[#111111]'
                  )}
                >
                  {tab.label} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Exhibitions Folder / Index Directory */}
      <section className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 py-14 sm:py-20 space-y-16">
        {loading ? (
          <Skeleton className="h-[360px] w-full" />
        ) : filtered.length === 0 ? (
          <div className="border border-[#E5E5E5] bg-white p-12 text-center space-y-2">
            <h2 className="font-serif text-2xl text-[#111111]">
              No exhibitions listed in this view yet
            </h2>
            <p className="text-sm text-[#525252]">
              Subscribe to Exhibition Opening Alerts below to receive announcements as new seasons
              are scheduled.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {filtered.map((exh, idx) => {
              const statusLabel =
                exh.status === 'current'
                  ? 'Current Exhibition'
                  : exh.status === 'upcoming'
                    ? 'Upcoming Exhibition'
                    : 'Past Exhibition';
              const targetPath = `/exhibitions/${encodeURIComponent(exh.slug || exh.id)}`;

              return (
                <Reveal key={exh.id} delayMs={idx * 80}>
                  <Link
                    to={targetPath}
                    className="group relative border border-[#E5E5E5] bg-white transition-colors duration-300 hover:border-[#111111] grid lg:grid-cols-12 overflow-hidden"
                  >
                    <span className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[2px] origin-left scale-x-0 bg-[#111111] transition-transform duration-500 ease-out group-hover:scale-x-100" />

                    {/* Exhibition Cover Preview */}
                    <div className="lg:col-span-5 aspect-[16/11] lg:aspect-auto w-full overflow-hidden bg-[#F4F4F4] border-b lg:border-b-0 lg:border-r border-[#E5E5E5]">
                      <img
                        src={exh.banner_url || '/assets/archive/umphakathi-poster.jpg'}
                        alt={exh.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                    </div>

                    {/* Exhibition Folder Metadata */}
                    <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-between space-y-6">
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant={exh.status === 'current' ? 'default' : 'outline'}>
                            {statusLabel}
                          </Badge>
                          {exh.gallery_urls.length > 0 && (
                            <Badge variant="muted">
                              {exh.gallery_urls.length} Installation Views
                            </Badge>
                          )}
                        </div>

                        <div className="space-y-1.5">
                          <h2 className="font-serif text-3xl sm:text-4xl text-[#111111] transition-transform duration-300 group-hover:translate-x-1">
                            {exh.title}
                          </h2>
                          {exh.subtitle && <p className="text-sm text-[#737373]">{exh.subtitle}</p>}
                        </div>

                        <p className="text-sm leading-[1.8] text-[#404040] line-clamp-3">
                          {exh.overview}
                        </p>

                        <div className="space-y-1.5 pt-1 text-xs text-[#525252]">
                          {exh.date_label && (
                            <div className="flex items-center gap-2">
                              <Calendar className="h-3.5 w-3.5 text-[#111111]" />
                              <span>{exh.date_label}</span>
                            </div>
                          )}
                          {exh.venue && (
                            <div className="flex items-center gap-2">
                              <MapPin className="h-3.5 w-3.5 text-[#111111]" />
                              <span>{exh.venue}</span>
                            </div>
                          )}
                          {exh.curator && (
                            <div className="flex items-center gap-2">
                              <User className="h-3.5 w-3.5 text-[#111111]" />
                              <span>Curated by {exh.curator}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-[#E5E5E5] pt-5 text-xs font-medium text-[#111111]">
                        <span>Open Exhibition, Film &amp; Installation Archive</span>
                        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
                      </div>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        )}

        {/* Single Clean Exhibition Channel Alert Box */}
        <Reveal>
          <StudioChannelSignup
            source="exhibitions"
            variant="card"
            heading="Exhibition Opening Alerts"
            description="Join the Exhibition Channel to receive email invitations whenever Ofentse Seshabela Studio and Projects opens a new solo or group presentation."
          />
        </Reveal>
      </section>
    </div>
  );
}
