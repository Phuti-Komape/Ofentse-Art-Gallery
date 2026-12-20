import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Facebook,
  Instagram,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  Youtube,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { label: 'About', to: '/about', caption: 'Studio & Founder' },
  { label: 'Exhibitions', to: '/exhibitions', caption: 'Curated Presentations' },
  { label: 'Projects', to: '/projects', caption: 'UMPHAKATHI & Initiatives' },
  { label: 'Artists', to: '/artists', caption: 'Artists, Curators & Facilitators' },
  { label: 'Shop', to: '/shop', caption: 'Original Works & Editions' },
  { label: 'News', to: '/news', caption: 'Open Calls & Opportunities' },
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  // Close menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // Escape key & scroll lock while full-screen menu is open
  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setMenuOpen(false);
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  async function handleSignOut() {
    await signOut();
    setMenuOpen(false);
    toast.success('Signed out of Studio Admin.');
    navigate('/');
  }

  function isNavItemActive(to: string, isActive: boolean) {
    if (isActive) return true;
    if (to === '/shop' && location.pathname === '/artwork') return true;
    if (to === '/exhibitions' && location.pathname.startsWith('/exhibitions/')) return true;
    if (to === '/projects' && location.pathname.startsWith('/projects/')) return true;
    if (to === '/artists' && location.pathname.startsWith('/artists/')) return true;
    return false;
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#E5E5E5] bg-[#FAFAFA]/95 backdrop-blur-sm">
        <div className="mx-auto grid h-[76px] sm:h-[84px] max-w-gallery grid-cols-3 items-center px-5 sm:px-8 lg:px-12">
          {/* Left Architectural Balance (Admin quick indicator on desktop only when signed in) */}
          <div className="flex items-center">
            {user && (
              <Link
                to="/admin"
                className="hidden md:inline-flex h-8 items-center gap-1.5 bg-[#111111] px-3 text-[11px] font-medium tracking-[0.02em] text-white transition-colors hover:bg-[#2A2A2A]"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span>Admin Dashboard</span>
              </Link>
            )}
          </div>

          {/* Exact Horizontally Centered Logo */}
          <div className="flex justify-center">
            <Link
              to="/"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-center py-1 transition-opacity hover:opacity-80 focus-visible:outline-none"
              aria-label="Ofentse Seshabela Studio and Projects Home"
            >
              <img
                src="/assets/brand/logo-black.png"
                alt="Ofentse Seshabela Studio and Projects"
                className="h-9 sm:h-11 w-auto object-contain"
              />
            </Link>
          </div>

          {/* Top-Right Menu Trigger (+ Sign Out only when authenticated on desktop) */}
          <div className="flex items-center justify-end gap-2">
            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                className="hidden md:inline-flex h-9 items-center gap-1.5 border border-[#E5E5E5] bg-white px-3 text-xs text-[#525252] transition-colors hover:border-[#111111] hover:text-[#111111]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="fullscreen-studio-menu"
              aria-label="Open navigation menu"
              className="group inline-flex h-10 sm:h-11 items-center gap-2.5 border border-[#111111] bg-white px-3.5 sm:px-5 text-xs font-medium tracking-[0.08em] uppercase text-[#111111] transition-all duration-300 hover:bg-[#111111] hover:text-white"
            >
              <span className="hidden sm:inline">Menu</span>
              <Menu className="h-4 w-4 transition-transform duration-300 group-hover:scale-110" />
            </button>
          </div>
        </div>
      </header>

      {/* Fluid Full-Screen Monochrome Menu Overlay */}
      {menuOpen && (
        <div
          id="fullscreen-studio-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="fixed inset-0 z-50 flex flex-col bg-[#111111] text-white animate-overlay-in overflow-y-auto"
        >
          {/* Overlay Top Bar matching Header Geometry */}
          <div className="mx-auto grid h-[76px] sm:h-[84px] w-full max-w-gallery shrink-0 grid-cols-3 items-center border-b border-white/15 px-5 sm:px-8 lg:px-12">
            <div />
            <div className="flex justify-center">
              <Link
                to="/"
                onClick={() => setMenuOpen(false)}
                aria-label="Ofentse Seshabela Studio and Projects Home"
              >
                <img
                  src="/assets/brand/logo-white.png"
                  alt="Ofentse Seshabela Studio and Projects"
                  className="h-9 sm:h-11 w-auto object-contain"
                />
              </Link>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-10 sm:h-11 items-center gap-2 border border-white/30 bg-transparent px-3.5 sm:px-5 text-xs font-medium tracking-[0.08em] uppercase text-white transition-all duration-300 hover:bg-white hover:text-[#111111]"
              >
                <span className="hidden sm:inline">Close</span>
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Staggered Editorial Navigation Canvas */}
          <div className="mx-auto flex w-full max-w-gallery flex-1 flex-col justify-between px-5 sm:px-8 lg:px-12 py-10 sm:py-14">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
              <nav aria-label="Full-screen navigation" className="lg:col-span-8">
                <ul className="divide-y divide-white/10">
                  {NAV_ITEMS.map((item, idx) => (
                    <li
                      key={item.to}
                      style={{ animationDelay: `${60 + idx * 55}ms` }}
                      className="animate-menu-item"
                    >
                      <NavLink
                        to={item.to}
                        onClick={() => setMenuOpen(false)}
                        className={({ isActive }) =>
                          cn(
                            'group flex items-baseline justify-between py-4 sm:py-5 transition-all duration-300 hover:pl-3',
                            isNavItemActive(item.to, isActive)
                              ? 'text-white'
                              : 'text-white/70 hover:text-white'
                          )
                        }
                      >
                        <div className="flex items-baseline gap-4 sm:gap-6">
                          <span className="font-serif text-3xl sm:text-5xl lg:text-[54px] leading-none tracking-tight">
                            {item.label}
                          </span>
                          <span className="hidden sm:inline text-xs tracking-[0.04em] text-white/45 transition-colors group-hover:text-white/75">
                            {item.caption}
                          </span>
                        </div>
                        <ArrowUpRight className="h-5 w-5 shrink-0 text-white/40 transition-all duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-white" />
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </nav>

              {/* Editorial Studio Info & Authenticated Admin Controls */}
              <div
                style={{ animationDelay: '380ms' }}
                className="animate-menu-item lg:col-span-4 space-y-8 lg:border-l lg:border-white/15 lg:pl-10"
              >
                <div className="space-y-2.5 text-sm text-white/75">
                  <div className="text-[11px] uppercase tracking-[0.14em] text-white/45">
                    Cape Town Studio
                  </div>
                  <p>101 Plein Street, Cape Town, 8001</p>
                  <p>
                    <a
                      href="mailto:ogseshabela@gmail.com"
                      className="underline decoration-white/30 underline-offset-4 hover:text-white hover:decoration-white"
                    >
                      ogseshabela@gmail.com
                    </a>
                  </p>
                  <p>
                    <a
                      href="tel:+27614521890"
                      className="underline decoration-white/30 underline-offset-4 hover:text-white hover:decoration-white"
                    >
                      +27 61 452 1890
                    </a>
                  </p>
                </div>

                {user && (
                  <div className="space-y-2.5 border-t border-white/15 pt-6">
                    <div className="text-[11px] text-white/50">Signed in as {user.email}</div>
                    <div className="flex flex-col gap-2">
                      <Link
                        to="/admin"
                        onClick={() => setMenuOpen(false)}
                        className="inline-flex h-11 items-center justify-center gap-2 bg-white px-4 text-xs font-medium text-[#111111] transition-opacity hover:opacity-90"
                      >
                        <LayoutDashboard className="h-4 w-4" />
                        <span>Admin Dashboard</span>
                      </Link>
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="inline-flex h-11 items-center justify-center gap-2 border border-white/30 px-4 text-xs font-medium text-white transition-colors hover:border-white"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href="https://www.facebook.com/ofentseseshabelastudio"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook (Ofentse Seshabela Studio)"
                    className="inline-flex h-10 w-10 items-center justify-center border border-white/25 text-white transition-colors hover:bg-white hover:text-[#111111]"
                  >
                    <Facebook className="h-4 w-4" />
                  </a>
                  <a
                    href="https://www.instagram.com/ofentseshabela_studio"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram (@ofentseshabela_studio)"
                    className="inline-flex h-10 w-10 items-center justify-center border border-white/25 text-white transition-colors hover:bg-white hover:text-[#111111]"
                  >
                    <Instagram className="h-4 w-4" />
                  </a>
                  <a
                    href="https://www.youtube.com/@ofentseshabelastudio"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YouTube (@ofentseshabelastudio)"
                    className="inline-flex h-10 w-10 items-center justify-center border border-white/25 text-white transition-colors hover:bg-white hover:text-[#111111]"
                  >
                    <Youtube className="h-4 w-4" />
                  </a>
                  <a
                    href="https://www.tiktok.com/@ofentseseshabela_studio"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="TikTok (@ofentseseshabela_studio)"
                    className="inline-flex h-10 w-10 items-center justify-center border border-white/25 text-white transition-colors hover:bg-white hover:text-[#111111]"
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4">
                      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1Z" />
                    </svg>
                  </a>
                  <a
                    href="https://x.com/_osstudio"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="X (@_osstudio)"
                    className="inline-flex h-10 w-10 items-center justify-center border border-white/25 text-white transition-colors hover:bg-white hover:text-[#111111]"
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-3.5 w-3.5">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
