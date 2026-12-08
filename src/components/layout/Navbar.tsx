import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { label: 'About', to: '/about' },
  { label: 'Exhibitions', to: '/exhibitions' },
  { label: 'Projects', to: '/projects' },
  { label: 'Artists', to: '/artists' },
  { label: 'Shop', to: '/shop' },
  { label: 'News', to: '/news' },
];

interface NavbarProps {
  /** Modular layout switch so the menu can easily be moved back to the side if requested */
  menuAlignment?: 'centered' | 'side';
}

export function Navbar({ menuAlignment = 'centered' }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  async function handleSignOut() {
    await signOut();
    setMobileOpen(false);
    toast.success('Signed out of Studio Admin.');
    navigate('/');
  }

  function isNavItemActive(to: string, isActive: boolean) {
    if (isActive) return true;
    if (to === '/shop' && location.pathname === '/artwork') return true;
    if (to === '/projects' && location.pathname.startsWith('/projects/')) return true;
    return false;
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E5E5] bg-[#FAFAFA]/95 backdrop-blur-sm">
      <div className="relative mx-auto max-w-gallery px-5 sm:px-8 lg:px-12">
        {menuAlignment === 'centered' ? (
          <div className="flex flex-col items-center py-5 sm:py-6">
            {/* Authenticated Admin Controls (top-right, desktop only when logged in) */}
            {user && (
              <div className="hidden md:flex items-center gap-2 absolute right-8 lg:right-12 top-5">
                <Link
                  to="/admin"
                  className="inline-flex h-8 items-center gap-1.5 bg-[#111111] px-3 text-[11px] font-medium tracking-[0.02em] text-white transition-colors hover:bg-[#2A2A2A]"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span>Admin Dashboard</span>
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex h-8 items-center gap-1 border border-[#E5E5E5] bg-white px-2.5 text-[11px] text-[#525252] transition-colors hover:border-[#111111] hover:text-[#111111]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}

            {/* Centered Studio Wordmark */}
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center focus-visible:outline-none"
              aria-label="Ofentse Seshabela Studio and Projects Home"
            >
              <img
                src="/assets/brand/logo-black.png"
                alt="Ofentse Seshabela Studio and Projects"
                className="h-10 sm:h-12 w-auto object-contain"
              />
            </Link>

            {/* Centered Desktop Navigation Directly Underneath Logo */}
            <nav
              aria-label="Main navigation"
              className="hidden md:flex items-center justify-center gap-8 lg:gap-10 mt-4 pt-3 border-t border-[#ECECEC] w-full max-w-2xl"
            >
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'relative py-1 text-[13px] tracking-[0.04em] transition-colors',
                      isNavItemActive(item.to, isActive)
                        ? 'text-[#111111] font-medium after:absolute after:left-0 after:right-0 after:-bottom-1 after:h-[1.5px] after:bg-[#111111]'
                        : 'text-[#525252] hover:text-[#111111]'
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            {/* Centered Mobile Menu Trigger Directly Underneath Logo */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
              className="mt-3.5 inline-flex h-10 items-center justify-center gap-2 border border-[#E5E5E5] bg-white px-5 text-xs font-medium tracking-[0.06em] text-[#111111] transition-colors hover:border-[#111111] md:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              <span>{mobileOpen ? 'Close' : 'Menu'}</span>
            </button>
          </div>
        ) : (
          /* Modular Side-Aligned Fallback Layout */
          <div className="flex h-[76px] items-center justify-between">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="flex items-center py-2"
              aria-label="Ofentse Seshabela Studio and Projects Home"
            >
              <img
                src="/assets/brand/logo-black.png"
                alt="Ofentse Seshabela Studio and Projects"
                className="h-9 sm:h-10 w-auto object-contain"
              />
            </Link>

            <div className="hidden md:flex items-center gap-8">
              <nav aria-label="Main navigation" className="flex items-center gap-8">
                {NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      cn(
                        'relative py-1 text-[13px] tracking-[0.03em] transition-colors',
                        isNavItemActive(item.to, isActive)
                          ? 'text-[#111111] font-medium after:absolute after:left-0 after:right-0 after:-bottom-1 after:h-[1.5px] after:bg-[#111111]'
                          : 'text-[#525252] hover:text-[#111111]'
                      )
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>
              {user && (
                <div className="flex items-center gap-2 border-l border-[#E5E5E5] pl-6">
                  <Link
                    to="/admin"
                    className="inline-flex h-9 items-center gap-1.5 bg-[#111111] px-3.5 text-xs font-medium text-white"
                  >
                    <LayoutDashboard className="h-3.5 w-3.5" />
                    <span>Admin Dashboard</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex h-9 items-center gap-1.5 border border-[#E5E5E5] bg-white px-3 text-xs text-[#525252]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>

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
        )}
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#E5E5E5] bg-white px-5 py-4 md:hidden"
        >
          <div className="flex flex-col divide-y divide-[#F0F0F0] text-center">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'py-3.5 text-base transition-colors',
                    isNavItemActive(item.to, isActive)
                      ? 'font-medium text-[#111111]'
                      : 'text-[#525252]'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>

          {user && (
            <div className="mt-4 flex flex-col gap-2 border-t border-[#E5E5E5] pt-4">
              <div className="text-center text-[11px] text-[#737373]">
                Signed in as {user.email}
              </div>
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-11 w-full items-center justify-center gap-2 bg-[#111111] px-4 text-xs font-medium text-white"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>Admin Dashboard</span>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex h-11 w-full items-center justify-center gap-2 border border-[#E5E5E5] bg-[#FAFAFA] px-4 text-xs font-medium text-[#111111]"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </nav>
      )}
    </header>
  );
}
