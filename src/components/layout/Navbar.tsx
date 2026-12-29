import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { routes, navItems } from '../../lib/routes';
import { PhoenixMark } from '../icons/PhoenixMark';
import { ThemeToggle } from '../glass/ThemeToggle';
import { GlassButton } from '../glass/GlassButton';
import { usePortfolio } from '../../context/PortfolioContext';

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { data } = usePortfolio();

  return (
    <header className="sticky top-4 z-50 mx-auto w-[95vw]">
      <nav className="glass-nav flex items-center justify-between gap-4 rounded-2xl px-6 py-3.5">
        <Link
          to={routes.home}
          className="group flex shrink-0 items-center gap-3.5"
          aria-label="Home"
          onClick={() => setOpen(false)}
        >
          <PhoenixMark size={48} alt="" className="transition-transform duration-300 group-hover:rotate-6" />
          <span className="nav-brand-gradient">{data.profile.fullName}</span>
        </Link>

        <ul className="hidden items-center gap-3 md:flex">
          {navItems.map((item) => {
            const isActive = item.href === routes.home ? pathname === '/' : pathname.startsWith(item.href);
            return (
              <li key={item.href}>
                <GlassButton
                  to={item.href}
                  variant={isActive ? 'brand' : 'black'}
                  size="md"
                 
                >
                  {item.label}
                </GlassButton>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="glass-circle-btn mobile-only-btn h-11! w-11! rounded-xl!"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              {open ? (
                <>
                  <line x1="5" y1="5" x2="19" y2="19" />
                  <line x1="19" y1="5" x2="5" y2="19" />
                </>
              ) : (
                <>
                  <line x1="4" y1="7" x2="20" y2="7" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <line x1="4" y1="17" x2="20" y2="17" />
                </>
              )}
            </svg>
          </button>
        </div>
      </nav>

      {open && (
        <div className="glass-nav mt-2.5 rounded-2xl p-4 md:hidden">
          <ul className="flex flex-col gap-2.5">
            {navItems.map((item) => {
              const isActive = item.href === routes.home ? pathname === '/' : pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <NavLink to={item.href} end={item.href === routes.home} onClick={() => setOpen(false)} className="block">
                    <GlassButton variant={isActive ? 'brand' : 'black'} size="md" wide>
                      {item.label}
                    </GlassButton>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </header>
  );
}
