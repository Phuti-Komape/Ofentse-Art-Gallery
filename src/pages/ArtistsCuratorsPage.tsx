import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { fetchArtists } from '@/lib/api';
import type { Artist } from '@/types/database';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Reveal } from '@/components/ui/Reveal';

export function ArtistsCuratorsPage() {
  const [curators, setCurators] = useState<Artist[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchArtists()
      .then((data) => {
        if (!active) return;
        const filtered = data
          .filter((a) => {
            if (a.section === 'curator') return true;
            const roleLower = (a.role || '').toLowerCase();
            return roleLower.includes('curator') && !roleLower.includes('playshop');
          })
          .map((a) => ({
            ...a,
            name: (a.name || '').replace(/umphakathi/gi, 'UMPHAKATHI'),
            role: (a.role || '').replace(/umphakathi/gi, 'UMPHAKATHI'),
            bio: (a.bio || '').replace(/umphakathi/gi, 'UMPHAKATHI'),
            disciplines: Array.isArray(a.disciplines) ? a.disciplines : [],
          }));
        setCurators(filtered);
      })
      .catch(() => {
        if (active) setCurators([]);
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
            <h1 className="font-serif text-4xl sm:text-5xl text-[#111111]">Curators</h1>
            <p className="text-[15px] leading-relaxed text-[#525252]">
              Guest and collaborating curators shaping exhibition concepts, public dialogues, and
              curatorial writing with Ofentse Seshabela Studio and Projects.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 py-14 sm:py-20 space-y-10">
        {loading ? (
          <Skeleton className="h-[380px] w-full" />
        ) : (
          curators.map((curator, idx) => (
            <Reveal key={curator.id} delayMs={idx * 80}>
              <article className="border border-[#E5E5E5] bg-white p-6 sm:p-10 lg:p-12 grid gap-10 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-5">
                  <div className="aspect-[4/3] w-full overflow-hidden border border-[#E5E5E5] bg-[#F4F4F4]">
                    <img
                      src={curator.portrait_url}
                      alt={curator.name}
                      loading="lazy"
                      className="h-full w-full object-cover object-[60%_25%]"
                    />
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-5">
                  <div className="space-y-1.5">
                    <p className="text-xs tracking-[0.12em] text-[#737373]">{curator.role}</p>
                    <h2 className="font-serif text-3xl sm:text-4xl text-[#111111]">
                      {curator.name}
                    </h2>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {curator.disciplines.map((d) => (
                      <Badge key={d} variant="outline">
                        {d}
                      </Badge>
                    ))}
                  </div>

                  <p className="text-[15px] leading-[1.85] text-[#404040] editorial-measure">
                    {curator.bio}
                  </p>

                  <div className="pt-2">
                    <Link
                      to="/exhibitions/umphakathi-group-exhibition"
                      className="group inline-flex items-center gap-2 text-xs font-medium text-[#111111] underline underline-offset-4"
                    >
                      <span>View Curated UMPHAKATHI Group Exhibition</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                </div>
              </article>
            </Reveal>
          ))
        )}
      </section>
    </div>
  );
}
