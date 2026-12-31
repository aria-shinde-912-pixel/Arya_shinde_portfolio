import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { EDUCATION_RECORD, TECHNICAL_ACTIVITIES } from '../data/portfolio';
import { ensureGsapPlugins, gsap, prefersReducedMotion } from '../lib/gsap';

export function Background() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      ensureGsapPlugins();
      if (prefersReducedMotion()) return;

      gsap.from('.edu-reveal', {
        y: 24,
        opacity: 0,
        duration: 0.85,
        stagger: 0.09,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.edu-block',
          start: 'top 78%',
          once: true,
        },
      });

      gsap.fromTo(
        '.edu-year-span',
        { yPercent: 10 },
        {
          yPercent: -8,
          ease: 'none',
          scrollTrigger: {
            trigger: '.edu-block',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      );

      gsap.from('.act-reveal', {
        y: 24,
        opacity: 0,
        duration: 0.78,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.act-block',
          start: 'top 80%',
          once: true,
        },
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      id="background"
      ref={sectionRef}
      className="relative bg-[#0E1620] py-24 sm:py-32 lg:py-40"
    >
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-14">
        {/* EDUCATION — Editorial Academic Record */}
        <div className="edu-block">
          <div className="edu-reveal flex flex-wrap items-center justify-between gap-4 pb-6 mb-12 lg:mb-16 hairline-b font-mono-tech text-[11px] sm:text-[12px] tracking-[0.1em] text-[#A3B0BE]">
            <span className="text-[#72D8E7]">05. EDUCATION</span>
            <span>ACADEMIC RECORD</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start pb-20 lg:pb-28 hairline-b">
            {/* Oversized Timeline Span */}
            <div className="edu-reveal lg:col-span-4">
              <p className="edu-year-span font-display font-semibold text-[clamp(2.8rem,5.4vw,4.5rem)] leading-[0.94] tracking-[-0.04em] text-[#EEF2F5] tabular-nums will-change-transform">
                {EDUCATION_RECORD.period}
              </p>
              <p className="mt-3 font-mono-tech text-[12px] tracking-[0.08em] text-[#72D8E7]">
                {EDUCATION_RECORD.location.toUpperCase()}
              </p>
            </div>

            {/* Degree & Institution */}
            <div className="edu-reveal lg:col-span-8">
              <h2 className="font-display font-semibold text-[#EEF2F5] tracking-[-0.03em] leading-[1.08] text-[clamp(1.75rem,3.6vw,3rem)] max-w-[26ch]">
                {EDUCATION_RECORD.degree}
              </h2>

              <p className="mt-5 font-display text-[20px] sm:text-[24px] font-medium text-[#A3B0BE] tracking-[-0.015em]">
                {EDUCATION_RECORD.institution}
              </p>

              <p className="mt-6 text-[15px] sm:text-[16px] leading-[1.7] text-[#A3B0BE] max-w-[58ch]">
                {EDUCATION_RECORD.summary}
              </p>
            </div>
          </div>
        </div>

        {/* TECHNICAL ACTIVITIES — Visually Distinct Two-Column Editorial Index */}
        <div className="act-block pt-20 lg:pt-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="act-reveal lg:col-span-4">
              <p className="font-mono-tech text-[11px] sm:text-[12px] tracking-[0.1em] text-[#72D8E7] mb-4">
                TECHNICAL ACTIVITIES
              </p>
              <h3 className="font-display font-semibold text-[#EEF2F5] tracking-[-0.03em] leading-[1.08] text-[clamp(1.85rem,3.2vw,2.65rem)]">
                Learning beyond the classroom.
              </h3>
              <p className="mt-4 text-[14px] sm:text-[15px] leading-[1.68] text-[#A3B0BE] max-w-[34ch]">
                Participating in student communities, collaborative builds, and applied problem-solving environments.
              </p>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-0">
              {TECHNICAL_ACTIVITIES.map((activity) => (
                <article
                  key={activity.index}
                  className="act-reveal py-7 sm:py-8 hairline-t flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-4 font-mono-tech text-[11px] tracking-[0.08em] mb-3">
                      <span className="text-[#4D78FF]">{activity.index}</span>
                      <span className="text-[#A3B0BE]/80">
                        {activity.area.toUpperCase()}
                      </span>
                    </div>

                    <h4 className="font-display text-[20px] sm:text-[22px] font-medium tracking-[-0.02em] text-[#EEF2F5] leading-[1.2]">
                      {activity.title}
                    </h4>

                    <p className="mt-3 text-[14px] leading-[1.65] text-[#A3B0BE]">
                      {activity.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
