import { Link } from 'react-router-dom';
import { StudioChannelSignup } from './StudioChannelSignup';

export function Footer() {
  return (
    <footer className="border-t border-[#E5E5E5] bg-white">
      <div className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 py-14 sm:py-16 space-y-12">
        <StudioChannelSignup
          source="footer"
          variant="footer"
          heading="Subscribe to the Studio Channel"
          description="Exhibition openings, UMphakathi playshop announcements, and studio catalogue releases from Cape Town."
        />

        <div className="grid gap-10 border-t border-[#E5E5E5] pt-10 md:grid-cols-12">
          <div className="md:col-span-5 space-y-4">
            <img
              src="/assets/brand/logo-black.png"
              alt="Ofentse Seshabela Studio | Projects"
              className="h-9 w-auto object-contain"
            />
            <p className="text-sm text-[#525252] leading-relaxed max-w-sm">
              A Cape Town contemporary visual arts organisation, project-based studio, gallery, and
              artist-development platform.
            </p>
            <p className="text-xs text-[#737373]">
              Ofentse Seshabela Studio and Projects (Pty) Ltd · CIPC Reg: 2025/310963/07
            </p>
          </div>

          <div className="md:col-span-4 space-y-2 text-sm text-[#333333]">
            <div className="text-xs font-medium text-[#737373] mb-3">Studio &amp; Contact</div>
            <p>101 Plein Street, Cape Town, 8000</p>
            <p>Western Cape, South Africa</p>
            <p className="pt-2">
              <a
                href="mailto:ogseshabela@gmail.com"
                className="underline decoration-[#D4D4D4] underline-offset-4 hover:decoration-[#111111]"
              >
                ogseshabela@gmail.com
              </a>
            </p>
            <p>
              <a
                href="tel:+27614521890"
                className="underline decoration-[#D4D4D4] underline-offset-4 hover:decoration-[#111111]"
              >
                061 452 1890
              </a>
            </p>
          </div>

          <div className="md:col-span-3 space-y-2 text-sm">
            <div className="text-xs font-medium text-[#737373] mb-3">Navigation</div>
            <ul className="space-y-2 text-[#333333]">
              <li>
                <Link to="/about" className="hover:text-[#111111] hover:underline underline-offset-4">
                  About
                </Link>
              </li>
              <li>
                <Link
                  to="/exhibitions"
                  className="hover:text-[#111111] hover:underline underline-offset-4"
                >
                  Exhibitions
                </Link>
              </li>
              <li>
                <Link
                  to="/projects"
                  className="hover:text-[#111111] hover:underline underline-offset-4"
                >
                  Projects
                </Link>
              </li>
              <li>
                <Link
                  to="/artists"
                  className="hover:text-[#111111] hover:underline underline-offset-4"
                >
                  Artists
                </Link>
              </li>
              <li>
                <Link
                  to="/shop"
                  className="hover:text-[#111111] hover:underline underline-offset-4"
                >
                  Shop
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-[#E5E5E5] pt-6 text-xs text-[#737373] sm:flex-row sm:items-center sm:justify-between">
          <div>
            © {new Date().getFullYear()} Ofentse Seshabela Studio and Projects. All rights reserved.
          </div>
          <div className="flex items-center gap-5">
            <span>CIPC Registered &amp; SARS Compliant</span>
            <Link to="/admin" className="hover:text-[#111111] transition-colors">
              Studio Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
