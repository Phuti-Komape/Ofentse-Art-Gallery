import { useEffect, useMemo, useState } from 'react';
import { Upload } from 'lucide-react';
import { fetchArtists } from '@/lib/api';
import type { Artist } from '@/types/database';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ArtistSubmissionModal } from '@/components/modals/ArtistSubmissionModal';

function inferSection(artist: Artist): 'artist' | 'facilitator' | 'curator' {
  if (artist.section) return artist.section;
  const roleLower = (artist.role || '').toLowerCase();
  if (roleLower.includes('curator') && !roleLower.includes('playshop')) return 'curator';
  if (roleLower.includes('facilitator') || roleLower.includes('playshop')) return 'facilitator';
  return 'artist';
}

export function ArtistsPage() {
  const [artists, setArtists] = useState<Artist[]>([]);
  const [loading, setLoading] = useState(true);
  const [submissionOpen, setSubmissionOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetchArtists()
      .then((data) => {
        if (!active) return;
        const normalized = data.map((a) => ({
          ...a,
          name: a.name.replace(/umphakathi/gi, 'UMPHAKATHI'),
          role: (a.role || '').replace(/umphakathi/gi, 'UMPHAKATHI'),
          bio: (a.bio || '').replace(/umphakathi/gi, 'UMPHAKATHI'),
        }));
        setArtists(normalized);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const artistEntries = useMemo(
    () => artists.filter((a) => inferSection(a) === 'artist'),
    [artists]
  );
  const facilitatorEntries = useMemo(
    () => artists.filter((a) => inferSection(a) === 'facilitator'),
    [artists]
  );
  const curatorEntries = useMemo(
    () => artists.filter((a) => inferSection(a) === 'curator'),
    [artists]
  );

  return (
    <div className="bg-[#FAFAFA]">
      {/* Page Header with Submit Your Work CTA */}
      <section className="border-b border-[#E5E5E5] bg-white">
        <div className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 py-14 sm:py-20">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <h1 className="font-serif text-4xl sm:text-5xl text-[#111111]">
                Artists, Facilitators &amp; Curators
              </h1>
              <p className="text-[15px] leading-relaxed text-[#525252]">
                Visual artists, specialist playshop facilitators, and curators collaborating with
                Ofentse Seshabela Studio and Projects across Cape Town exhibitions and the
                UMPHAKATHI development programme.
              </p>
            </div>
            <div className="shrink-0">
              <Button size="lg" onClick={() => setSubmissionOpen(true)}>
                <Upload className="h-4 w-4" />
                Submit Your Work
              </Button>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 py-14 sm:py-20 space-y-20">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-[420px] w-full" />
            ))}
          </div>
        ) : (
          <>
            {/* SECTION 1: ARTISTS */}
            <section aria-labelledby="section-artists" className="space-y-8">
              <div className="border-b border-[#E5E5E5] pb-4 flex items-baseline justify-between gap-4">
                <h2 id="section-artists" className="font-serif text-3xl sm:text-4xl text-[#111111]">
                  Artists
                </h2>
                <span className="text-xs text-[#737373]">{artistEntries.length} profiles</span>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                {artistEntries.map((artist) => (
                  <article
                    key={artist.id}
                    className="border border-[#E5E5E5] bg-white flex flex-col"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden border-b border-[#E5E5E5] bg-[#F4F4F4]">
                      <img
                        src={artist.portrait_url}
                        alt={artist.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-3">
                        <div>
                          <h3 className="font-serif text-2xl text-[#111111]">{artist.name}</h3>
                          <p className="text-xs text-[#737373] mt-0.5">{artist.role}</p>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {artist.disciplines.map((d) => (
                            <Badge key={d} variant="muted">
                              {d}
                            </Badge>
                          ))}
                        </div>
                        <p className="text-sm text-[#525252] leading-relaxed">{artist.bio}</p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* SECTION 2: FACILITATORS (Current Playshop Posters Preserved Here) */}
            <section aria-labelledby="section-facilitators" className="space-y-8">
              <div className="border-b border-[#E5E5E5] pb-4 flex items-baseline justify-between gap-4">
                <div>
                  <h2
                    id="section-facilitators"
                    className="font-serif text-3xl sm:text-4xl text-[#111111]"
                  >
                    Facilitators
                  </h2>
                  <p className="text-sm text-[#525252] mt-1">
                    Practising artists and specialists who led the UMPHAKATHI Playshop series.
                  </p>
                </div>
                <span className="text-xs text-[#737373] shrink-0">
                  {facilitatorEntries.length} facilitators
                </span>
              </div>

              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {facilitatorEntries.map((facilitator) => (
                  <article
                    key={facilitator.id}
                    className="border border-[#E5E5E5] bg-white flex flex-col"
                  >
                    <div className="aspect-[3/4] w-full overflow-hidden border-b border-[#E5E5E5] bg-[#111111]">
                      <img
                        src={facilitator.portrait_url}
                        alt={`${facilitator.name} — ${facilitator.role}`}
                        loading="lazy"
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-3">
                        <div>
                          <h3 className="font-serif text-2xl text-[#111111]">
                            {facilitator.name}
                          </h3>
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
                ))}
              </div>
            </section>

            {/* SECTION 3: CURATORS */}
            <section aria-labelledby="section-curators" className="space-y-8">
              <div className="border-b border-[#E5E5E5] pb-4 flex items-baseline justify-between gap-4">
                <h2 id="section-curators" className="font-serif text-3xl sm:text-4xl text-[#111111]">
                  Curators
                </h2>
                <span className="text-xs text-[#737373]">{curatorEntries.length} curators</span>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                {curatorEntries.map((curator) => (
                  <article
                    key={curator.id}
                    className="border border-[#E5E5E5] bg-white flex flex-col"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden border-b border-[#E5E5E5] bg-[#F4F4F4]">
                      <img
                        src={curator.portrait_url}
                        alt={curator.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-3">
                        <div>
                          <h3 className="font-serif text-2xl text-[#111111]">{curator.name}</h3>
                          <p className="text-xs text-[#737373] mt-0.5">{curator.role}</p>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {curator.disciplines.map((d) => (
                            <Badge key={d} variant="muted">
                              {d}
                            </Badge>
                          ))}
                        </div>
                        <p className="text-sm text-[#525252] leading-relaxed">{curator.bio}</p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Artist Submission Portal Banner */}
            <div className="border border-[#111111] bg-white p-8 sm:p-12 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="space-y-2 max-w-xl">
                <h2 className="font-serif text-3xl text-[#111111]">Open Artist Submissions</h2>
                <p className="text-sm text-[#525252] leading-relaxed">
                  Emerging and established visual artists in South Africa can submit works digitally
                  or schedule a physical drop-off at 101 Plein Street, Cape Town for catalogue
                  consideration and seasonal group exhibitions.
                </p>
              </div>
              <Button size="lg" onClick={() => setSubmissionOpen(true)} className="shrink-0">
                Open Submission Portal
              </Button>
            </div>
          </>
        )}
      </div>

      <ArtistSubmissionModal open={submissionOpen} onOpenChange={setSubmissionOpen} />
    </div>
  );
}
