import { Link } from 'react-router-dom';
import { CLIENT_BRANDING } from '../../config/branding';

export function Footer() {
  return (
    <footer className="border-t border-[#E2E8F0] bg-white transition-colors dark:border-[#1E293B] dark:bg-[#0F172A]">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center">
        <div>
          <p className="text-sm font-semibold text-[#0F172A] dark:text-white">
            {CLIENT_BRANDING.productName} — {CLIENT_BRANDING.subtitle}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
            Built for the {CLIENT_BRANDING.sponsorName} Web Development Intern Assignment. Deterministic
            USD pricing verified against official provider documentation.
          </p>
        </div>
        <nav
          className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium text-[#64748B] dark:text-[#94A3B8]"
          aria-label="Footer"
        >
          <Link to="/" className="hover:text-[#2563EB] dark:hover:text-blue-400">
            Home
          </Link>
          <Link to="/optimize" className="hover:text-[#2563EB] dark:hover:text-blue-400">
            Optimizer
          </Link>
          <Link to="/pricing" className="hover:text-[#2563EB] dark:hover:text-blue-400">
            Pricing Data &amp; Methodology
          </Link>
          <Link to="/about" className="hover:text-[#2563EB] dark:hover:text-blue-400">
            About
          </Link>
          <span className="text-xs text-[#64748B] dark:text-[#64748B]">Snapshot: 2026-12-15</span>
        </nav>
      </div>
    </footer>
  );
}
