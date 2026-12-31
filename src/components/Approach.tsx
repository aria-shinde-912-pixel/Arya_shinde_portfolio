import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { APPROACH_STAGES } from '../data/portfolio';
import { ensureGsapPlugins, gsap, prefersReducedMotion, ScrollTrigger } from '../lib/gsap';
import { ApproachSystemGraphic } from './visuals/ApproachSystemGraphic';

export function Approach() {
  const sectionRef = useRef<HTMLElement>(null);
  const railLineRef = useRef<HTMLDivElement>(null);
  const [activeStage, setActiveStage] = useState(0);

  useGSAP(
    () => {
      ensureGsapPlugins();
      if (prefersReducedMotion()) return;

      gsap.from('.approach-head', {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 76%',
          once: true,
        },
      });

      // Sync active stage graphic smoothly as user scrolls through the 4 rows
      ScrollTrigger.create({
        trigger: '.approach-stages-wrap',
        start: 'top 68%',
        end: 'bottom 60%',
        onUpdate: (self) => {
          const next = Math.min(3, Math.floor(self.progress * 4));
          setActiveStage(next);
        },
      });

      // Scroll-linked vertical spine progression
      if (railLineRef.current) {
        gsap.fromTo(
          railLineRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: '.approach-stages-wrap',
              start: 'top 72%',
              end: 'bottom 68%',
              scrub: true,
            },
          },
        );
      }

      const rows = gsap.utils.toArray<HTMLElement>('.approach-stage-row');
      rows.forEach((row) => {
        gsap.from(row.querySelectorAll('.approach-stage-anim'), {
          y: 30,
          opacity: 0,
          duration: 0.8,
          stagger: 0.09,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: row,
            start: 'top 80%',
            once: true,
          },
        });
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      id="approach"
      ref={sectionRef}
      className="relative bg-[#152231] py-24 sm:py-32 lg:py-40 hairline-t hairline-b"
    >
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-14">
        {/* Top Metadata Band */}
        <div className="approach-head flex flex-wrap items-center justify-between gap-4 pb-6 mb-12 hairline-b font-mono-tech text-[11px] sm:text-[12px] tracking-[0.1em] text-[#A3B0BE]">
          <span className="text-[#72D8E7]">04. MY ENGINEERING APPROACH</span>
          <span>04 STAGES · ITERATIVE PROCESS</span>
        </div>

        {/* Expressive Editorial Section Title + Engineering Drafting Visual */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 mb-16 lg:mb-24 items-end">
          <div className="lg:col-span-6">
            <h2 className="approach-head font-display font-semibold text-[#EEF2F5] tracking-[-0.04em] leading-[0.94] text-[clamp(2.4rem,5.6vw,4.6rem)]">
              <span className="block">HOW I MOVE</span>
              <span className="block text-[#A3B0BE]">FROM IDEA TO CODE.</span>
            </h2>
            <p className="approach-head mt-6 font-mono-tech text-[12px] leading-[1.6] tracking-[0.06em] text-[#A3B0BE]">
              UNDERSTAND / EXPLORE / BUILD / REFINE
            </p>
          </div>

          <div className="lg:col-span-6">
            <ApproachSystemGraphic
              activeStage={activeStage}
              onSelectStage={setActiveStage}
            />
            <p className="approach-head mt-2.5 font-mono-tech text-[11px] tracking-[0.06em] text-[#A3B0BE]/80">
              INTERACTIVE FOUR-STAGE SYSTEM · SELECT OR SCROLL TO ADVANCE
            </p>
          </div>
        </div>

        {/* Asymmetrical Editorial Sequence with Scroll-Linked Vertical Spine (No 4-card grid) */}
        <div className="approach-stages-wrap relative">
          {/* Background vertical rail & cobalt scroll-linked progress line */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute left-6 lg:left-8 top-0 bottom-0 w-[1px] bg-[#A3B0BE]/18"
          >
            <div
              ref={railLineRef}
              className="w-full h-full bg-[#4D78FF] origin-top will-change-transform"
            />
          </div>

          <div className="flex flex-col">
            {APPROACH_STAGES.map((stage, idx) => (
              <article
                key={stage.index}
                className={`approach-stage-row relative md:pl-20 lg:pl-28 py-10 sm:py-14 lg:py-16 hairline-t ${
                  idx === APPROACH_STAGES.length - 1 ? 'hairline-b' : ''
                }`}
              >
                {/* Alternating editorial horizontal rhythm */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-baseline">
                  {/* Large Stage Number */}
                  <div className="approach-stage-anim lg:col-span-3 flex items-baseline gap-4">
                    <span className="font-display font-semibold text-[clamp(3.2rem,5.5vw,5rem)] leading-[0.88] tracking-[-0.05em] text-[#4D78FF]/90 tabular-nums">
                      {stage.index}
                    </span>
                    <span className="font-mono-tech text-[11px] tracking-[0.08em] text-[#72D8E7] lg:hidden">
                      {stage.principle.toUpperCase()}
                    </span>
                  </div>

                  {/* Bold Stage Title + Technical Annotation */}
                  <div className="approach-stage-anim lg:col-span-4">
                    <h3 className="font-display font-semibold text-[clamp(1.9rem,3.6vw,3rem)] tracking-[-0.035em] leading-[1.0] text-[#EEF2F5]">
                      {stage.title}
                    </h3>
                    <p className="mt-3 font-mono-tech text-[11px] tracking-[0.08em] text-[#A3B0BE]/80">
                      {stage.subtitle.toUpperCase()}
                    </p>
                  </div>

                  {/* Narrative Description + Quiet Principle */}
                  <div className="approach-stage-anim lg:col-span-5 flex flex-col gap-4">
                    <p className="text-[16px] sm:text-[18px] leading-[1.68] text-[#EEF2F5]/88 max-w-[44ch]">
                      {stage.description}
                    </p>
                    <p className="hidden lg:block font-mono-tech text-[11px] tracking-[0.08em] text-[#72D8E7]">
                      {stage.principle.toUpperCase()}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
