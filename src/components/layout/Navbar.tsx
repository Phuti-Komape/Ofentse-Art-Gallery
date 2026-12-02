import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { label: 'About', to: '/about' },
  { label: 'Exhibitions', to: '/exhibitions' },
  { label: 'Projects', to: '/projects' },
  { label: 'Artists', to: '/artists' },
  { label: 'Shop', to: '/shop' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E5E5] bg-[#FAFAFA]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-[76px] max-w-gallery items-center justify-between px-5 sm:px-8 lg:px-12">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center py-2 focus-visible:outline-none"
          aria-label="Ofentse Seshabela Studio and Projects Home"
        >
          <img
            src="/assets/brand/logo-black.png"
            alt="Ofentse Seshabela Studio | Projects"
            className="h-9 sm:h-10 w-auto object-contain"
          />
        </Link>

        {/* Desktop 5-Page Navigation */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-8 lg:gap-10">
          {NAV_ITEMS.map((item) => {
            const isAboutRoot = item.to === '/about' && location.pathname === '/';
            const isShopAlias = item.to === '/shop' && location.pathname === '/artwork';
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'relative py-1 text-[13.5px] tracking-[0.02em] transition-colors',
                    isActive || isAboutRoot || isShopAlias
                      ? 'text-[#111111] font-medium after:absolute after:left-0 after:right-0 after:-bottom-1 after:h-[1.5px] after:bg-[#111111]'
                      : 'text-[#525252] hover:text-[#111111]'
                  )
                }
              >
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        {/* Mobile Touch Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          className="inline-flex h-11 w-11 items-center justify-center border border-[#E5E5E5] bg-white text-[#111111] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#E5E5E5] bg-white px-5 py-4 md:hidden"
        >
          <div className="flex flex-col divide-y divide-[#F0F0F0]">
            {NAV_ITEMS.map((item) => {
              const isAboutRoot = item.to === '/about' && location.pathname === '/';
              const isShopAlias = item.to === '/shop' && location.pathname === '/artwork';
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'py-3.5 text-base transition-colors',
                      isActive || isAboutRoot || isShopAlias
                        ? 'font-medium text-[#111111]'
                        : 'text-[#525252]'
                    )
                  }
                >
                  {item.label}
                </NavLink>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
