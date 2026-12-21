import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, ExternalLink, MapPin, User, ZoomIn } from 'lucide-react';
import { fetchExhibitions } from '@/lib/api';
import { extractYouTubeEmbedUrl } from '@/lib/utils';
import type { Exhibition } from '@/types/database';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Reveal } from '@/components/ui/Reveal';
import { PosterLightbox } from '@/components/ui/PosterLightbox';

export function ExhibitionDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [exhibition, setExhibition] = useState<Exhibition | null>(null);
  const [loading, setLoading] = useState(true);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    fetchExhibitions()
      .then((data) => {
        if (!active) return;
        const decoded = decodeURIComponent(slug || '').toLowerCase();
        const found = data.find(
          (e) =>
            (e.slug || '').toLowerCase() === decoded || e.id.toLowerCase() === decoded
        );
        if (!found) {
          setExhibition(null);
          return;
        }
        setExhibition({
          ...found,
          title: (found.title || '').replace(/umphakathi/gi, 'UMPHAKATHI'),
          subtitle: (found.subtitle || '').replace(/umphakathi/gi, 'UMPHAKATHI'),
          overview: (found.overview || '').replace(/umphakathi/gi, 'UMPHAKATHI'),
          gallery_urls: Array.isArray(found.gallery_urls) ? found.gallery_urls : [],
          participating_artists: Array.isArray(found.participating_artists)
            ? found.participating_artists
            : [],
          archive_links: Array.isArray(found.archive_links) ? found.archive_links : [],
        });
      })
      .catch(() => {
        if (active) setExhibition(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const lightboxImages = useMemo(() => {
    if (!exhibition) return [];
    const list: { src: string; caption: string }[] = [];
    if (exhibition.banner_url) {
      list.push({ src: exhibition.banner_url, caption: `${exhibition.title} — Cover` });
    }
    exhibition.gallery_urls.forEach((url, idx) => {
      if (!list.some((item) => item.src === url)) {
        list.push({ src: url, caption: `${exhibition.title} — Installation View ${idx + 1}` });
      }
    });
    return list;
  }, [exhibition]);

  const activeLightbox = lightboxIdx !== null ? lightboxImages[lightboxIdx] ?? null : null;

  if (loading) {
    return (
      <div className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 py-16 space-y-8">
        <Skeleton className="h-7 w-44" />
        <Skeleton className="h-[460px] w-full" />
      </div>
    );
  }

  if (!exhibition) {
    return (
      <div className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl text-[#111111]">Exhibition not found</h1>
        <Button asChild variant="outline">
          <Link to="/exhibitions">Back to Exhibitions</Link>
        </Button>
      </div>
    );
  }

  const embedUrl = extractYouTubeEmbedUrl(exhibition.youtube_url);
  const statusLabel =
    exhibition.status === 'current'
      ? 'Current Exhibition'
      : exhibition.status === 'upcoming'
        ? 'Upcoming Exhibition'
        : 'Past Exhibition';

  return (
    <div className="bg-[#FAFAFA]">
      {/* Breadcrumb & Exhibition Overview */}
      <section className="border-b border-[#E5E5E5] bg-white">
        <div className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 py-12 sm:py-16 space-y-8">
          <Link
            to="/exhibitions"
            className="inline-flex items-center gap-2 text-xs text-[#525252] transition-colors hover:text-[#111111]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Exhibitions</span>
          </Link>

          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5 space-y-5">
              <Badge variant={exhibition.status === 'current' ? 'default' : 'outline'}>
                {statusLabel}
              </Badge>

              <div className="space-y-1.5">
                <h1 className="font-serif text-4xl sm:text-5xl text-[#111111] leading-tight">
                  {exhibition.title}
                </h1>
                {exhibition.subtitle && (
                  <p className="text-sm text-[#525252]">{exhibition.subtitle}</p>
                )}
              </div>

              <div className="space-y-2 border-y border-[#E5E5E5] py-4 text-xs text-[#525252]">
                {exhibition.date_label && (
                  <div className="flex items-center gap-2.5">
                    <Calendar className="h-3.5 w-3.5 shrink-0 text-[#111111]" />
                    <span>{exhibition.date_label}</span>
                  </div>
                )}
                {exhibition.venue && (
                  <div className="flex items-center gap-2.5">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#111111]" />
                    <span>{exhibition.venue}</span>
                  </div>
                )}
                {exhibition.curator && (
                  <div className="flex items-center gap-2.5">
                    <User className="h-3.5 w-3.5 shrink-0 text-[#111111]" />
                    <span>Curated by {exhibition.curator}</span>
                  </div>
                )}
              </div>

              <p className="text-[15px] leading-[1.85] text-[#404040]">{exhibition.overview}</p>

              {exhibition.participating_artists.length > 0 && (
                <div className="space-y-2 pt-2">
                  <div className="text-xs font-medium text-[#737373]">Participating Artists</div>
                  <p className="text-xs leading-relaxed text-[#333333]">
                    {exhibition.participating_artists.join(', ')}
                  </p>
                </div>
              )}
            </div>

            <div className="lg:col-span-7 space-y-6">
              {/* Exhibition Cover Image Before YouTube Video */}
              {exhibition.banner_url && (
                <button
                  type="button"
                  onClick={() => setLightboxIdx(0)}
                  aria-label={`Zoom cover image for ${exhibition.title}`}
                  className="group relative block w-full overflow-hidden border border-[#E5E5E5] bg-[#FAFAFA] p-3 text-left"
                >
                  <div className="aspect-[16/11] w-full overflow-hidden bg-white">
                    <img
                      src={exhibition.banner_url}
                      alt={`${exhibition.title} cover`}
                      className="h-full w-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                    />
                  </div>
                  <span className="absolute right-5 bottom-5 inline-flex h-9 w-9 items-center justify-center bg-[#111111]/85 text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <ZoomIn className="h-4 w-4" />
                  </span>
                </button>
              )}

              {/* Embedded YouTube Documentary Showcase */}
              {embedUrl && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-[#525252]">
                    <span>Exhibition Film &amp; Documentary</span>
                    <a
                      href={exhibition.youtube_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 underline hover:text-[#111111]"
                    >
                      Watch on YouTube
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                  <div className="aspect-video w-full border border-[#E5E5E5] bg-black">
                    <iframe
                      src={embedUrl}
                      title={`${exhibition.title} YouTube showcase`}
                      className="h-full w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Installation Photo Gallery (Zoomable Lightbox) */}
      <section className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 py-14 sm:py-20 space-y-10">
        {exhibition.gallery_urls.length > 0 && (
          <div className="space-y-6">
            <Reveal>
              <div className="border-b border-[#E5E5E5] pb-4 flex items-baseline justify-between gap-4">
                <h2 className="font-serif text-3xl text-[#111111]">
                  Installation &amp; Archive Views
                </h2>
                <span className="text-xs text-[#737373]">
                  {exhibition.gallery_urls.length} views · Click any image to zoom
                </span>
              </div>
            </Reveal>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {exhibition.gallery_urls.map((imgUrl, idx) => {
                const targetLightboxIndex = lightboxImages.findIndex((item) => item.src === imgUrl);
                return (
                  <Reveal key={`${exhibition.id}-img-${idx}`} delayMs={(idx % 4) * 55}>
                    <button
                      type="button"
                      onClick={() => setLightboxIdx(targetLightboxIndex >= 0 ? targetLightboxIndex : 0)}
                      className="group relative block w-full overflow-hidden border border-[#E5E5E5] bg-white aspect-[4/3] transition-colors hover:border-[#111111]"
                    >
                      <img
                        src={imgUrl}
                        alt={`${exhibition.title} installation view ${idx + 1}`}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                      <span className="absolute right-2.5 bottom-2.5 inline-flex h-8 w-8 items-center justify-center bg-[#111111]/85 text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                        <ZoomIn className="h-3.5 w-3.5" />
                      </span>
                    </button>
                  </Reveal>
                );
              })}
            </div>
          </div>
        )}

        {/* Archive Links */}
        {exhibition.archive_links && exhibition.archive_links.length > 0 && (
          <Reveal>
            <div className="flex flex-wrap gap-3 border-t border-[#E5E5E5] pt-8">
              {exhibition.archive_links.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 border border-[#E5E5E5] bg-white px-4 py-2.5 text-xs text-[#111111] transition-colors hover:border-[#111111]"
                >
                  <span>{link.label}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              ))}
            </div>
          </Reveal>
        )}
      </section>

      <PosterLightbox
        open={Boolean(activeLightbox)}
        src={activeLightbox?.src || ''}
        alt={activeLightbox?.caption || ''}
        title={activeLightbox?.caption}
        subtitle={exhibition.venue}
        onClose={() => setLightboxIdx(null)}
        onPrev={
          lightboxImages.length > 1
            ? () =>
                setLightboxIdx((i) =>
                  i === null ? 0 : i === 0 ? lightboxImages.length - 1 : i - 1
                )
            : undefined
        }
        onNext={
          lightboxImages.length > 1
            ? () =>
                setLightboxIdx((i) =>
                  i === null ? 0 : i === lightboxImages.length - 1 ? 0 : i + 1
                )
            : undefined
        }
      />
    </div>
  );
}
