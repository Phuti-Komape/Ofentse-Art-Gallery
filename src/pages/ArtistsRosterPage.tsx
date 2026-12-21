import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, FileDown } from 'lucide-react';
import { fetchArtists } from '@/lib/api';
import type { Artist } from '@/types/database';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Reveal } from '@/components/ui/Reveal';

function getArtistSlug(artist: Artist): string {
  if (artist.slug) return artist.slug;
  return artist.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function ArtistsRosterPage() {
  const [artists, setArtists] = useState<Artist[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchArtists()
      .then((data) => {
        if (!active) return;
        const filtered = data
          .filter((a) => (a.section ?? 'artist') === 'artist')
          .map((a) => ({
            ...a,
            name: (a.name || '').replace(/umphakathi/gi, 'UMPHAKATHI'),
            role: (a.role || '').replace(/umphakathi/gi, 'UMPHAKATHI'),
            bio: (a.bio || '').replace(/umphakathi/gi, 'UMPHAKATHI'),
            disciplines: Array.isArray(a.disciplines) ? a.disciplines : [],
          }));
        setArtists(filtered);
      })
      .catch(() => {
        if (active) setArtists([]);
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
            <h1 className="font-serif text-4xl sm:text-5xl text-[#111111]">Artists</h1>
            <p className="text-[15px] leading-relaxed text-[#525252]">
              Select an artist to view their full biography, selected works, and downloadable PDF
              catalogue.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 py-14 sm:py-20">
        {loading ? (
          <div className="grid gap-8 md:grid-cols-2">
            <Skeleton className="h-[460px] w-full" />
            <Skeleton className="h-[460px] w-full" />
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2">
            {artists.map((artist, idx) => {
              const slug = getArtistSlug(artist);
              return (
                <Reveal key={artist.id} delayMs={idx * 80}>
                  <Link
                    to={`/artists/${slug}`}
                    data-cursor="View"
                    className="group relative flex h-full flex-col border border-[#E5E5E5] bg-white transition-colors duration-300 hover:border-[#111111]"
                  >
                    <span className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[2px] origin-left scale-x-0 bg-[#111111] transition-transform duration-500 ease-out group-hover:scale-x-100" />
                    <div className="aspect-[16/11] w-full overflow-hidden border-b border-[#E5E5E5] bg-[#F4F4F4]">
                      <img
                        src={artist.portrait_url}
                        alt={artist.name}
                        loading="lazy"
                        className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                    </div>

                    <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-6">
                      <div className="space-y-3">
                        <div>
                          <p className="text-xs text-[#737373]">{artist.role}</p>
                          <h2 className="font-serif text-3xl text-[#111111] mt-1 transition-transform duration-300 group-hover:translate-x-1">
                            {artist.name}
                          </h2>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {artist.disciplines.map((d) => (
                            <Badge key={d} variant="muted">
                              {d}
                            </Badge>
                          ))}
                        </div>

                        <p className="text-sm text-[#525252] leading-relaxed line-clamp-3">
                          {artist.bio}
                        </p>
                      </div>

                      <div className="flex items-center justify-between border-t border-[#E5E5E5] pt-4 text-xs font-medium text-[#111111]">
                        <span className="inline-flex items-center gap-2">
                          <span>View Profile &amp; Works</span>
                          {artist.catalogue_pdf_url && (
                            <span className="inline-flex items-center gap-1 text-[#737373] font-normal">
                              · <FileDown className="h-3 w-3" /> PDF
                            </span>
                          )}
                        </span>
                        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
                      </div>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
