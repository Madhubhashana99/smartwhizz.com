import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { SectionId } from '../types/site';

interface HeaderProps {
  activeSection: SectionId;
  onNavigate: (section: SectionId) => void;
}

const NAV_LINKS: Array<{ id: SectionId; label: string }> = [
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'why-us', label: 'Why Us' },
  { id: 'process', label: 'Process' },
  { id: 'contact', label: 'Contact' },
];

export function Header({ activeSection, onNavigate }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (id: SectionId) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-200 ${
        scrolled
          ? 'bg-white/95 border-b border-[#E4E4E7]'
          : 'bg-white/90 border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6 lg:px-10">
        {/* Zone 1: Company logo mark */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('hero');
          }}
          aria-label="SmartWhizz home"
          className="inline-flex h-9 w-[124px] sm:h-10 sm:w-[136px] items-center justify-center overflow-hidden rounded-md bg-[#E11B22] shrink-0 transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DC2626]"
        >
          <img
            src="/assets/aistudio/Logo_2aa3ef94.jpg"
            alt="SmartWhizz logo"
            width={136}
            height={40}
            decoding="async"
            className="h-full w-full object-cover object-center"
          />
        </a>

        {/* Zone 2: Clean single-line text links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.id);
                }}
                className={`relative text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DC2626] ${
                  isActive
                    ? 'text-[#0B0B0D]'
                    : 'text-[#52525B] hover:text-[#0B0B0D]'
                }`}
              >
                {link.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#DC2626]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('contact')}
            className="hidden sm:inline-flex items-center justify-center rounded-md bg-[#0B0B0D] px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#DC2626] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626]"
          >
            Get a Free Quote
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex md:hidden h-11 w-11 items-center justify-center rounded-md border border-[#E4E4E7] bg-white text-[#0B0B0D] hover:border-[#0B0B0D] cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E4E4E7] bg-white px-4 pb-5 pt-2 shadow-lg max-h-[calc(100dvh-4rem)] overflow-y-auto">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(link.id);
                  }}
                  className={`flex min-h-[46px] items-center justify-between text-base font-medium border-b border-[#F5F5F7] ${
                    isActive ? 'text-[#DC2626]' : 'text-[#0B0B0D] hover:text-[#DC2626]'
                  }`}
                >
                  <span>{link.label}</span>
                </a>
              );
            })}
            <button
              type="button"
              onClick={() => handleLinkClick('contact')}
              className="mt-4 min-h-[46px] w-full rounded-md bg-[#DC2626] px-4 py-3 text-sm font-medium text-white hover:bg-[#B91C1C] cursor-pointer"
            >
              Get a Free Quote
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
