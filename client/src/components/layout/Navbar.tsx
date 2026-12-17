import { ArrowRight, Menu, Moon, Sun, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { CLIENT_BRANDING } from '../../config/branding';
import { useTheme } from '../../hooks/useTheme';
import brandLogo from '../../tokenpilot_logo_transparent.png';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isDark, toggleTheme } = useTheme();

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center rounded-lg px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
      isActive
        ? 'bg-[#EFF6FF] text-[#1E40AF] dark:bg-[#1E3A8A]/45 dark:text-blue-200'
        : 'text-[#64748B] hover:bg-slate-100/80 hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-[#1E293B] dark:hover:text-white'
    }`;

  const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex min-h-[44px] items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#EFF6FF] text-[#1E40AF] dark:bg-[#1E3A8A]/45 dark:text-blue-200'
        : 'text-[#0F172A] hover:bg-[#EFF6FF] dark:text-[#F8FAFC] dark:hover:bg-[#1E293B]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-xs transition-colors dark:border-[#1E293B] dark:bg-[#0F172A]/95">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          to="/"
          className="flex shrink-0 items-center rounded-lg bg-[#0F172A] px-2.5 py-1 transition-colors dark:bg-transparent dark:px-0 dark:py-0 focus-visible:outline-2 focus-visible:outline-offset-2"
          aria-label={`${CLIENT_BRANDING.productName} — ${CLIENT_BRANDING.subtitle}`}
        >
          <img
            src={brandLogo}
            alt={`${CLIENT_BRANDING.productName} — ${CLIENT_BRANDING.subtitle}`}
            className="h-9 w-auto object-contain sm:h-10"
          />
        </Link>

        {/* Systematic Ordered Navigation: Home -> Optimizer -> Pricing Data & Methodology -> About */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/optimize" className={navLinkClass}>
            Optimizer
          </NavLink>
          <NavLink to="/pricing" className={navLinkClass}>
            Pricing Data &amp; Methodology
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About
          </NavLink>
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-[#0F172A] transition hover:bg-slate-100 dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:hover:bg-[#334155]"
          >
            {isDark ? (
              <>
                <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                <span>Dark</span>
              </>
            )}
          </button>

          <Link
            to="/optimize"
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1E40AF]"
          >
            Open Optimizer
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC]"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#0F172A] hover:bg-slate-50 dark:border-[#334155] dark:text-[#F8FAFC] dark:hover:bg-[#1E293B]"
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#E2E8F0] bg-white px-4 py-4 dark:border-[#1E293B] dark:bg-[#0F172A] md:hidden">
          <nav className="flex flex-col gap-1.5" aria-label="Mobile navigation">
            <NavLink to="/" end onClick={() => setMobileOpen(false)} className={mobileLinkClass}>
              Home
            </NavLink>
            <NavLink to="/optimize" onClick={() => setMobileOpen(false)} className={mobileLinkClass}>
              Optimizer
            </NavLink>
            <NavLink to="/pricing" onClick={() => setMobileOpen(false)} className={mobileLinkClass}>
              Pricing Data &amp; Methodology
            </NavLink>
            <NavLink to="/about" onClick={() => setMobileOpen(false)} className={mobileLinkClass}>
              About
            </NavLink>
            <button
              type="button"
              onClick={() => {
                toggleTheme();
                setMobileOpen(false);
              }}
              className="mt-1 flex min-h-[44px] items-center justify-between rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm font-medium text-[#0F172A] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC]"
            >
              <span>Theme Mode</span>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] dark:text-blue-300">
                {isDark ? 'Dark Mode (Switch to Light)' : 'Light Mode (Switch to Dark)'}
              </span>
            </button>
            <Link
              to="/optimize"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF]"
            >
              Open Optimizer
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
