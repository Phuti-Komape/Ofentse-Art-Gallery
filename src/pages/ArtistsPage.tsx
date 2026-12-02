import { useEffect, useState } from 'react';
import { Upload } from 'lucide-react';
import { fetchArtists } from '@/lib/api';
import type { Artist } from '@/types/database';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ArtistSubmissionModal } from '@/components/modals/ArtistSubmissionModal';

export function ArtistsPage() {
  const [artists, setArtists] = useState<Artist[]>([]);
  const [loading, setLoading] = useState(true);
  const [submissionOpen, setSubmissionOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetchArtists()
      .then((data) => {
        if (active) setArtists(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const founder = artists.find((a) => a.featured) || artists[0];
  const facilitators = artists.filter((a) => a.id !== founder?.id);

  return (
    <div className="bg-[#FAFAFA]">
      {/* Header with Submit Your Work CTA */}
      <section className="border-b border-[#E5E5E5] bg-white">
        <div className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 py-14 sm:py-20">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <h1 className="font-serif text-4xl sm:text-5xl text-[#111111]">
                Artists &amp; Facilitators
              </h1>
              <p className="text-[15px] leading-relaxed text-[#525252]">
                Visual artists, specialist facilitators, curators, and educators shaping Ofentse
                Seshabela Studio and Projects exhibitions and the UMphakathi development programme.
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

      <section className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 py-14 sm:py-20 space-y-16">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-[420px] w-full" />
            ))}
          </div>
        ) : (
          <>
            {/* Founder Feature */}
            {founder && (
              <article className="border border-[#E5E5E5] bg-white p-6 sm:p-10 grid gap-8 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-4">
                  <div className="aspect-[3/4] w-full overflow-hidden border border-[#E5E5E5] bg-[#F4F4F4]">
                    <img
                      src={founder.portrait_url}
                      alt={founder.name}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                </div>
                <div className="lg:col-span-8 space-y-5">
                  <div className="space-y-1.5">
                    <p className="text-xs tracking-[0.12em] text-[#737373]">{founder.role}</p>
                    <h2 className="font-serif text-3xl sm:text-4xl text-[#111111]">
                      {founder.name}
                    </h2>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {founder.disciplines.map((tag) => (
                      <Badge key={tag} variant="outline">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <p className="text-[15px] leading-[1.8] text-[#404040] editorial-measure">
                    {founder.bio}
                  </p>
                </div>
              </article>
            )}

            {/* Facilitators & Collaborating Artists Grid */}
            <div className="space-y-6">
              <h2 className="font-serif text-3xl text-[#111111]">
                UMphakathi Facilitators &amp; Collaborators
              </h2>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {facilitators.map((artist) => (
                  <article
                    key={artist.id}
                    className="border border-[#E5E5E5] bg-white flex flex-col"
                  >
                    <div className="aspect-[4/4] w-full overflow-hidden border-b border-[#E5E5E5] bg-[#F4F4F4]">
                      <img
                        src={artist.portrait_url}
                        alt={artist.name}
                        loading="lazy"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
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
            </div>

            {/* Artist Submission Portal Banner */}
            <div className="border border-[#111111] bg-white p-8 sm:p-12 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="space-y-2 max-w-xl">
                <h2 className="font-serif text-3xl text-[#111111]">
                  Open Artist Submissions
                </h2>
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
      </section>

      <ArtistSubmissionModal open={submissionOpen} onOpenChange={setSubmissionOpen} />
    </div>
  );
}
