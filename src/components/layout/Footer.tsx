import { Link, useLocation } from 'react-router-dom';
import { Instagram, LayoutDashboard, Lock, Mail, Youtube } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { StudioChannelSignup } from './StudioChannelSignup';

export function Footer() {
  const { user } = useAuth();
  const location = useLocation();
  const portalHref = user ? '/admin' : '/login';
  const portalLabel = user ? 'Admin Portal' : 'Studio Login';
  const hideFooterNewsletter = location.pathname === '/exhibitions';

  return (
    <footer className="border-t border-[#E5E5E5] bg-white">
      <div className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 py-14 sm:py-16 space-y-12">
        {/* Single Newsletter Section (omitted on /exhibitions so only Exhibition Opening Alerts renders there) */}
        {!hideFooterNewsletter && (
          <StudioChannelSignup
            source="footer"
            variant="footer"
            heading="Newsletter"
            description="Stay informed about all the latest news and upcoming events."
          />
        )}

        {/* Centered Studio Brand & Contact Details */}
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

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-[#525252]">
            <span>101 Plein Street, Cape Town, 8000</span>
            <span aria-hidden="true" className="text-[#D4D4D4]">
              |
            </span>
            <a
              href="mailto:ogseshabela@gmail.com"
              className="underline decoration-[#D4D4D4] underline-offset-4 hover:text-[#111111] hover:decoration-[#111111]"
            >
              ogseshabela@gmail.com
            </a>
            <span aria-hidden="true" className="text-[#D4D4D4]">
              |
            </span>
            <a
              href="tel:+27614521890"
              className="underline decoration-[#D4D4D4] underline-offset-4 hover:text-[#111111] hover:decoration-[#111111]"
            >
              061 452 1890
            </a>
            <span aria-hidden="true" className="text-[#D4D4D4]">
              |
            </span>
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

        {/* Bottom Copyright & Social Media Icon Buttons */}
        <div className="flex flex-col items-center gap-4 border-t border-[#E5E5E5] pt-8 text-center">
          <div className="text-xs text-[#737373]">
            © {new Date().getFullYear()} Ofentse Seshabela Studio and Projects. All rights reserved.
          </div>

          <div className="flex items-center justify-center gap-3" aria-label="Studio social media">
            <a
              href="https://www.instagram.com/p/Cw7cGYdt5XZ/"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="inline-flex h-10 w-10 items-center justify-center border border-[#E5E5E5] bg-[#FAFAFA] text-[#111111] transition-colors hover:border-[#111111] hover:bg-[#111111] hover:text-white"
            >
              <Instagram className="h-4 w-4" />
            </a>
            <a
              href="https://youtu.be/yfiIMbMKrV4?feature=shared"
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube"
              className="inline-flex h-10 w-10 items-center justify-center border border-[#E5E5E5] bg-[#FAFAFA] text-[#111111] transition-colors hover:border-[#111111] hover:bg-[#111111] hover:text-white"
            >
              <Youtube className="h-4 w-4" />
            </a>
            <a
              href="mailto:ogseshabela@gmail.com"
              aria-label="Email Ofentse Seshabela Studio and Projects"
              className="inline-flex h-10 w-10 items-center justify-center border border-[#E5E5E5] bg-[#FAFAFA] text-[#111111] transition-colors hover:border-[#111111] hover:bg-[#111111] hover:text-white"
            >
              <Mail className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
