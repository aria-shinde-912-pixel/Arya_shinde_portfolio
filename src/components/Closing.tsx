import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { ArrowUp, ArrowUpRight, Check, Copy } from 'lucide-react';
import { NAV_ITEMS, PROFILE, SOCIAL_LINKS } from '../data/portfolio';
import { ensureGsapPlugins, gsap, prefersReducedMotion } from '../lib/gsap';
import { ClosingGeometry } from './visuals/ClosingGeometry';
import { Magnetic } from './Magnetic';
import { useSmoothScroll } from './SmoothScroll';

export function Closing() {
  const sectionRef = useRef<HTMLElement>(null);
  const horizonLineRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const { scrollTo } = useSmoothScroll();

  const verifiedSocialLinks = SOCIAL_LINKS.filter(
    (link) => link.href.trim().length > 0,
  );
  const currentYear = new Date().getFullYear();

  useGSAP(
    () => {
      ensureGsapPlugins();
      if (prefersReducedMotion()) return;

      gsap.fromTo(
        '.closing-line-inner',
        { yPercent: 108, opacity: 0, filter: 'blur(6px)' },
        {
          yPercent: 0,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 1.0,
          stagger: 0.14,
          ease: 'power4.out',
          clearProps: 'filter',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 74%',
            once: true,
          },
        },
      );

      gsap.from('.closing-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 72%',
          once: true,
        },
      });

      if (horizonLineRef.current) {
        gsap.fromTo(
          horizonLineRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'power3.out',
            duration: 1.15,
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 70%',
              once: true,
            },
          },
        );
      }

    },
    { scope: sectionRef },
  );

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <footer
      id="contact"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#0A1017] min-h-[88svh] flex flex-col justify-between pt-24 sm:pt-32 lg:pt-36 pb-10 hairline-t"
    >
      {/* Restrained dimensional architectural geometry — zero photographs */}
      <ClosingGeometry />

      {/* Top Metadata Band */}
      <div className="relative z-10 max-w-[1400px] w-full mx-auto px-5 sm:px-8 lg:px-14">
        <div className="closing-reveal flex flex-wrap items-center justify-between gap-4 pb-6 hairline-b font-mono-tech text-[11px] sm:text-[12px] tracking-[0.1em] text-[#A3B0BE]">
          <span className="text-[#72D8E7]">06. CONTACT</span>
          <span>{PROFILE.fullLocation.toUpperCase()}</span>
        </div>
      </div>

      {/* Main Closing Statement & Direct Email Access */}
      <div className="relative z-10 max-w-[1400px] w-full mx-auto px-5 sm:px-8 lg:px-14 my-auto py-16 sm:py-20 lg:py-24">
        <h2 className="font-display font-semibold text-[#EEF2F5] tracking-[-0.04em] leading-[0.94] text-[clamp(2.5rem,7.2vw,6.2rem)] max-w-[15ch]">
          <span className="block overflow-hidden pb-1">
            <span className="closing-line-inner block will-change-transform">
              HAVE A PROJECT
            </span>
          </span>
          <span className="block overflow-hidden pb-1">
            <span className="closing-line-inner block will-change-transform">
              OR AN IDEA IN MIND?
            </span>
          </span>
        </h2>

        <p className="closing-reveal mt-8 text-[16px] sm:text-[18px] leading-[1.68] text-[#A3B0BE] max-w-[50ch]">
          I&rsquo;m always interested in exploring new technologies, building useful software and learning through real engineering challenges.
        </p>

        {/* Accessible Direct Email Line */}
        <div className="closing-reveal mt-12">
          <a
            href={`mailto:${PROFILE.email}`}
            className="editorial-link font-display font-medium text-[#EEF2F5] hover:text-[#72D8E7] tracking-[-0.025em] text-[clamp(1.3rem,3.4vw,2.6rem)] transition-colors duration-200 break-all sm:break-normal"
          >
            {PROFILE.email}
          </a>
        </div>

        {/* Functional Actions: Mailto + Copy Clipboard */}
        <div className="closing-reveal mt-8 flex flex-wrap items-center gap-4">
          <Magnetic strength={0.2}>
            <a
              href={`mailto:${PROFILE.email}`}
              className="group inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#4D78FF] hover:bg-[#3A63E6] text-[#EEF2F5] font-mono-tech text-[12px] tracking-[0.08em] transition-colors duration-200 rounded-sm whitespace-nowrap"
            >
              <span>SEND AN EMAIL</span>
              <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </Magnetic>

          <button
            type="button"
            onClick={handleCopyEmail}
            className="inline-flex items-center gap-2.5 px-5 py-3.5 bg-[#0A1017]/90 hover:bg-[#152231] text-[#EEF2F5] font-mono-tech text-[12px] tracking-[0.06em] hairline-all transition-colors duration-200 rounded-sm whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#72D8E7]" />
                <span className="text-[#72D8E7]">COPIED</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-[#A3B0BE]" />
                <span>COPY ADDRESS</span>
              </>
            )}
          </button>

          {verifiedSocialLinks.map((social) => (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="editorial-link font-mono-tech text-[12px] tracking-[0.08em] text-[#EEF2F5] hover:text-[#72D8E7] transition-colors whitespace-nowrap ml-2"
            >
              <span>{social.label.toUpperCase()}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          ))}
        </div>

        {/* Contact Details Strip */}
        <div className="closing-reveal mt-12 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono-tech text-[11px] sm:text-[12px] tracking-[0.08em] text-[#A3B0BE]">
          <span className="text-[#EEF2F5]">ARYA SHINDE</span>
          <span aria-hidden="true" className="text-[#4D78FF]">
            ·
          </span>
          <span>{PROFILE.fullLocation.toUpperCase()}</span>
        </div>
      </div>

      {/* Luminous Horizon Divider + Minimal Footer */}
      <div className="relative z-10 max-w-[1400px] w-full mx-auto px-5 sm:px-8 lg:px-14">
        <div className="relative h-[1px] w-full bg-[#A3B0BE]/18 overflow-hidden mb-6">
          <div
            ref={horizonLineRef}
            className="h-full w-full bg-gradient-to-r from-[#4D78FF] via-[#72D8E7] to-transparent origin-left will-change-transform"
          />
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 font-mono-tech text-[11px] tracking-[0.08em] text-[#A3B0BE]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="text-[#EEF2F5] font-medium">ARYA SHINDE</span>
            <span aria-hidden="true" className="text-[#A3B0BE]/40">
              /
            </span>
            <a
              href={`mailto:${PROFILE.email}`}
              className="hover:text-[#72D8E7] transition-colors"
            >
              {PROFILE.email}
            </a>
            <span aria-hidden="true" className="text-[#A3B0BE]/40">
              /
            </span>
            <span>&copy; {currentYear}</span>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <nav
              aria-label="Footer navigation"
              className="flex flex-wrap items-center gap-5"
            >
              {NAV_ITEMS.filter((item) => item.id !== 'contact').map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    if (item.id === 'hero') {
                      scrollTo(0);
                    } else {
                      scrollTo(`#${item.id}`);
                    }
                  }}
                  className="hover:text-[#EEF2F5] transition-colors whitespace-nowrap"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <button
              type="button"
              onClick={() => scrollTo(0)}
              className="inline-flex items-center gap-1.5 text-[#72D8E7] hover:text-[#EEF2F5] transition-colors whitespace-nowrap"
            >
              <span>TOP</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
