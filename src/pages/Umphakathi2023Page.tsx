import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Calendar, ExternalLink, MapPin, User } from 'lucide-react';
import { fetchProjects } from '@/lib/api';
import type { StudioProject } from '@/types/database';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export function Umphakathi2023Page() {
  const [projects, setProjects] = useState<StudioProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<StudioProject | null>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  useEffect(() => {
    let active = true;
    fetchProjects()
      .then((data) => {
        if (!active) return;
        const normalized = data.map((p) => ({
          ...p,
          programme: (p.programme || '').replace(/umphakathi/gi, 'UMPHAKATHI'),
          title: p.title.replace(/umphakathi/gi, 'UMPHAKATHI'),
          summary: (p.summary || '').replace(/umphakathi/gi, 'UMPHAKATHI'),
          facilitator_notes: (p.facilitator_notes || '').replace(/umphakathi/gi, 'UMPHAKATHI'),
        }));
        setProjects(normalized);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function openProject(proj: StudioProject) {
    setSelected(proj);
    setActivePhotoIndex(0);
  }

  return (
    <div className="bg-[#FAFAFA]">
      {/* Dedicated UMPHAKATHI 2023 Header */}
      <section className="border-b border-[#E5E5E5] bg-white">
        <div className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 py-12 sm:py-16 space-y-6">
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-xs text-[#525252] transition-colors hover:text-[#111111]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Projects</span>
          </Link>

          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs tracking-[0.14em] text-[#737373]">
                UMPHAKATHI 2023 · Flagship Programme
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl text-[#111111] leading-tight">
                UMPHAKATHI – Artist Development Programme
              </h1>
              <p className="text-[15px] leading-[1.8] text-[#404040] editorial-measure">
                UMPHAKATHI is Ofentse Seshabela Studio and Projects&apos; ongoing artist-development
                initiative, created to provide practical artistic learning, mentorship, and
                exhibition opportunities for emerging artists. Implemented in 2023 at Peter Clarke
                Art Centre in Newlands with seven specialist playshops and culminating in the
                UMPHAKATHI Group Exhibition at 16 on Lerotholi in Langa, the programme connects
                hands-on experimentation and peer exchange with professional practice.
              </p>
            </div>
            <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-[#E5E5E5] pt-6 lg:pt-0 lg:pl-8 space-y-2 text-xs text-[#525252]">
              <div className="font-medium text-[#111111]">Programme Partners &amp; Venues</div>
              <p>Peter Clarke Art Centre (Vredenhof, Keurboom Rd, Newlands)</p>
              <p>16 on Lerotholi Arts &amp; Culture (Langa, Cape Town)</p>
              <p>Supported by National Arts Council &amp; Department of Sport, Arts and Culture</p>
            </div>
          </div>
        </div>
      </section>

      {/* Playshop Series Grid (Chronological 7 Modules) */}
      <section className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 py-14 sm:py-20 space-y-10">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-serif text-3xl text-[#111111]">UMPHAKATHI 2023 Playshops</h2>
            <p className="text-sm text-[#525252] mt-1">
              Seven sequential Saturday workshops conducted between January and February 2023.
              Select any playshop to read facilitator notes and view archival documentation.
            </p>
          </div>
          <span className="text-xs text-[#737373]">{projects.length} documented modules</span>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-[380px] w-full" />
            ))}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((proj) => (
              <article
                key={proj.id}
                onClick={() => openProject(proj)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openProject(proj);
                  }
                }}
                className="group cursor-pointer border border-[#E5E5E5] bg-white transition-colors hover:border-[#111111] flex flex-col"
              >
                <div className="aspect-[4/3] w-full overflow-hidden border-b border-[#E5E5E5] bg-[#F4F4F4]">
                  <img
                    src={proj.cover_url}
                    alt={proj.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#737373]">
                      <span>Module {proj.sequence_number}</span>
                      <span>{proj.date_label}</span>
                    </div>
                    <h3 className="font-serif text-2xl text-[#111111] leading-snug">
                      {proj.title}
                    </h3>
                    <p className="text-xs font-medium text-[#525252]">
                      Facilitated by {proj.facilitator}
                    </p>
                    <p className="text-sm text-[#525252] leading-relaxed line-clamp-3">
                      {proj.summary}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#F0F0F0] pt-4 text-xs text-[#111111]">
                    <span className="truncate pr-2 text-[#737373]">{proj.discipline}</span>
                    <span className="shrink-0 underline underline-offset-4">Inspect Playshop</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Project Detail Modal */}
      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-3xl">
          {selected && (
            <div className="space-y-6">
              <DialogHeader>
                <div className="mb-2">
                  <Badge variant="outline">{selected.programme}</Badge>
                </div>
                <DialogTitle>{selected.title}</DialogTitle>
                <DialogDescription>{selected.discipline}</DialogDescription>
              </DialogHeader>

              {selected.gallery_urls.length > 0 && (
                <div className="space-y-3">
                  <div className="aspect-[16/10] w-full overflow-hidden border border-[#E5E5E5] bg-[#FAFAFA]">
                    <img
                      src={selected.gallery_urls[activePhotoIndex] || selected.cover_url}
                      alt={selected.title}
                      className="h-full w-full object-contain bg-[#FAFAFA]"
                    />
                  </div>
                  {selected.gallery_urls.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {selected.gallery_urls.map((url, idx) => (
                        <button
                          key={url + idx}
                          type="button"
                          onClick={() => setActivePhotoIndex(idx)}
                          className={`h-16 w-24 shrink-0 overflow-hidden border ${
                            activePhotoIndex === idx
                              ? 'border-[#111111]'
                              : 'border-[#E5E5E5] opacity-70 hover:opacity-100'
                          }`}
                        >
                          <img src={url} alt="" className="h-full w-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="grid gap-3 border-y border-[#E5E5E5] py-4 text-xs text-[#525252] sm:grid-cols-3">
                <div className="flex items-center gap-2">
                  <User className="h-3.5 w-3.5 text-[#111111]" />
                  <span>{selected.facilitator}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-3.5 w-3.5 text-[#111111]" />
                  <span>{selected.date_label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-[#111111]" />
                  <span className="truncate">{selected.venue}</span>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-serif text-xl text-[#111111]">Facilitator Notes</h4>
                <p className="text-sm leading-[1.8] text-[#404040]">{selected.facilitator_notes}</p>
                <p className="text-sm leading-[1.8] text-[#525252]">{selected.summary}</p>
              </div>

              {selected.archive_url && (
                <div className="pt-2">
                  <Button asChild variant="outline">
                    <a href={selected.archive_url} target="_blank" rel="noreferrer">
                      View Playshop Archive Post
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
