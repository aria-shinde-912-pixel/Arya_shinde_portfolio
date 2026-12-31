import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { NAV_ITEMS, PROFILE } from '../data/portfolio';
import { useSmoothScroll } from './SmoothScroll';

interface NavbarProps {
  activeSection: string;
}

export function Navbar({ activeSection }: NavbarProps) {
  const { scrollTo, pause, resume } = useSmoothScroll();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    pause();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      resume();
    };
  }, [menuOpen, pause, resume]);

  const handleNavigate = (id: string) => {
    setMenuOpen(false);
    requestAnimationFrame(() => {
      if (id === 'hero') {
        scrollTo(0);
      } else {
        scrollTo(`#${id}`);
      }
    });
  };

  return (
    <>
      <header
        data-nav-bar="true"
        className={`fixed top-0 inset-x-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-300 ${
          scrolled
            ? 'bg-[#0A1017]/86 backdrop-blur-md border-b border-[#A3B0BE]/14'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-14 h-[68px] flex items-center justify-between gap-6">
          {/* Left Wordmark — Name only, zero monogram/logo */}
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              handleNavigate('hero');
            }}
            className="font-display text-[15px] sm:text-[16px] font-semibold tracking-[0.14em] text-[#EEF2F5] whitespace-nowrap shrink-0 hover:text-[#72D8E7] transition-colors duration-200"
          >
            ARYA SHINDE
          </a>

          {/* Editorial Navigation: HOME / ABOUT / WORK / CAPABILITIES / CONTACT */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-3 lg:gap-4"
          >
            {NAV_ITEMS.map((item, idx) => {
              const isActive =
                activeSection === item.id ||
                (item.id === 'projects' && activeSection === 'projects') ||
                (item.id === 'hero' && activeSection === 'hero');
              return (
                <div key={item.id} className="flex items-center gap-3 lg:gap-4">
                  <a
                    href={`#${item.id}`}
                    data-active={isActive ? 'true' : 'false'}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavigate(item.id);
                    }}
                    className={`editorial-link font-mono-tech text-[11px] lg:text-[12px] tracking-[0.1em] whitespace-nowrap shrink-0 transition-colors duration-200 ${
                      isActive
                        ? 'text-[#EEF2F5]'
                        : 'text-[#A3B0BE] hover:text-[#EEF2F5]'
                    }`}
                  >
                    {item.label}
                  </a>
                  {idx < NAV_ITEMS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="font-mono-tech text-[11px] text-[#A3B0BE]/35 select-none"
                    >
                      /
                    </span>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 text-[#EEF2F5] hover:text-[#72D8E7] transition-colors shrink-0"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Full-Height Editorial Navigation Sheet */}
      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 md:hidden bg-[#0A1017] flex flex-col justify-between px-6 py-6"
        >
          <div className="flex items-center justify-between h-[56px]">
            <span className="font-display text-[15px] font-semibold tracking-[0.14em] text-[#EEF2F5]">
              ARYA SHINDE
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex items-center justify-center w-11 h-11 text-[#EEF2F5] hover:text-[#72D8E7]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex flex-col gap-1 my-auto">
            {NAV_ITEMS.map((item, idx) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigate(item.id);
                }}
                className={`flex items-baseline justify-between py-4 hairline-b transition-colors ${
                  activeSection === item.id
                    ? 'text-[#72D8E7]'
                    : 'text-[#EEF2F5] hover:text-[#72D8E7]'
                }`}
              >
                <span className="font-display text-3xl font-medium tracking-[-0.02em]">
                  {item.label}
                </span>
                <span className="font-mono-tech text-xs text-[#A3B0BE]">
                  0{idx + 1}
                </span>
              </a>
            ))}
          </nav>

          <div className="pt-6 hairline-t flex flex-col gap-1 text-xs font-mono-tech text-[#A3B0BE]">
            <span>{PROFILE.location}</span>
            <span className="text-[#EEF2F5]/80">{PROFILE.email}</span>
          </div>
        </div>
      )}
    </>
  );
}
