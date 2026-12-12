import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PosterLightboxProps {
  open: boolean;
  src: string;
  alt: string;
  title?: string;
  subtitle?: string;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  footer?: React.ReactNode;
  tabs?: React.ReactNode;
}

export function PosterLightbox({
  open,
  src,
  alt,
  title,
  subtitle,
  onClose,
  onPrev,
  onNext,
  footer,
  tabs,
}: PosterLightboxProps) {
  const [zoom, setZoom] = useState(1);
  const swipeStartX = useRef<number | null>(null);

  useEffect(() => {
    setZoom(1);
  }, [src, open]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && onPrev) onPrev();
      if (e.key === 'ArrowRight' && onNext) onNext();
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose, onPrev, onNext]);

  function handleTouchStart(e: React.TouchEvent) {
    if (zoom > 1) return;
    if (e.touches[0]) swipeStartX.current = e.touches[0].clientX;
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (zoom > 1 || swipeStartX.current === null || !e.changedTouches[0]) return;
    const delta = e.changedTouches[0].clientX - swipeStartX.current;
    swipeStartX.current = null;
    if (Math.abs(delta) < 48) return;
    if (delta < 0 && onNext) onNext();
    if (delta > 0 && onPrev) onPrev();
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={title || alt}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex flex-col bg-[#111111]/92 text-white backdrop-blur-md"
        >
          {/* Top Bar */}
          <div className="flex items-center justify-between gap-4 border-b border-white/15 px-5 py-4 sm:px-8">
            <div className="min-w-0">
              {title && (
                <h2 className="font-serif text-xl sm:text-2xl truncate text-white">{title}</h2>
              )}
              {subtitle && <p className="text-xs text-white/65 truncate">{subtitle}</p>}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(1, Number((z - 0.35).toFixed(2))))}
                disabled={zoom <= 1}
                aria-label="Zoom out"
                className="inline-flex h-9 w-9 items-center justify-center border border-white/20 text-white transition-colors hover:border-white disabled:opacity-35"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="hidden sm:inline-block w-11 text-center text-xs tabular-nums text-white/75">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2.4, Number((z + 0.35).toFixed(2))))}
                disabled={zoom >= 2.4}
                aria-label="Zoom in"
                className="inline-flex h-9 w-9 items-center justify-center border border-white/20 text-white transition-colors hover:border-white disabled:opacity-35"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              {zoom > 1 && (
                <button
                  type="button"
                  onClick={() => setZoom(1)}
                  aria-label="Reset zoom"
                  className="inline-flex h-9 w-9 items-center justify-center border border-white/20 text-white transition-colors hover:border-white"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close lightbox"
                className="ml-2 inline-flex h-9 w-9 items-center justify-center border border-white/30 bg-white text-[#111111] transition-colors hover:bg-white/85"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {tabs && <div className="border-b border-white/10 px-5 py-3 sm:px-8">{tabs}</div>}

          {/* Interactive Image Canvas with Keyboard / Swipe Arrows */}
          <div
            className="relative flex-1 overflow-auto p-4 sm:p-8 flex items-center justify-center"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onClick={(e) => {
              if (e.target === e.currentTarget) onClose();
            }}
          >
            {onPrev && (
              <button
                type="button"
                onClick={onPrev}
                aria-label="Previous image"
                className="absolute left-3 sm:left-6 z-10 inline-flex h-11 w-11 items-center justify-center border border-white/25 bg-[#111111]/70 text-white transition-colors hover:border-white hover:bg-white hover:text-[#111111]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <motion.img
              key={src}
              src={src}
              alt={alt}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: zoom }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => setZoom((z) => (z === 1 ? 1.6 : 1))}
              style={{ transformOrigin: 'center center' }}
              className={cn(
                'max-h-[75vh] max-w-full object-contain select-none',
                zoom === 1 ? 'cursor-zoom-in' : 'cursor-zoom-out'
              )}
            />

            {onNext && (
              <button
                type="button"
                onClick={onNext}
                aria-label="Next image"
                className="absolute right-3 sm:right-6 z-10 inline-flex h-11 w-11 items-center justify-center border border-white/25 bg-[#111111]/70 text-white transition-colors hover:border-white hover:bg-white hover:text-[#111111]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>

          {footer && (
            <div className="border-t border-white/15 bg-[#111111] px-5 py-4 sm:px-8">{footer}</div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
