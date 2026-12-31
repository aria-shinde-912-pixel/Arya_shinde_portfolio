import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight } from 'lucide-react';
import { PROJECTS, type ProjectItem } from '../data/portfolio';
import {
  ensureGsapPlugins,
  gsap,
  prefersReducedMotion,
  ScrollTrigger,
} from '../lib/gsap';
import { ProjectVisual } from './visuals/ProjectVisual';
import { Magnetic } from './Magnetic';
import { useSmoothScroll } from './SmoothScroll';

interface SelectedProjectsProps {
  onSelectProject: (project: ProjectItem) => void;
}

const GALLERY_RING_RADIUS = 19;
const GALLERY_RING_CIRCUMFERENCE = 2 * Math.PI * GALLERY_RING_RADIUS;
const PROJECT_SURFACE_TONES = ['#070B10', '#0C1524', '#101A28', '#0A161F'];

function ProjectFrameOverlay({ projectId }: { projectId: string }) {
  if (projectId === 'dental-vision') {
    // Pure monochrome darkroom presentation — zero decorative brackets or callouts
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A1017]/52 via-transparent to-transparent"
    />
  );
}

export function SelectedProjects({ onSelectProject }: SelectedProjectsProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const openerRef = useRef<HTMLDivElement>(null);
  const pinContainerRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const ringProgressRef = useRef<SVGCircleElement>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [galleryPct, setGalleryPct] = useState(0);
  const [isReducedMotion, setIsReducedMotion] = useState(() =>
    prefersReducedMotion(),
  );
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true,
  );
  const { scrollTo } = useSmoothScroll();

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setIsReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);

    const dq = window.matchMedia('(min-width: 1024px)');
    const onDesktopChange = () => setIsDesktop(dq.matches);
    dq.addEventListener('change', onDesktopChange);

    return () => {
      mq.removeEventListener('change', onChange);
      dq.removeEventListener('change', onDesktopChange);
    };
  }, []);

  useGSAP(
    () => {
      ensureGsapPlugins();
      if (prefersReducedMotion()) return;

      // Oversized SELECTED / WORK. opening animation
      gsap.from('.work-opener-word', {
        yPercent: 108,
        opacity: 0,
        duration: 0.95,
        stagger: 0.12,
        ease: 'power4.out',
        scrollTrigger: {
          trigger: openerRef.current,
          start: 'top 80%',
          once: true,
        },
      });

      gsap.from('.work-opener-sub', {
        y: 22,
        opacity: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: openerRef.current,
          start: 'top 74%',
          once: true,
        },
      });

      // Subtle horizontal scroll-linked split on SELECTED / WORK.
      gsap.to('.work-split-left', {
        xPercent: -4,
        ease: 'none',
        scrollTrigger: {
          trigger: openerRef.current,
          start: 'top 65%',
          end: 'bottom top',
          scrub: true,
        },
      });
      gsap.to('.work-split-right', {
        xPercent: 4,
        ease: 'none',
        scrollTrigger: {
          trigger: openerRef.current,
          start: 'top 65%',
          end: 'bottom top',
          scrub: true,
        },
      });

      const mm = gsap.matchMedia();

      // DESKTOP: Genuine scroll-pinned sequential project stage
      mm.add('(min-width: 1024px)', () => {
        const slides = gsap.utils.toArray<HTMLElement>('.proj-slide');
        const visualWraps = gsap.utils.toArray<HTMLElement>('.proj-visual-mask');
        const visualImgs = gsap.utils.toArray<HTMLElement>('.proj-visual-scale');

        gsap.set(slides, { autoAlpha: 0, y: 36, scale: 0.985 });
        gsap.set(slides[0], { autoAlpha: 1, y: 0, scale: 1 });

        gsap.set(visualWraps, {
          clipPath: 'inset(100% 0% 0% 0%)',
          zIndex: 1,
          opacity: 1,
          scale: 1,
          yPercent: 0,
        });
        gsap.set(visualWraps[0], {
          clipPath: 'inset(0% 0% 0% 0%)',
          zIndex: 2,
        });
        gsap.set(visualImgs, { scale: 1.09 });
        gsap.set(visualImgs[0], { scale: 1 });

        const totalSteps = PROJECTS.length - 1;
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: pinContainerRef.current,
            start: 'top top',
            end: `+=${totalSteps * 115}%`,
            pin: true,
            scrub: 0.65,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const p = self.progress;
              setGalleryPct(Math.round(p * 100));
              const nextIdx = Math.min(
                PROJECTS.length - 1,
                Math.max(0, Math.round(p * totalSteps)),
              );
              setActiveIndex(nextIdx);
            },
          },
        });

        scrollTriggerRef.current = tl.scrollTrigger ?? null;

        // Horizontal linear scrub rail
        tl.to(
          progressBarRef.current,
          { scaleX: 1, ease: 'none', duration: totalSteps },
          0,
        );

        // Circular SVG gallery progress indicator
        if (ringProgressRef.current) {
          tl.to(
            ringProgressRef.current,
            { strokeDashoffset: 0, ease: 'none', duration: totalSteps },
            0,
          );
        }

        // Coordinated transitions: outgoing project recedes, upcoming project enters via clip mask + scale settle
        for (let i = 0; i < totalSteps; i++) {
          const t = i;

          tl.to(
            slides[i],
            {
              autoAlpha: 0,
              y: -34,
              scale: 0.97,
              duration: 0.44,
              ease: 'power2.inOut',
            },
            t + 0.18,
          )
            .fromTo(
              slides[i + 1],
              { autoAlpha: 0, y: 38, scale: 0.985 },
              {
                autoAlpha: 1,
                y: 0,
                scale: 1,
                duration: 0.56,
                ease: 'power3.out',
              },
              t + 0.4,
            )
            // Synchronized tonal background transition tied to actual scroll progress
            .to(
              sectionRef.current,
              {
                backgroundColor: PROJECT_SURFACE_TONES[i + 1] ?? '#0A1017',
                duration: 0.85,
                ease: 'power2.inOut',
              },
              t + 0.18,
            )
            // Previous visual settles softly into a secondary receding position behind incoming mask
            .to(
              visualWraps[i],
              {
                scale: 0.93,
                yPercent: -6,
                opacity: 0.25,
                duration: 0.82,
                ease: 'power3.inOut',
              },
              t + 0.18,
            )
            .set(visualWraps[i + 1], { zIndex: i + 3 }, t + 0.18)
            .fromTo(
              visualWraps[i + 1],
              { clipPath: 'inset(100% 0% 0% 0%)', yPercent: 4 },
              {
                clipPath: 'inset(0% 0% 0% 0%)',
                yPercent: 0,
                duration: 0.84,
                ease: 'power3.inOut',
              },
              t + 0.18,
            )
            .fromTo(
              visualImgs[i + 1],
              { scale: 1.09 },
              {
                scale: 1,
                duration: 0.92,
                ease: 'power3.out',
              },
              t + 0.18,
            );
        }

        return () => {
          scrollTriggerRef.current = null;
        };
      });

      // MOBILE & TABLET: Clean vertical sequence without pinning or scroll traps
      mm.add('(max-width: 1023px)', () => {
        const cards = gsap.utils.toArray<HTMLElement>('.proj-mobile-card');
        cards.forEach((card) => {
          const mask = card.querySelector<HTMLElement>('.proj-mobile-mask');
          const img = card.querySelector<HTMLElement>('.proj-mobile-img');
          if (mask) {
            gsap.fromTo(
              mask,
              { clipPath: 'inset(10% 0% 10% 0%)' },
              {
                clipPath: 'inset(0% 0% 0% 0%)',
                duration: 0.9,
                ease: 'power3.out',
                scrollTrigger: {
                  trigger: card,
                  start: 'top 84%',
                  once: true,
                },
              },
            );
          }
          if (img) {
            gsap.fromTo(
              img,
              { scale: 1.07 },
              {
                scale: 1,
                duration: 1.1,
                ease: 'power3.out',
                scrollTrigger: {
                  trigger: card,
                  start: 'top 84%',
                  once: true,
                },
              },
            );
          }
          gsap.from(card.querySelectorAll('.proj-mobile-text'), {
            y: 22,
            opacity: 0,
            duration: 0.7,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 84%',
              once: true,
            },
          });
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  const handleJump = (index: number) => {
    setActiveIndex(index);
    const st = scrollTriggerRef.current;
    if (st) {
      const targetProgress = index / (PROJECTS.length - 1);
      const targetY = st.start + (st.end - st.start) * targetProgress;
      scrollTo(targetY);
    }
  };

  const activeProject = PROJECTS[activeIndex];
  const nextProject = PROJECTS[(activeIndex + 1) % PROJECTS.length];

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative bg-[#0A1017]"
    >
      {/* OVERSIZED EDITORIAL OPENING: SELECTED / WORK. */}
      <div
        ref={openerRef}
        className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-14 pt-24 sm:pt-32 lg:pt-36 pb-14 sm:pb-16 lg:pb-14"
      >
        <div className="work-opener-sub flex flex-wrap items-center justify-between gap-4 pb-6 mb-10 hairline-b font-mono-tech text-[11px] sm:text-[12px] tracking-[0.1em] text-[#A3B0BE]">
          <span className="text-[#72D8E7]">03. SELECTED WORK</span>
          <span>04 PROJECTS · AI &amp; SOFTWARE ENGINEERING</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
          <div className="lg:col-span-8">
            <h2 className="font-display font-semibold text-[#EEF2F5] tracking-[-0.045em] leading-[0.88] text-[clamp(3.3rem,10.2vw,8.4rem)]">
              <span className="work-split-left block overflow-hidden pb-1 will-change-transform">
                <span className="work-opener-word block will-change-transform">
                  SELECTED
                </span>
              </span>
              <span className="work-split-right block overflow-hidden pb-1 will-change-transform">
                <span className="work-opener-word block will-change-transform">
                  WORK.
                </span>
              </span>
            </h2>
          </div>
          <div className="lg:col-span-4 pb-2">
            <p className="work-opener-sub text-[16px] sm:text-[17px] leading-[1.65] text-[#A3B0BE] max-w-[38ch] lg:ml-auto">
              A collection of projects where I explore software, intelligent systems and practical engineering.
            </p>
          </div>
        </div>
      </div>

      {/* DESKTOP: Genuine Scroll-Pinned Sequential Project Stage (switches to vertical stack if reduced motion enabled) */}
      <div
        ref={pinContainerRef}
        className={`${
          isReducedMotion ? 'hidden' : 'hidden lg:flex'
        } flex-col justify-between min-h-screen w-full max-w-[1400px] mx-auto px-10 xl:px-14 pt-[76px] xl:pt-[88px] pb-6 xl:pb-9`}
      >
        {/* Top Pinned Rail: Active Indicator + Quick-Jump + Circular Progress */}
        <div className="flex items-center justify-between gap-8 pb-5 hairline-b">
          <div className="flex items-center gap-6">
            <span className="font-mono-tech text-[11px] tracking-[0.1em] text-[#A3B0BE]">
              STAGE
            </span>
            <div
              role="group"
              aria-label="Jump to project"
              className="flex items-center gap-1"
            >
              {PROJECTS.map((proj, idx) => (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => handleJump(idx)}
                  aria-current={activeIndex === idx ? 'true' : undefined}
                  className={`min-w-[40px] min-h-[38px] px-3 py-1.5 font-mono-tech text-[12px] transition-colors duration-200 whitespace-nowrap ${
                    activeIndex === idx
                      ? 'text-[#0A1017] bg-[#EEF2F5]'
                      : 'text-[#A3B0BE] hover:text-[#EEF2F5] bg-transparent'
                  }`}
                >
                  {proj.index}
                </button>
              ))}
            </div>
          </div>

          {/* Dedicated Circular Gallery Scroll Progress Indicator */}
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="font-mono-tech text-[12px] text-[#EEF2F5] tabular-nums">
                {activeProject.index} / 0{PROJECTS.length}
              </div>
              <div className="font-mono-tech text-[10px] text-[#A3B0BE] tracking-[0.06em]">
                NEXT: {activeIndex < PROJECTS.length - 1 ? nextProject.title.toUpperCase() : 'APPROACH'}
              </div>
            </div>

            <div
              aria-label={`Gallery progress ${galleryPct} percent`}
              className="relative w-11 h-11 flex items-center justify-center shrink-0"
            >
              <svg
                width="44"
                height="44"
                viewBox="0 0 44 44"
                className="-rotate-90"
                aria-hidden="true"
              >
                <circle
                  cx="22"
                  cy="22"
                  r={GALLERY_RING_RADIUS}
                  fill="none"
                  stroke="rgba(163, 176, 190, 0.22)"
                  strokeWidth="1.5"
                />
                <circle
                  ref={ringProgressRef}
                  cx="22"
                  cy="22"
                  r={GALLERY_RING_RADIUS}
                  fill="none"
                  stroke="#4D78FF"
                  strokeWidth="2"
                  strokeDasharray={GALLERY_RING_CIRCUMFERENCE}
                  strokeDashoffset={GALLERY_RING_CIRCUMFERENCE}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute font-mono-tech text-[10px] text-[#EEF2F5] tabular-nums">
                {galleryPct}
              </span>
            </div>
          </div>
        </div>

        {/* Center Stage: Dominant Active Project + Layered Masked Visuals */}
        <div className="relative flex-1 grid grid-cols-12 gap-12 items-center my-5">
          {/* Left Typography & Details Stack */}
          <div className="col-span-5 relative h-[380px] xl:h-[430px]">
            {PROJECTS.map((project, idx) => (
              <article
                key={project.id}
                aria-hidden={activeIndex !== idx}
                className="proj-slide absolute inset-0 flex flex-col justify-center will-change-transform"
              >
                <div className="flex items-baseline gap-4 mb-3">
                  <span className="font-display text-[54px] xl:text-[64px] font-semibold tracking-[-0.04em] leading-none text-[#4D78FF]/85 tabular-nums">
                    {project.index}
                  </span>
                  <span className="font-mono-tech text-[11px] tracking-[0.09em] text-[#72D8E7] leading-[1.45]">
                    {project.category}
                  </span>
                </div>

                <h3 className="font-display font-semibold text-[#EEF2F5] tracking-[-0.035em] leading-[1.0] text-[clamp(2.6rem,4.4vw,4.1rem)]">
                  {project.title}
                </h3>

                <p className="mt-5 text-[15px] xl:text-[16px] leading-[1.68] text-[#A3B0BE] max-w-[44ch]">
                  {project.summary}
                </p>

                {project.contribution && (
                  <p className="mt-4 text-[13px] leading-[1.6] text-[#EEF2F5]/86 max-w-[44ch]">
                    <span className="font-mono-tech text-[#72D8E7] mr-2">
                      ROLE:
                    </span>
                    {project.contribution}
                  </p>
                )}

                <div className="mt-5 pt-4 hairline-t flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono-tech text-[12px] text-[#EEF2F5]/88">
                  {project.stack.map((tech, tIdx) => (
                    <span key={tech} className="inline-flex items-center gap-3">
                      <span>{tech}</span>
                      {tIdx < project.stack.length - 1 && (
                        <span aria-hidden="true" className="text-[#4D78FF]">
                          /
                        </span>
                      )}
                    </span>
                  ))}
                </div>

                <div className="mt-7">
                  <Magnetic strength={0.18}>
                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      tabIndex={activeIndex === idx ? 0 : -1}
                      className="group inline-flex items-center gap-2.5 px-5 py-2.5 bg-[#152231] hover:bg-[#4D78FF] text-[#EEF2F5] font-mono-tech text-[12px] tracking-[0.06em] hairline-all hover:border-[#4D78FF] transition-colors duration-200 rounded-sm whitespace-nowrap"
                    >
                      <span>EXPLORE PROJECT</span>
                      <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </button>
                  </Magnetic>
                </div>
              </article>
            ))}
          </div>

          {/* Right Layered Clip-Mask Gallery Deck */}
          <div className="col-span-7 flex flex-col">
            <button
              type="button"
              onClick={() => onSelectProject(activeProject)}
              aria-label={`Explore ${activeProject.title}`}
              className="group relative w-full aspect-[16/10] max-h-[60vh] overflow-hidden bg-[#05080C] hairline-all cursor-pointer text-left"
            >
              {PROJECTS.map((project, idx) => (
                <div
                  key={project.id}
                  className="proj-visual-mask absolute inset-0 w-full h-full will-change-transform bg-[#05080C] origin-center"
                >
                  <div className="proj-visual-scale w-full h-full will-change-transform">
                    <ProjectVisual
                      projectId={project.id}
                      active={isDesktop && !isReducedMotion && activeIndex === idx}
                    />
                  </div>
                  <ProjectFrameOverlay projectId={project.id} />
                </div>
              ))}
            </button>

            {/* Visible Authenticity Caption directly below artwork */}
            <div className="mt-3 flex items-center justify-between gap-4 text-[12px] leading-[1.45]">
              <p className="font-mono-tech text-[#A3B0BE]">
                {activeProject.authenticityLabel}
              </p>
              <button
                type="button"
                onClick={() => onSelectProject(activeProject)}
                className="editorial-link font-mono-tech text-[#72D8E7] shrink-0 whitespace-nowrap"
              >
                READ NOTES
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Scrub Progress Line */}
        <div className="pt-4 hairline-t">
          <div className="relative h-[2px] w-full bg-[#1D2B3A] overflow-hidden">
            <div
              ref={progressBarRef}
              className="h-full w-full bg-[#4D78FF] origin-left scale-x-0 will-change-transform"
            />
          </div>
        </div>
      </div>

      {/* MOBILE, TABLET & REDUCED-MOTION: Clean Vertical Editorial Sequence (no pinning or overlap) */}
      <div
        className={`${
          isReducedMotion ? 'block' : 'lg:hidden'
        } max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-14 pb-24`}
      >
        <div className="flex flex-col gap-20 sm:gap-24">
          {PROJECTS.map((project) => (
            <article
              key={project.id}
              className="proj-mobile-card pt-10 hairline-t"
            >
              <div className="proj-mobile-text flex items-baseline justify-between gap-4 mb-5">
                <span className="font-display text-[40px] sm:text-[48px] font-semibold tracking-[-0.04em] leading-none text-[#4D78FF]/90 tabular-nums">
                  {project.index}
                </span>
                <span className="font-mono-tech text-[11px] tracking-[0.08em] text-[#72D8E7] text-right max-w-[26ch]">
                  {project.category}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onSelectProject(project)}
                className={`proj-mobile-mask relative block w-full overflow-hidden bg-[#05080C] hairline-all ${project.aspectClass}`}
                aria-label={`Explore ${project.title}`}
              >
                <div className="proj-mobile-img w-full h-full will-change-transform">
                  <ProjectVisual
                    projectId={project.id}
                    active={!isDesktop || isReducedMotion}
                    compact
                  />
                </div>
                <ProjectFrameOverlay projectId={project.id} />
              </button>

              <p className="proj-mobile-text mt-3 font-mono-tech text-[11px] leading-[1.5] text-[#A3B0BE]">
                {project.authenticityLabel}
              </p>

              <h3 className="proj-mobile-text mt-5 font-display text-[32px] sm:text-[38px] font-semibold tracking-[-0.03em] text-[#EEF2F5] leading-[1.06]">
                {project.title}
              </h3>

              <p className="proj-mobile-text mt-3 text-[15px] leading-[1.65] text-[#A3B0BE] max-w-[58ch]">
                {project.summary}
              </p>

              {project.contribution && (
                <p className="proj-mobile-text mt-3 text-[13px] leading-[1.6] text-[#EEF2F5]/86 max-w-[58ch]">
                  <span className="font-mono-tech text-[#72D8E7] mr-2">
                    ROLE:
                  </span>
                  {project.contribution}
                </p>
              )}

              <div className="proj-mobile-text mt-4 pt-3 hairline-t flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-tech text-[12px] text-[#EEF2F5]/88">
                {project.stack.map((tech, tIdx) => (
                  <span key={tech} className="inline-flex items-center gap-3">
                    <span>{tech}</span>
                    {tIdx < project.stack.length - 1 && (
                      <span aria-hidden="true" className="text-[#4D78FF]">
                        /
                      </span>
                    )}
                  </span>
                ))}
              </div>

              <button
                type="button"
                onClick={() => onSelectProject(project)}
                className="proj-mobile-text mt-6 inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 bg-[#152231] hover:bg-[#4D78FF] text-[#EEF2F5] font-mono-tech text-[12px] tracking-[0.06em] hairline-all transition-colors rounded-sm"
              >
                <span>EXPLORE PROJECT</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
