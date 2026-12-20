import { Link, useLocation } from 'react-router-dom';
import { Facebook, Instagram, LayoutDashboard, Lock, Youtube } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { StudioChannelSignup } from './StudioChannelSignup';

function TikTokIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1Z" />
    </svg>
  );
}

function XIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function Footer() {
  const { user } = useAuth();
  const location = useLocation();
  const portalHref = user ? '/admin' : '/login';
  const portalLabel = user ? 'Admin Portal' : 'Studio Login';
  const hideFooterNewsletter = location.pathname === '/exhibitions';

  return (
    <footer className="border-t border-[#E5E5E5] bg-white">
      <div className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 py-14 sm:py-16 space-y-12">
        {/* Newsletter Section (omitted on /exhibitions so only Exhibition Opening Alerts renders there) */}
        {!hideFooterNewsletter && (
          <StudioChannelSignup
            source="footer"
            variant="footer"
            heading="Newsletter"
            description="Stay informed about all the latest news and upcoming events."
          />
        )}

        {/* Centered Studio Brand & Contact Details (Cape Town 8001, zero stray pipes) */}
        <div
          className={`flex flex-col items-center text-center space-y-5 ${
            !hideFooterNewsletter ? 'border-t border-[#E5E5E5] pt-12' : ''
          }`}
        >
          <Link to="/" aria-label="Ofentse Seshabela Studio and Projects">
            <img
              src="/assets/brand/logo-black.png"
              alt="Ofentse Seshabela Studio and Projects"
              className="h-10 sm:h-11 w-auto object-contain mx-auto"
            />
          </Link>

          <p className="text-sm text-[#525252] leading-relaxed max-w-md">
            A Cape Town contemporary visual arts organisation, project-based studio, gallery, and
            artist-development platform.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[#525252]">
            <span>101 Plein Street, Cape Town, 8001</span>
            <a
              href="mailto:ogseshabela@gmail.com"
              className="underline decoration-[#D4D4D4] underline-offset-4 hover:text-[#111111] hover:decoration-[#111111]"
            >
              ogseshabela@gmail.com
            </a>
            <a
              href="tel:+27614521890"
              className="underline decoration-[#D4D4D4] underline-offset-4 hover:text-[#111111] hover:decoration-[#111111]"
            >
              +27 61 452 1890
            </a>
            <Link
              to={portalHref}
              className="inline-flex items-center gap-1.5 text-[#525252] underline decoration-[#D4D4D4] underline-offset-4 transition-colors hover:text-[#111111] hover:decoration-[#111111]"
            >
              {user ? (
                <LayoutDashboard className="h-3.5 w-3.5" />
              ) : (
                <Lock className="h-3 w-3" />
              )}
              <span>{portalLabel}</span>
            </Link>
          </div>
        </div>

        {/* Bottom Copyright & All 5 Official Social Media Icon Buttons */}
        <div className="flex flex-col items-center gap-4 border-t border-[#E5E5E5] pt-8 text-center">
          <div className="text-xs text-[#737373]">
            © {new Date().getFullYear()} Ofentse Seshabela Studio and Projects. All rights reserved.
          </div>

          <div className="flex items-center justify-center gap-3" aria-label="Studio social media">
            <a
              href="https://www.facebook.com/ofentseseshabelastudio"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook (Ofentse Seshabela Studio)"
              title="Facebook (Ofentse Seshabela Studio)"
              className="inline-flex h-10 w-10 items-center justify-center border border-[#E5E5E5] bg-[#FAFAFA] text-[#111111] transition-all duration-300 hover:border-[#111111] hover:bg-[#111111] hover:text-white hover:-translate-y-0.5"
            >
              <Facebook className="h-4 w-4" />
            </a>
            <a
              href="https://www.instagram.com/ofentseshabela_studio"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram (@ofentseshabela_studio)"
              title="Instagram (@ofentseshabela_studio)"
              className="inline-flex h-10 w-10 items-center justify-center border border-[#E5E5E5] bg-[#FAFAFA] text-[#111111] transition-all duration-300 hover:border-[#111111] hover:bg-[#111111] hover:text-white hover:-translate-y-0.5"
            >
              <Instagram className="h-4 w-4" />
            </a>
            <a
              href="https://www.youtube.com/@ofentseshabelastudio"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube (@ofentseshabelastudio)"
              title="YouTube (@ofentseshabelastudio)"
              className="inline-flex h-10 w-10 items-center justify-center border border-[#E5E5E5] bg-[#FAFAFA] text-[#111111] transition-all duration-300 hover:border-[#111111] hover:bg-[#111111] hover:text-white hover:-translate-y-0.5"
            >
              <Youtube className="h-4 w-4" />
            </a>
            <a
              href="https://www.tiktok.com/@ofentseseshabela_studio"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok (@ofentseseshabela_studio)"
              title="TikTok (@ofentseseshabela_studio)"
              className="inline-flex h-10 w-10 items-center justify-center border border-[#E5E5E5] bg-[#FAFAFA] text-[#111111] transition-all duration-300 hover:border-[#111111] hover:bg-[#111111] hover:text-white hover:-translate-y-0.5"
            >
              <TikTokIcon className="h-4 w-4" />
            </a>
            <a
              href="https://x.com/_osstudio"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X (@_osstudio)"
              title="X (@_osstudio)"
              className="inline-flex h-10 w-10 items-center justify-center border border-[#E5E5E5] bg-[#FAFAFA] text-[#111111] transition-all duration-300 hover:border-[#111111] hover:bg-[#111111] hover:text-white hover:-translate-y-0.5"
            >
              <XIcon className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
