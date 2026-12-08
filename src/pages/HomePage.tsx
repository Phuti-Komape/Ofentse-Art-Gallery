import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { HERO_SHOWCASE_PLATES } from '@/data/seedData';
import { Button } from '@/components/ui/button';

export function HomePage() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activePlate = HERO_SHOWCASE_PLATES[activeIndex];

  function goPrev() {
    setActiveIndex((prev) => (prev === 0 ? HERO_SHOWCASE_PLATES.length - 1 : prev - 1));
  }

  function goNext() {
    setActiveIndex((prev) => (prev === HERO_SHOWCASE_PLATES.length - 1 ? 0 : prev + 1));
  }

  return (
    <div className="bg-[#FAFAFA]">
      {/* Hauser & Wirth–inspired Curated Artwork Stage */}
      <section className="border-b border-[#E5E5E5] bg-white">
        <div className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 pt-8 sm:pt-12 pb-14 sm:pb-20 space-y-10">
          {/* Featured Curated Exhibition / Artwork Plate */}
          <div className="relative border border-[#E5E5E5] bg-[#F7F7F7]">
            <Link
              to={activePlate.linkTo}
              className="group block overflow-hidden focus-visible:outline-none"
              aria-label={`Explore ${activePlate.title}`}
            >
              <div className="aspect-[16/10] sm:aspect-[16/8.5] w-full overflow-hidden bg-[#F5F5F5]">
                <img
                  src={activePlate.imageUrl}
                  alt={`${activePlate.title} — ${activePlate.artist}`}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.015]"
                />
              </div>
            </Link>

            {/* Caption Strip & Plate Selector */}
            <div className="flex flex-col gap-4 border-t border-[#E5E5E5] bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
              <Link to={activePlate.linkTo} className="space-y-0.5 group">
                <div className="text-[11px] tracking-[0.1em] text-[#737373]">
                  {activePlate.contextLabel}
                </div>
                <div className="font-serif text-xl sm:text-2xl text-[#111111] group-hover:underline underline-offset-4">
                  {activePlate.title}
                </div>
                <div className="text-xs text-[#525252]">
                  {activePlate.artist} — {activePlate.medium}
                </div>
              </Link>

              <div className="flex items-center gap-3 self-end sm:self-center">
                <span className="text-xs tabular-nums text-[#737373]">
                  {String(activeIndex + 1).padStart(2, '0')} /{' '}
                  {String(HERO_SHOWCASE_PLATES.length).padStart(2, '0')}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous curated artwork"
                    className="inline-flex h-9 w-9 items-center justify-center border border-[#E5E5E5] bg-white text-[#111111] transition-colors hover:border-[#111111]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next curated artwork"
                    className="inline-flex h-9 w-9 items-center justify-center border border-[#E5E5E5] bg-white text-[#111111] transition-colors hover:border-[#111111]"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Minimalist Editorial Statement & Primary Actions (no image below buttons) */}
          <div className="mx-auto max-w-3xl text-center space-y-6 pt-2">
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[54px] leading-[1.08] text-[#111111]">
              Ofentse Seshabela Studio and Projects
            </h1>
            <p className="text-[15px] leading-[1.8] text-[#404040] mx-auto max-w-2xl">
              A South African contemporary visual arts organisation, project-based studio, gallery,
              and artist-development platform bringing artists, audiences, institutions, and
              creative partners together through exhibitions, collaborative projects, and
              community-facing initiatives.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Button asChild size="lg">
                <Link to="/exhibitions">Explore</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/shop">Visit Shop</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
