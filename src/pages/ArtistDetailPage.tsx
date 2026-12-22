import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, FileDown } from 'lucide-react';
import { fetchArtists, fetchCatalogueItems } from '@/lib/api';
import type { Artist, ArtistWork } from '@/types/database';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Reveal } from '@/components/ui/Reveal';
import { PosterLightbox } from '@/components/ui/PosterLightbox';

// Toggle to true once dedicated artist catalogue PDFs are uploaded via /admin
const SHOW_ARTIST_CATALOGUE_DOWNLOAD = false;

function slugifyName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function ArtistDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [artist, setArtist] = useState<Artist | null>(null);
  const [works, setWorks] = useState<ArtistWork[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const lightbox = lightboxIdx !== null ? works[lightboxIdx] ?? null : null;

  useEffect(() => {
    let active = true;
    Promise.all([fetchArtists(), fetchCatalogueItems()])
      .then(([allArtists, catalogue]) => {
        if (!active) return;
        const found = allArtists.find(
          (a) => (a.slug && a.slug === slug) || slugifyName(a.name) === slug
        );
        if (!found) {
          setArtist(null);
          return;
        }
        const normalized: Artist = {
          ...found,
          name: (found.name || '').replace(/umphakathi/gi, 'UMPHAKATHI'),
          role: (found.role || '').replace(/umphakathi/gi, 'UMPHAKATHI'),
          bio: (found.bio || '').replace(/umphakathi/gi, 'UMPHAKATHI'),
          disciplines: Array.isArray(found.disciplines) ? found.disciplines : [],
        };
        setArtist(normalized);

        // Combine curated artist works, works_urls, and live catalogue works by this artist
        const combined: ArtistWork[] = [];
        if (Array.isArray(found.works) && found.works.length > 0) {
          combined.push(...found.works);
        }
        if (Array.isArray(found.works_urls) && found.works_urls.length > 0) {
          found.works_urls.forEach((url, i) => {
            if (url && !combined.some((w) => w.image_url === url)) {
              combined.push({
                title: `${normalized.name} — Work ${i + 1}`,
                medium: normalized.disciplines.join(', '),
                image_url: url,
              });
            }
          });
        }
        catalogue
          .filter(
            (item) => (item.artist_name || '').toLowerCase() === normalized.name.toLowerCase()
          )
          .forEach((item) => {
            if (item.image_url && !combined.some((w) => w.image_url === item.image_url)) {
              combined.push({
                title: item.title,
                medium: [item.medium, item.dimensions].filter(Boolean).join(' · '),
                year: item.year,
                image_url: item.image_url,
              });
            }
          });

        setWorks(combined);
      })
      .catch(() => {
        if (active) {
          setArtist(null);
          setWorks([]);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 py-16 space-y-8">
        <Skeleton className="h-8 w-44" />
        <Skeleton className="h-[380px] w-full" />
      </div>
    );
  }

  if (!artist) {
    return (
      <div className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl text-[#111111]">Artist profile not found</h1>
        <Button asChild variant="outline">
          <Link to="/artists/roster">Return to Artists</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-[#FAFAFA]">
      {/* Back Breadcrumb + Artist Bio & Portrait (Structured like /about profile) */}
      <section className="border-b border-[#E5E5E5] bg-white">
        <div className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 py-12 sm:py-16 space-y-8">
          <Link
            to="/artists/roster"
            className="inline-flex items-center gap-2 text-xs text-[#525252] transition-colors hover:text-[#111111]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Artists</span>
          </Link>

          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <div className="border border-[#E5E5E5] bg-[#FAFAFA] p-3">
                <div
                  className={`${
                    artist.slug === 'umphakathi-2023-artists' ? 'aspect-[4/3]' : 'aspect-[4/5]'
                  } w-full overflow-hidden bg-[#F4F4F4]`}
                >
                  <img
                    src={artist.portrait_url}
                    alt={artist.name}
                    className={`h-full w-full object-cover ${
                      artist.slug === 'umphakathi-2023-artists' ? 'object-center' : 'object-top'
                    }`}
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2">
                <p className="text-xs tracking-[0.12em] text-[#737373]">{artist.role}</p>
                <h1 className="font-serif text-4xl sm:text-5xl text-[#111111] leading-tight">
                  {artist.name}
                </h1>
              </div>

              <div className="flex flex-wrap gap-2">
                {artist.disciplines.map((tag) => (
                  <Badge key={tag} variant="outline">
                    {tag}
                  </Badge>
                ))}
              </div>

              <p className="text-[15px] leading-[1.85] text-[#404040] editorial-measure">
                {artist.bio}
              </p>

              {/* Downloadable Artist Catalogue (PDF) — hidden until dedicated catalogue PDF is ready */}
              {SHOW_ARTIST_CATALOGUE_DOWNLOAD && artist.catalogue_pdf_url && (
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Button asChild size="lg">
                    <a
                      href={artist.catalogue_pdf_url}
                      target="_blank"
                      rel="noreferrer"
                      download
                    >
                      <FileDown className="h-4 w-4" />
                      Download Artist Catalogue (PDF)
                    </a>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Artist's Artworks Grid Directly Underneath Name & Bio */}
      <section className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 py-14 sm:py-20 space-y-10">
        <Reveal>
          <div className="border-b border-[#E5E5E5] pb-4 flex items-baseline justify-between gap-4">
            <h2 className="font-serif text-3xl text-[#111111]">Artworks</h2>
            {works.length > 0 && (
              <span className="text-xs text-[#737373]">
                {works.length} {works.length === 1 ? 'artwork' : 'artworks'} · Click any frame to
                zoom
              </span>
            )}
          </div>
        </Reveal>

        {works.length === 0 ? (
          <div className="border border-[#E5E5E5] bg-white px-6 py-16 text-center space-y-2">
            <p className="font-serif text-2xl text-[#111111]">New artworks coming soon.</p>
            <p className="text-sm text-[#525252]">
              Subscribe to our Newsletter below to be notified as new studio works are released.
            </p>
          </div>
        ) : (
          <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {works.map((work, idx) => (
              <Reveal key={`${work.title}-${idx}`} delayMs={(idx % 3) * 70}>
                <article
                  role="button"
                  tabIndex={0}
                  data-cursor="View"
                  onClick={() => setLightboxIdx(idx)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setLightboxIdx(idx);
                    }
                  }}
                  className="group cursor-pointer flex flex-col"
                >
                  <div className="aspect-[4/4] w-full overflow-hidden border border-[#E5E5E5] bg-white p-4 transition-colors duration-300 group-hover:border-[#111111]">
                    <img
                      src={work.image_url}
                      alt={work.title}
                      loading="lazy"
                      className="h-full w-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="pt-4 space-y-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-serif text-[22px] italic text-[#111111] leading-snug transition-transform duration-300 group-hover:translate-x-1">
                        {work.title}
                      </h3>
                      {work.year && (
                        <span className="text-xs text-[#737373] shrink-0">{work.year}</span>
                      )}
                    </div>
                    {work.medium && <p className="text-xs text-[#737373]">{work.medium}</p>}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <PosterLightbox
        open={Boolean(lightbox)}
        src={lightbox?.image_url || ''}
        alt={lightbox?.title || ''}
        title={lightbox?.title}
        subtitle={[artist.name, lightbox?.medium, lightbox?.year].filter(Boolean).join(' · ')}
        onClose={() => setLightboxIdx(null)}
        onPrev={
          works.length > 1
            ? () => setLightboxIdx((i) => (i === null ? 0 : i === 0 ? works.length - 1 : i - 1))
            : undefined
        }
        onNext={
          works.length > 1
            ? () => setLightboxIdx((i) => (i === null ? 0 : i === works.length - 1 ? 0 : i + 1))
            : undefined
        }
      />
    </div>
  );
}
