import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, Calendar, ExternalLink, MapPin, User, ZoomIn } from 'lucide-react';
import { fetchProjects } from '@/lib/api';
import type { StudioProject } from '@/types/database';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PosterLightbox } from '@/components/ui/PosterLightbox';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const NEWEST_COVER_BY_MODULE: Record<number, string> = {
  1: '/assets/archive/playshop-1-cover.jpg',
  2: '/assets/archive/playshop-2-cover.jpg',
  3: '/assets/archive/playshop-3-cover.jpg',
  4: '/assets/archive/playshop-4-cover.jpg',
  5: '/assets/archive/playshop-5-cover.jpg',
  6: '/assets/archive/playshop-6-cover.jpg',
  7: '/assets/archive/playshop-7-cover.jpg',
};

function getCoverPositionClass(sequenceNumber: number): string {
  switch (sequenceNumber) {
    case 1:
      return 'object-[50%_28%]';
    case 3:
      return 'object-[62%_22%]';
    case 4:
      return 'object-[50%_18%]';
    case 7:
      return 'object-[55%_25%]';
    default:
      return 'object-center';
  }
}

const SUPERSEDED_DUPLICATE_URLS = new Set([
  '/assets/archive/playshop-3-session.jpg',
  '/assets/archive/playshop-6-mural.jpg',
  '/assets/archive/playshop-5-facilitator.jpg',
]);

function orderGalleryNewestFirst(proj: StudioProject): string[] {
  const newestCover = NEWEST_COVER_BY_MODULE[proj.sequence_number] || proj.cover_url;
  const raw = [newestCover, proj.cover_url, ...(proj.gallery_urls || [])].filter(
    (url) => Boolean(url) && !SUPERSEDED_DUPLICATE_URLS.has(url)
  );
  return Array.from(new Set(raw));
}

export function Umphakathi2023Page() {
  const [projects, setProjects] = useState<StudioProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<StudioProject | null>(null);
  const [resumeSelected, setResumeSelected] = useState<StudioProject | null>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    fetchProjects()
      .then((data) => {
        if (!active) return;
        const normalized = data
          .map((p) => {
            const orderedGallery = orderGalleryNewestFirst(p);
            const newestCover = orderedGallery[0] || p.cover_url || '';
            return {
              ...p,
              cover_url: newestCover,
              gallery_urls: orderedGallery,
              programme: (p.programme || '').replace(/umphakathi/gi, 'UMPHAKATHI'),
              title: (p.title || '').replace(/umphakathi/gi, 'UMPHAKATHI'),
              summary: (p.summary || '').replace(/umphakathi/gi, 'UMPHAKATHI'),
              facilitator_notes: (p.facilitator_notes || '').replace(/umphakathi/gi, 'UMPHAKATHI'),
            };
          })
          .sort((a, b) => (a.sequence_number ?? 99) - (b.sequence_number ?? 99));
        setProjects(normalized);
      })
      .catch(() => {
        if (active) setProjects([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Full-page lightbox sequence: all 7 newly uploaded playshop photos first,
  // followed neatly by all previously existing archival images.
  const lightboxItems = useMemo(() => {
    const newestFirst: { src: string; title: string; subtitle: string }[] = [];
    const archivalRest: { src: string; title: string; subtitle: string }[] = [];
    const seen = new Set<string>();

    projects.forEach((proj) => {
      const ordered = orderGalleryNewestFirst(proj);
      const [first, ...rest] = ordered;
      if (first && !seen.has(first)) {
        seen.add(first);
        newestFirst.push({
          src: first,
          title: proj.title,
          subtitle: `Facilitated by ${proj.facilitator} · ${proj.date_label}`,
        });
      }
      rest.forEach((url, idx) => {
        if (!seen.has(url)) {
          seen.add(url);
          archivalRest.push({
            src: url,
            title: `${proj.title} — Archive ${idx + 1}`,
            subtitle: `Facilitated by ${proj.facilitator} · ${proj.date_label}`,
          });
        }
      });
    });

    return [...newestFirst, ...archivalRest];
  }, [projects]);

  const activeLightbox = lightboxIndex !== null ? lightboxItems[lightboxIndex] ?? null : null;

  function openProject(proj: StudioProject) {
    setSelected(proj);
    setActivePhotoIndex(0);
  }

  function openLightboxBySrc(src: string, fromModal = false) {
    if (fromModal && selected) {
      setResumeSelected(selected);
      setSelected(null);
    } else {
      setResumeSelected(null);
    }
    const foundIndex = lightboxItems.findIndex((item) => item.src === src);
    setLightboxIndex(foundIndex >= 0 ? foundIndex : 0);
  }

  function closeLightbox() {
    setLightboxIndex(null);
    if (resumeSelected) {
      setSelected(resumeSelected);
      setResumeSelected(null);
    }
  }

  return (
    <div className="bg-[#FAFAFA] overflow-x-hidden">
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

      {/* Playshop Series Grid (Chronological 7 Modules — Newest Photos First) */}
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
            {projects.map((proj, idx) => (
              <motion.div
                key={proj.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.55,
                  delay: idx * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="h-full"
              >
                <article
                  onClick={() => openProject(proj)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openProject(proj);
                    }
                  }}
                  className="group cursor-pointer border border-[#E5E5E5] bg-white transition-colors duration-300 hover:border-[#111111] flex flex-col h-full"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#E5E5E5] bg-[#F4F4F4]">
                    <img
                      src={proj.cover_url}
                      alt={proj.title}
                      loading="lazy"
                      className={`h-full w-full object-cover ${getCoverPositionClass(proj.sequence_number)} will-change-transform transition-transform duration-700 ease-out group-hover:scale-[1.03]`}
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openLightboxBySrc(proj.cover_url);
                      }}
                      aria-label={`View ${proj.title} photo full-size`}
                      className="absolute right-3 bottom-3 inline-flex h-8 w-8 items-center justify-center bg-[#111111]/80 text-white opacity-0 transition-all duration-300 ease-out translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 hover:bg-[#111111] focus-visible:opacity-100"
                    >
                      <ZoomIn className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5 transition-transform duration-300 ease-out group-hover:-translate-y-0.5">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#737373] transition-colors duration-300 group-hover:text-[#525252]">
                        <span>Module {proj.sequence_number}</span>
                        <span>{proj.date_label}</span>
                      </div>
                      <h3 className="font-serif text-2xl text-[#111111] leading-snug">
                        {proj.title}
                      </h3>
                      <p className="text-xs font-medium text-[#525252] transition-colors duration-300 group-hover:text-[#111111]">
                        Facilitated by {proj.facilitator}
                      </p>
                      <p className="text-sm text-[#525252] leading-relaxed line-clamp-3 transition-colors duration-300 group-hover:text-[#333333]">
                        {proj.summary}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-[#F0F0F0] pt-4 text-xs text-[#111111]">
                      <span className="truncate pr-2 text-[#737373] transition-colors duration-300 group-hover:text-[#525252]">
                        {proj.discipline}
                      </span>
                      <span className="shrink-0 inline-flex items-center gap-1 underline underline-offset-4">
                        <span>Inspect Playshop</span>
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </div>
                </article>
              </motion.div>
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
                  <button
                    type="button"
                    onClick={() =>
                      openLightboxBySrc(
                        selected.gallery_urls[activePhotoIndex] || selected.cover_url,
                        true
                      )
                    }
                    aria-label={`Open ${selected.title} photo full-size`}
                    className="group relative block aspect-[16/10] w-full overflow-hidden border border-[#E5E5E5] bg-[#FAFAFA]"
                  >
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={selected.gallery_urls[activePhotoIndex] || selected.cover_url}
                        src={selected.gallery_urls[activePhotoIndex] || selected.cover_url}
                        alt={selected.title}
                        initial={{ opacity: 0, scale: 0.985 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.985 }}
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                        className="h-full w-full object-contain bg-[#FAFAFA] transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                      />
                    </AnimatePresence>
                    <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 bg-[#111111]/80 px-2.5 py-1.5 text-[11px] text-white opacity-0 transition-all duration-300 ease-out translate-y-1 group-hover:opacity-100 group-hover:translate-y-0">
                      <ZoomIn className="h-3.5 w-3.5" />
                      <span>Full size</span>
                    </span>
                  </button>
                  {selected.gallery_urls.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {selected.gallery_urls.map((url, idx) => (
                        <button
                          key={url + idx}
                          type="button"
                          onClick={() => setActivePhotoIndex(idx)}
                          className={`group/thumb h-16 w-24 shrink-0 overflow-hidden border transition-all duration-200 ${
                            activePhotoIndex === idx
                              ? 'border-[#111111] opacity-100'
                              : 'border-[#E5E5E5] opacity-70 hover:opacity-100 hover:border-[#737373]'
                          }`}
                        >
                          <img
                            src={url}
                            alt=""
                            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover/thumb:scale-[1.04]"
                          />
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

      {/* Smooth Fade + Scale-In Full-Size Lightbox (Newest Playshop Photos First) */}
      <PosterLightbox
        open={Boolean(activeLightbox)}
        src={activeLightbox?.src || ''}
        alt={activeLightbox?.title || 'UMPHAKATHI 2023 Playshop'}
        title={activeLightbox?.title}
        subtitle={activeLightbox?.subtitle}
        onClose={closeLightbox}
        onPrev={
          lightboxItems.length > 1
            ? () =>
                setLightboxIndex((i) =>
                  i === null ? 0 : i === 0 ? lightboxItems.length - 1 : i - 1
                )
            : undefined
        }
        onNext={
          lightboxItems.length > 1
            ? () =>
                setLightboxIndex((i) =>
                  i === null ? 0 : i === lightboxItems.length - 1 ? 0 : i + 1
                )
            : undefined
        }
      />
    </div>
  );
}
