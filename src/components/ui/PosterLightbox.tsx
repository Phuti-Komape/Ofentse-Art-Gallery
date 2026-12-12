import { useEffect, useState } from 'react';
import { X, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PosterLightboxProps {
  open: boolean;
  src: string;
  alt: string;
  title?: string;
  subtitle?: string;
  onClose: () => void;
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
  footer,
  tabs,
}: PosterLightboxProps) {
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    setZoom(1);
  }, [src, open]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title || alt}
      className="fixed inset-0 z-50 flex flex-col bg-[#111111]/95 text-white animate-overlay-in"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4 border-b border-white/15 px-5 py-4 sm:px-8">
        <div className="min-w-0">
          {title && <h2 className="font-serif text-xl sm:text-2xl truncate text-white">{title}</h2>}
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

      {/* Optional Slide Toggle Bar */}
      {tabs && <div className="border-b border-white/10 px-5 py-3 sm:px-8">{tabs}</div>}

      {/* Scrollable Image Canvas */}
      <div
        className="flex-1 overflow-auto p-4 sm:p-8 flex items-center justify-center"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <img
          src={src}
          alt={alt}
          onClick={() => setZoom((z) => (z === 1 ? 1.6 : 1))}
          style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
          className={cn(
            'max-h-[76vh] max-w-full object-contain transition-transform duration-300 ease-out select-none',
            zoom === 1 ? 'cursor-zoom-in' : 'cursor-zoom-out'
          )}
        />
      </div>

      {/* Optional Footer (Action Links / Details) */}
      {footer && (
        <div className="border-t border-white/15 bg-[#111111] px-5 py-4 sm:px-8">{footer}</div>
      )}
    </div>
  );
}
