import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  onOpenPersonalize: () => void;
}

const NAV_LINKS = [
  { href: '#countdown', label: 'Countdown' },
  { href: '#story', label: 'Our Story' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#voicenote', label: 'Voice Note' },
  { href: '#celebration', label: 'Celebration' },
];

export const Navbar: React.FC<NavbarProps> = ({ onOpenPersonalize }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#C58A8A]/15 bg-[#050505]/95">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#hero"
          className="font-serif-editorial text-xl sm:text-2xl font-medium tracking-wide text-white whitespace-nowrap shrink-0 hover:text-[#E8D6C3] transition-colors"
        >
          Dattaraj · OG
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-7 text-xs tracking-[0.16em] uppercase text-[#E8D6C3]/80"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap shrink-0 py-1 hover:text-white transition-colors relative after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-0 after:h-[1px] after:bg-[#C58A8A] hover:after:w-full after:transition-all after:duration-200"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action + mobile menu button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenPersonalize}
            className="px-4 py-2 rounded-full border border-[#C58A8A]/35 text-xs tracking-[0.14em] uppercase text-[#E8D6C3] hover:bg-[#240710] hover:border-[#C58A8A] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C58A8A]"
          >
            Personalize
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden p-2 rounded-full border border-[#C58A8A]/25 text-[#E8D6C3] hover:text-white cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="lg:hidden border-t border-[#C58A8A]/15 bg-[#050505] px-6 py-4 flex flex-col gap-3"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="py-2 text-xs tracking-[0.18em] uppercase text-[#E8D6C3]/85 hover:text-white border-b border-[#C58A8A]/10 last:border-none"
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
};
