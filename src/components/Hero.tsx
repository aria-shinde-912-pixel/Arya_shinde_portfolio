import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { ArrowDownRight } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { ensureGsapPlugins, gsap, prefersReducedMotion } from '../lib/gsap';
import { SafeImage } from './SafeImage';
import { HeroScene3D } from './visuals/HeroScene3D';
import { Magnetic } from './Magnetic';
import { useSmoothScroll } from './SmoothScroll';

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const typoRef = useRef<HTMLDivElement>(null);
  const backdropPlateRef = useRef<HTMLDivElement>(null);
  const portraitMaskRef = useRef<HTMLDivElement>(null);
  const portraitImgRef = useRef<HTMLDivElement>(null);
  const { scrollTo } = useSmoothScroll();

  useGSAP(
    () => {
      ensureGsapPlugins();
      if (prefersReducedMotion()) return;

      // Exact Phase 1 non-blocking opening sequence — zero preloader / timer / overlay
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      // 1. Navigation enters subtly (element lives outside sectionRef scope)
      const navEl = document.querySelector<HTMLElement>('[data-nav-bar="true"]');
      if (navEl) {
        tl.from(navEl, {
          y: -14,
          opacity: 0,
          duration: 0.6,
        });
      }

      // 2. Main typography appears through staggered line movement
      tl.from(
          '.hero-line-inner',
          {
            yPercent: 108,
            opacity: 0,
            duration: 0.9,
            stagger: 0.12,
            ease: 'power4.out',
          },
          '-=0.35',
        )
        // 3. Supporting introduction enters in sequence
        .from(
          '.hero-intro',
          {
            y: 18,
            opacity: 0,
            duration: 0.7,
            stagger: 0.08,
          },
          '-=0.55',
        )
        // 4. Portrait reveals through an elegant clipping mask
        .fromTo(
          portraitMaskRef.current,
          { clipPath: 'inset(100% 0% 0% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1.0,
            ease: 'power3.inOut',
          },
          '-=0.72',
        )
        .from(
          portraitImgRef.current,
          {
            scale: 1.07,
            duration: 1.15,
            ease: 'power3.out',
          },
          '<',
        )
        // 5. Supporting artwork settles into position
        .from(
          backdropPlateRef.current,
          {
            y: 28,
            scale: 1.04,
            opacity: 0,
            duration: 0.95,
            ease: 'power3.out',
          },
          '-=0.85',
        )
        // 6. Technical labels appear
        .from(
          '.hero-tech-label',
          {
            y: 12,
            opacity: 0,
            duration: 0.6,
            stagger: 0.06,
          },
          '-=0.55',
        );

      // Scroll-linked transitions (GSAP + ScrollTrigger)
      gsap.to(typoRef.current, {
        yPercent: -10,
        opacity: 0.4,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.to(portraitMaskRef.current, {
        yPercent: 7,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.to(portraitImgRef.current, {
        scale: 1.06,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.to(backdropPlateRef.current, {
        yPercent: 14,
        xPercent: -2,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    },
    { scope: sectionRef },
  );

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion() || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    e.currentTarget.style.setProperty('--hero-mx', `${x.toFixed(1)}%`);
    e.currentTarget.style.setProperty('--hero-my', `${y.toFixed(1)}%`);
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      className="relative min-h-[100svh] flex flex-col justify-between overflow-hidden bg-[#0A1017] pt-[78px] pb-7 sm:pb-9"
    >
      {/* Ambient full-bleed subtle graphite atmosphere + gentle pointer-responsive light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(620px circle at var(--hero-mx, 78%) var(--hero-my, 34%), rgba(77, 120, 255, 0.085) 0%, rgba(29, 43, 58, 0.24) 36%, rgba(10, 16, 23, 0) 68%)',
        }}
      />

      {/* Main Asymmetrical Editorial Stage */}
      <div className="flex-1 flex items-center w-full max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-14 py-6 lg:py-8">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
          {/* Left Typographic Column (~58% desktop width) */}
          <div
            ref={typoRef}
            className="lg:col-span-7 flex flex-col justify-center will-change-transform relative z-10"
          >
            {/* Positioning */}
            <div className="hero-intro font-mono-tech text-[11px] sm:text-[12px] tracking-[0.14em] leading-[1.7] text-[#72D8E7] mb-5 sm:mb-7">
              <span className="block">SOFTWARE DEVELOPER</span>
              <span className="block text-[#A3B0BE]">
                APPLIED AI / INTELLIGENT SYSTEMS
              </span>
            </div>

            {/* Monumental Staggered Name */}
            <h1 className="font-display font-semibold text-[#EEF2F5] tracking-[-0.045em] leading-[0.88] text-[clamp(3.9rem,11.5vw,9.2rem)]">
              <span className="block overflow-hidden pb-1">
                <span className="hero-line-inner block will-change-transform">
                  ARYA
                </span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span className="hero-line-inner block will-change-transform">
                  SHINDE
                </span>
              </span>
            </h1>

            {/* Supporting Introduction */}
            <p className="hero-intro mt-7 sm:mt-9 text-[15px] sm:text-[17px] leading-[1.68] text-[#A3B0BE] max-w-[52ch]">
              {PROFILE.heroStatement}
            </p>

            {/* Primary & Secondary Actions */}
            <div className="hero-intro mt-8 sm:mt-10 flex flex-wrap items-center gap-6">
              <Magnetic strength={0.2}>
                <a
                  href="#projects"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo('#projects');
                  }}
                  className="group inline-flex items-center gap-2.5 px-6 py-3 bg-[#4D78FF] hover:bg-[#3A63E6] text-[#EEF2F5] font-mono-tech text-[12px] tracking-[0.08em] transition-colors duration-200 rounded-sm whitespace-nowrap"
                >
                  <span>EXPLORE MY WORK</span>
                  <ArrowDownRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
                </a>
              </Magnetic>

              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo('#contact');
                }}
                className="editorial-link font-mono-tech text-[12px] tracking-[0.08em] text-[#EEF2F5] hover:text-[#72D8E7] transition-colors duration-200 whitespace-nowrap"
              >
                GET IN TOUCH
              </a>
            </div>
          </div>

          {/* Right Three-Layer Depth Composition (~42% desktop width) */}
          <div className="lg:col-span-5 relative flex items-center justify-center lg:justify-end">
            <div className="relative w-full max-w-[460px] lg:max-w-[500px] aspect-[3/4] mx-auto lg:mx-0 mb-11 lg:mb-3">
              {/* Layer 1 — Background: Custom-Built Three.js Precision Mechanical & Circuit Environment */}
              <div
                aria-hidden="true"
                className="absolute inset-0 overflow-hidden bg-[#0A1017] hairline-all"
              >
                <div
                  ref={backdropPlateRef}
                  className="w-full h-[112%] -mt-[6%] will-change-transform"
                >
                  <HeroScene3D />
                </div>
                {/* Controlled studio edge integration keeping 3D metal & cobalt lights crisp behind subject */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A1017]/80 via-[#0A1017]/8 to-[#0A1017]/32" />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0A1017]/36 via-transparent to-[#0A1017]/20" />
              </div>

              {/* Layer 2 — Midground: Subtle Architectural Depth Planes & Soft Studio Separation Glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden"
              >
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(64% 58% at 52% 48%, rgba(77, 120, 255, 0.16) 0%, rgba(114, 216, 231, 0.06) 44%, rgba(10, 16, 23, 0) 74%)',
                  }}
                />
                <div className="absolute left-[6%] right-[6%] top-[6%] bottom-[6%] border border-[#EEF2F5]/[0.07]" />
                <div className="hidden sm:block absolute -left-5 bottom-12 w-24 h-[1px] bg-gradient-to-r from-[#72D8E7]/55 to-transparent" />
                <div className="hidden sm:block absolute -right-4 top-14 w-[1px] h-28 bg-gradient-to-b from-[#4D78FF]/65 to-transparent" />
              </div>

              {/* Layer 3 — Foreground: Arya's Genuine Transparent-Background Cutout */}
              <div
                ref={portraitMaskRef}
                className="absolute inset-0 z-10 overflow-hidden pointer-events-none will-change-transform flex items-end justify-center"
              >
                <div
                  ref={portraitImgRef}
                  className="w-full h-full flex items-end justify-center will-change-transform"
                >
                  <SafeImage
                    src={PROFILE.portraitSrc}
                    alt="Portrait of Arya Shinde"
                    fallbackTitle="Arya Shinde"
                    loading="eager"
                    fetchPriority="high"
                    decoding="sync"
                    className="w-full h-full object-contain object-bottom drop-shadow-[0_18px_42px_rgba(10,16,23,0.72)]"
                  />
                </div>
                {/* Soft bottom grounding fade so portrait settles naturally into the hero frame */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0A1017]/65 to-transparent"
                />
              </div>

              {/* Caption positioned beneath composed 3-layer frame */}
              <div className="hero-tech-label absolute -bottom-10 inset-x-0 flex items-center justify-between font-mono-tech text-[11px] tracking-[0.06em] text-[#A3B0BE]">
                <span>ARYA SHINDE</span>
                <span className="text-[#72D8E7]/90">PUNE, INDIA</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Defined Bottom Technical Metadata Band */}
      <div className="hero-tech-label max-w-[1400px] w-full mx-auto px-5 sm:px-8 lg:px-14 pt-5 hairline-t flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-mono-tech text-[11px] sm:text-[12px] tracking-[0.08em] text-[#A3B0BE]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="text-[#EEF2F5]/92">
            ELECTRONICS &amp; TELECOMMUNICATION ENGINEERING
          </span>
          <span aria-hidden="true" className="hidden sm:inline text-[#4D78FF]">
            ·
          </span>
          <span>PUNE, INDIA</span>
        </div>

        <button
          type="button"
          onClick={() => scrollTo('#about')}
          className="editorial-link self-start sm:self-auto text-[#72D8E7] hover:text-[#EEF2F5] transition-colors shrink-0 whitespace-nowrap"
        >
          SCROLL TO ABOUT
        </button>
      </div>
    </section>
  );
}
