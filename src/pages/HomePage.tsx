import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { HERO_SHOWCASE_PLATES } from '@/data/seedData';
import { cn } from '@/lib/utils';

const AUTO_ADVANCE_MS = 7000;

export function HomePage() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const dragStartX = useRef<number | null>(null);

  const total = HERO_SHOWCASE_PLATES.length;
  const activePlate = HERO_SHOWCASE_PLATES[activeIndex];

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev === 0 ? total - 1 : prev - 1));
  }, [total]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev === total - 1 ? 0 : prev + 1));
  }, [total]);

  // Smooth auto-advance (pauses while hovered or interacted with)
  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(goNext, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [paused, goNext]);

  // Keyboard arrow support
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev]);

  function handlePointerStart(clientX: number) {
    dragStartX.current = clientX;
  }

  function handlePointerEnd(clientX: number) {
    if (dragStartX.current === null) return;
    const delta = clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(delta) < 42) return;
    if (delta < 0) goNext();
    else goPrev();
  }

  function handleTouchStart(e: React.TouchEvent) {
    setPaused(true);
    if (e.touches[0]) handlePointerStart(e.touches[0].clientX);
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (e.changedTouches[0]) handlePointerEnd(e.changedTouches[0].clientX);
    setPaused(false);
  }

  return (
    <div className="bg-[#111111]">
      {/* Full-Viewport Interactive Artwork Slider (Inspired by hauserwirth.com & babatjekostudio.com) */}
      <section
        aria-label="Featured studio artworks and UMPHAKATHI showcase"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onMouseDown={(e) => handlePointerStart(e.clientX)}
        onMouseUp={(e) => handlePointerEnd(e.clientX)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative h-[calc(100vh-76px)] sm:h-[calc(100vh-84px)] min-h-[580px] max-h-[960px] w-full overflow-hidden bg-[#111111] select-none cursor-grab active:cursor-grabbing"
      >
        {/* Crossfading Ken Burns Artwork Plates */}
        {HERO_SHOWCASE_PLATES.map((plate, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <div
              key={plate.id}
              aria-hidden={!isCurrent}
              className={cn(
                'absolute inset-0 transition-opacity duration-1000 ease-out',
                isCurrent ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              )}
            >
              <Link
                to={plate.linkTo}
                tabIndex={isCurrent ? 0 : -1}
                aria-label={`View ${plate.title}`}
                className="block h-full w-full"
              >
                <img
                  key={isCurrent ? `${plate.id}-active` : plate.id}
                  src={plate.imageUrl}
                  alt={`${plate.title} — ${plate.artist}`}
                  draggable={false}
                  className={cn(
                    'h-full w-full object-cover',
                    isCurrent && 'animate-ken-burns'
                  )}
                />
              </Link>
              {/* Legible Editorial Scrim Overlay */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/15" />
            </div>
          );
        })}

        {/* Direct Editorial Text & Action Overlay Positioned Over Expanded Artwork */}
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-end">
          <div className="mx-auto w-full max-w-gallery px-5 sm:px-8 lg:px-12 pb-8 sm:pb-12 lg:pb-14">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
              {/* Left: Title, Description & Primary Actions */}
              <div className="pointer-events-auto lg:col-span-8 space-y-4 sm:space-y-5 text-white">
                <p className="text-[11px] uppercase tracking-[0.18em] text-white/75">
                  {activePlate.contextLabel} · {activePlate.artist}
                </p>

                <Link
                  to={activePlate.linkTo}
                  className="group inline-flex items-baseline gap-3 focus-visible:outline-none"
                >
                  <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl leading-[1.04] text-white transition-opacity group-hover:opacity-90">
                    {activePlate.title}
                  </h1>
                  <ArrowUpRight className="hidden sm:inline-block h-6 w-6 shrink-0 text-white/70 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-white" />
                </Link>

                <p className="max-w-2xl text-sm sm:text-[15px] leading-[1.75] text-white/85">
                  {activePlate.description}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    to={activePlate.linkTo}
                    className="inline-flex h-11 sm:h-12 items-center gap-2 bg-white px-6 sm:px-7 text-xs sm:text-[13px] font-medium tracking-[0.04em] text-[#111111] transition-all duration-300 hover:bg-[#EAEAEA]"
                  >
                    <span>Explore</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    to="/shop"
                    className="inline-flex h-11 sm:h-12 items-center border border-white/75 bg-black/25 px-6 sm:px-7 text-xs sm:text-[13px] font-medium tracking-[0.04em] text-white backdrop-blur-[2px] transition-all duration-300 hover:bg-white hover:text-[#111111]"
                  >
                    Visit Shop
                  </Link>
                </div>
              </div>

              {/* Right: Slide Counter, Progress Indicators & Next/Prev Controls */}
              <div className="pointer-events-auto lg:col-span-4 flex flex-col items-start lg:items-end gap-4">
                <div className="flex items-center gap-4">
                  <span className="text-xs font-medium tracking-[0.14em] tabular-nums text-white/90">
                    {String(activeIndex + 1).padStart(2, '0')} /{' '}
                    {String(total).padStart(2, '0')}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Previous featured artwork"
                      className="inline-flex h-10 w-10 items-center justify-center border border-white/40 bg-black/30 text-white backdrop-blur-[2px] transition-all duration-300 hover:border-white hover:bg-white hover:text-[#111111]"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Next featured artwork"
                      className="inline-flex h-10 w-10 items-center justify-center border border-white/40 bg-black/30 text-white backdrop-blur-[2px] transition-all duration-300 hover:border-white hover:bg-white hover:text-[#111111]"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Clickable Slide Indicator Bars */}
                <div
                  role="tablist"
                  aria-label="Hero showcase slides"
                  className="flex w-full max-w-[260px] items-center gap-2"
                >
                  {HERO_SHOWCASE_PLATES.map((plate, idx) => {
                    const isCurrent = idx === activeIndex;
                    return (
                      <button
                        key={plate.id}
                        type="button"
                        role="tab"
                        aria-selected={isCurrent}
                        aria-label={`Slide ${idx + 1}: ${plate.title}`}
                        onClick={() => setActiveIndex(idx)}
                        className="group relative h-6 flex-1 flex items-center"
                      >
                        <span className="relative block h-[2px] w-full overflow-hidden bg-white/30">
                          {isCurrent && (
                            <span
                              key={`progress-${activeIndex}-${paused ? 'p' : 'r'}`}
                              className={cn(
                                'absolute inset-0 bg-white',
                                !paused && 'animate-hero-progress'
                              )}
                            />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
