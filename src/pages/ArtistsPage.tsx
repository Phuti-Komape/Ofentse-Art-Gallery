import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Reveal } from '@/components/ui/Reveal';
import { ArtistSubmissionModal } from '@/components/modals/ArtistSubmissionModal';

const DIRECTORY_FOLDERS = [
  {
    title: 'Artists',
    to: '/artists/roster',
    badge: 'Studio Roster & Collaborators',
    description:
      'Explore individual artist profiles, biographies, and contemporary studio artworks.',
    image: '/assets/artists/ofentse-seshabela-portrait.jpg',
    objectPosition: 'object-top',
    cta: 'Open Artists Directory',
  },
  {
    title: 'Curators',
    to: '/artists/curators',
    badge: 'Curatorial Practice',
    description:
      'Meet the guest and studio curators shaping exhibitions, featuring Nqaba Shakes — Curator of the UMPHAKATHI Group Exhibition.',
    image: '/assets/archive/playshop-5-studio.jpg',
    objectPosition: 'object-[68%_28%]',
    cta: 'View Curators',
  },
  {
    title: 'Facilitators',
    to: '/artists/facilitators',
    badge: '7 UMPHAKATHI Playshops',
    description:
      'Practising artists and specialists who led the UMPHAKATHI workshop series, complete with full-size archival playshop posters.',
    image: '/assets/archive/playshop-2-poster.jpg',
    objectPosition: 'object-top',
    cta: 'View Facilitators & Posters',
  },
];

export function ArtistsPage() {
  const [submissionOpen, setSubmissionOpen] = useState(false);

  return (
    <div className="bg-[#FAFAFA]">
      {/* Page Header with Submit Your Work CTA */}
      <section className="border-b border-[#E5E5E5] bg-white">
        <div className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 py-14 sm:py-20">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <h1 className="font-serif text-4xl sm:text-5xl text-[#111111]">Artists</h1>
              <p className="text-[15px] leading-relaxed text-[#525252]">
                Browse visual artists, curators, and UMPHAKATHI playshop facilitators collaborating
                with Ofentse Seshabela Studio and Projects.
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

      {/* 3 Clickable Directory Folder Cards */}
      <section className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 py-14 sm:py-20 space-y-16">
        <div className="grid gap-8 md:grid-cols-3">
          {DIRECTORY_FOLDERS.map((folder, idx) => (
            <Reveal key={folder.to} delayMs={idx * 90}>
              <Link
                to={folder.to}
                data-cursor="Open"
                className="group relative flex h-full flex-col border border-[#E5E5E5] bg-white transition-colors duration-300 hover:border-[#111111]"
              >
                <span className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-[#111111] transition-transform duration-500 ease-out group-hover:scale-x-100" />
                <div className="aspect-[4/5] w-full overflow-hidden border-b border-[#E5E5E5] bg-[#F4F4F4]">
                  <img
                    src={folder.image}
                    alt={folder.title}
                    loading="lazy"
                    className={`h-full w-full object-cover ${folder.objectPosition} transition-transform duration-700 ease-out group-hover:scale-[1.03]`}
                  />
                </div>

                <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between space-y-6">
                  <div className="space-y-3">
                    <Badge variant="outline">{folder.badge}</Badge>
                    <h2 className="font-serif text-3xl text-[#111111] transition-transform duration-300 group-hover:translate-x-1">
                      {folder.title}
                    </h2>
                    <p className="text-sm leading-relaxed text-[#525252]">{folder.description}</p>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#E5E5E5] pt-4 text-xs font-medium text-[#111111]">
                    <span>{folder.cta}</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        {/* Submit Your Work Banner */}
        <Reveal>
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
        </Reveal>
      </section>

      <ArtistSubmissionModal open={submissionOpen} onOpenChange={setSubmissionOpen} />
    </div>
  );
}
