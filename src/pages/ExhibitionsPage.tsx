import { useEffect, useMemo, useState } from 'react';
import { Calendar, ExternalLink, MapPin, User } from 'lucide-react';
import { fetchExhibitions } from '@/lib/api';
import { cn, extractYouTubeEmbedUrl } from '@/lib/utils';
import type { Exhibition, ExhibitionStatus } from '@/types/database';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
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
  const [lightboxImage, setLightboxImage] = useState<{ src: string; caption: string } | null>(null);

  useEffect(() => {
    let active = true;
    fetchExhibitions()
      .then((data) => {
        if (!active) return;
        const cleaned = data
          .filter(
            (e) =>
              !REMOVED_SLUGS.has((e.slug || '').toLowerCase()) &&
              !e.title.toLowerCase().includes('genesis') &&
              !e.title.toLowerCase().includes('second cycle')
          )
          .map((e) => ({
            ...e,
            title: e.title.replace(/umphakathi/gi, 'UMPHAKATHI'),
            subtitle: (e.subtitle || '').replace(/umphakathi/gi, 'UMPHAKATHI'),
            overview: (e.overview || '').replace(/umphakathi/gi, 'UMPHAKATHI'),
          }));
        setExhibitions(cleaned);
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
      {/* Page Header */}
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

      {/* Exhibitions List */}
      <section className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 py-14 sm:py-20 space-y-16">
        {loading ? (
          <Skeleton className="h-[480px] w-full" />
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
          filtered.map((exh) => {
            const embedUrl = extractYouTubeEmbedUrl(exh.youtube_url);
            const statusLabel =
              exh.status === 'current'
                ? 'Current Exhibition'
                : exh.status === 'upcoming'
                  ? 'Upcoming Exhibition'
                  : 'Past Exhibition';

            return (
              <article
                key={exh.id}
                className="border border-[#E5E5E5] bg-white p-6 sm:p-10 lg:p-12 space-y-10"
              >
                {/* Header & Cover + YouTube Showcase */}
                <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
                  <div className="lg:col-span-5 space-y-5">
                    <Badge variant={exh.status === 'current' ? 'default' : 'outline'}>
                      {statusLabel}
                    </Badge>
                    <div className="space-y-1.5">
                      <h2 className="font-serif text-3xl sm:text-4xl text-[#111111] leading-tight">
                        {exh.title}
                      </h2>
                      {exh.subtitle && <p className="text-sm text-[#525252]">{exh.subtitle}</p>}
                    </div>

                    <div className="space-y-2 border-y border-[#E5E5E5] py-4 text-xs text-[#525252]">
                      {exh.date_label && (
                        <div className="flex items-center gap-2.5">
                          <Calendar className="h-3.5 w-3.5 shrink-0 text-[#111111]" />
                          <span>{exh.date_label}</span>
                        </div>
                      )}
                      {exh.venue && (
                        <div className="flex items-center gap-2.5">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#111111]" />
                          <span>{exh.venue}</span>
                        </div>
                      )}
                      {exh.curator && (
                        <div className="flex items-center gap-2.5">
                          <User className="h-3.5 w-3.5 shrink-0 text-[#111111]" />
                          <span>Curated by {exh.curator}</span>
                        </div>
                      )}
                    </div>

                    <p className="text-sm leading-[1.8] text-[#404040]">{exh.overview}</p>

                    {exh.participating_artists.length > 0 && (
                      <div className="space-y-2 pt-2">
                        <div className="text-xs font-medium text-[#737373]">
                          Participating Artists
                        </div>
                        <p className="text-xs leading-relaxed text-[#333333]">
                          {exh.participating_artists.join(', ')}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-7 space-y-6">
                    {/* Exhibition Cover / Poster Preview Displayed Before YouTube Video */}
                    {exh.banner_url && (
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxImage({ src: exh.banner_url, caption: exh.title })
                        }
                        className="group block w-full overflow-hidden border border-[#E5E5E5] bg-[#FAFAFA] p-3 text-left"
                      >
                        <div className="aspect-[16/11] w-full overflow-hidden bg-white">
                          <img
                            src={exh.banner_url}
                            alt={`${exh.title} exhibition cover`}
                            className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.015]"
                          />
                        </div>
                      </button>
                    )}

                    {/* Embedded YouTube Documentary Showcase */}
                    {embedUrl && (
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between text-xs text-[#525252]">
                          <span>Exhibition Film &amp; Documentary</span>
                          <a
                            href={exh.youtube_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 underline hover:text-[#111111]"
                          >
                            Watch on YouTube
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                        <div className="aspect-video w-full border border-[#E5E5E5] bg-black">
                          <iframe
                            src={embedUrl}
                            title={`${exh.title} YouTube showcase`}
                            className="h-full w-full"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Installation & Gallery Shots */}
                {exh.gallery_urls.length > 0 && (
                  <div className="space-y-4 border-t border-[#E5E5E5] pt-8">
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif text-2xl text-[#111111]">
                        Installation &amp; Archive Views
                      </h3>
                      <span className="text-xs text-[#737373]">Click any frame to enlarge</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                      {exh.gallery_urls.map((imgUrl, idx) => (
                        <button
                          key={`${exh.id}-img-${idx}`}
                          type="button"
                          onClick={() =>
                            setLightboxImage({
                              src: imgUrl,
                              caption: `${exh.title} — View ${idx + 1}`,
                            })
                          }
                          className="group overflow-hidden border border-[#E5E5E5] bg-[#F4F4F4] aspect-[4/3]"
                        >
                          <img
                            src={imgUrl}
                            alt={`${exh.title} installation view ${idx + 1}`}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Archive Links */}
                {exh.archive_links && exh.archive_links.length > 0 && (
                  <div className="flex flex-wrap gap-3 border-t border-[#E5E5E5] pt-6">
                    {exh.archive_links.map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 border border-[#E5E5E5] bg-[#FAFAFA] px-3.5 py-2 text-xs text-[#111111] transition-colors hover:border-[#111111]"
                      >
                        <span>{link.label}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ))}
                  </div>
                )}
              </article>
            );
          })
        )}

        {/* Single Clean Exhibition Channel Alert Box (footer newsletter is omitted on /exhibitions) */}
        <StudioChannelSignup
          source="exhibitions"
          variant="card"
          heading="Exhibition Opening Alerts"
          description="Join the Exhibition Channel to receive email invitations whenever Ofentse Seshabela Studio and Projects opens a new solo or group presentation."
        />
      </section>

      {/* Lightbox Dialog */}
      <Dialog open={Boolean(lightboxImage)} onOpenChange={(open) => !open && setLightboxImage(null)}>
        <DialogContent className="max-w-4xl p-4 sm:p-6">
          <DialogHeader className="mb-3">
            <DialogTitle className="text-xl">{lightboxImage?.caption}</DialogTitle>
          </DialogHeader>
          {lightboxImage && (
            <div className="bg-[#FAFAFA] border border-[#E5E5E5] p-2">
              <img
                src={lightboxImage.src}
                alt={lightboxImage.caption}
                className="max-h-[75vh] w-full object-contain mx-auto"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
