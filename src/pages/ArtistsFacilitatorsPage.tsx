import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ZoomIn } from 'lucide-react';
import { fetchArtists } from '@/lib/api';
import type { Artist } from '@/types/database';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Reveal } from '@/components/ui/Reveal';
import { PosterLightbox } from '@/components/ui/PosterLightbox';

export function ArtistsFacilitatorsPage() {
  const [facilitators, setFacilitators] = useState<Artist[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const lightbox = lightboxIdx !== null ? facilitators[lightboxIdx] ?? null : null;

  useEffect(() => {
    let active = true;
    fetchArtists()
      .then((data) => {
        if (!active) return;
        const filtered = data
          .filter((a) => {
            if (a.section === 'facilitator') return true;
            const roleLower = (a.role || '').toLowerCase();
            return roleLower.includes('facilitator') || roleLower.includes('playshop');
          })
          .map((a) => ({
            ...a,
            name: (a.name || '').replace(/umphakathi/gi, 'UMPHAKATHI'),
            role: (a.role || '').replace(/umphakathi/gi, 'UMPHAKATHI'),
            bio: (a.bio || '').replace(/umphakathi/gi, 'UMPHAKATHI'),
            disciplines: Array.isArray(a.disciplines) ? a.disciplines : [],
          }));
        setFacilitators(filtered);
      })
      .catch(() => {
        if (active) setFacilitators([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="bg-[#FAFAFA]">
      <section className="border-b border-[#E5E5E5] bg-white">
        <div className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 py-12 sm:py-16 space-y-5">
          <Link
            to="/artists"
            className="inline-flex items-center gap-2 text-xs text-[#525252] transition-colors hover:text-[#111111]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Artists Directory</span>
          </Link>

          <div className="max-w-2xl space-y-2">
            <h1 className="font-serif text-4xl sm:text-5xl text-[#111111]">Facilitators</h1>
            <p className="text-[15px] leading-relaxed text-[#525252]">
              Practising artists and specialist facilitators who led the seven UMPHAKATHI Playshops.
              Click any poster to open the full-screen lightbox viewer.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 py-14 sm:py-20">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-[460px] w-full" />
            ))}
          </div>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {facilitators.map((facilitator, idx) => (
              <Reveal key={facilitator.id} delayMs={(idx % 3) * 70}>
                <article className="group border border-[#E5E5E5] bg-white flex h-full flex-col transition-colors duration-300 hover:border-[#111111]">
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    data-cursor="Zoom"
                    aria-label={`Expand playshop poster for ${facilitator.name}`}
                    className="relative aspect-[3/4] w-full overflow-hidden border-b border-[#E5E5E5] bg-[#111111] text-left"
                  >
                    <img
                      src={facilitator.portrait_url}
                      alt={`${facilitator.name} — ${facilitator.role}`}
                      loading="lazy"
                      className="h-full w-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                    <span className="absolute right-3 bottom-3 inline-flex h-9 w-9 items-center justify-center bg-[#111111]/85 text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                      <ZoomIn className="h-4 w-4" />
                    </span>
                  </button>

                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      <div>
                        <h2 className="font-serif text-2xl text-[#111111] transition-transform duration-300 group-hover:translate-x-1">
                          {facilitator.name}
                        </h2>
                        <p className="text-xs text-[#737373] mt-0.5">{facilitator.role}</p>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {facilitator.disciplines.map((d) => (
                          <Badge key={d} variant="muted">
                            {d}
                          </Badge>
                        ))}
                      </div>
                      <p className="text-sm text-[#525252] leading-relaxed">{facilitator.bio}</p>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <PosterLightbox
        open={Boolean(lightbox)}
        src={lightbox?.portrait_url || ''}
        alt={lightbox ? `${lightbox.name} — ${lightbox.role}` : ''}
        title={lightbox?.name}
        subtitle={lightbox?.role}
        onClose={() => setLightboxIdx(null)}
        onPrev={
          facilitators.length > 1
            ? () =>
                setLightboxIdx((i) =>
                  i === null ? 0 : i === 0 ? facilitators.length - 1 : i - 1
                )
            : undefined
        }
        onNext={
          facilitators.length > 1
            ? () =>
                setLightboxIdx((i) =>
                  i === null ? 0 : i === facilitators.length - 1 ? 0 : i + 1
                )
            : undefined
        }
      />
    </div>
  );
}
