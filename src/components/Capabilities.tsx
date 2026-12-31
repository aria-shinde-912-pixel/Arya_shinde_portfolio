import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { Minus, Plus } from 'lucide-react';
import { CAPABILITIES } from '../data/portfolio';
import { ensureGsapPlugins, gsap, prefersReducedMotion } from '../lib/gsap';
import { CapabilitiesScene3D } from './visuals/CapabilitiesScene3D';

export function Capabilities() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeId, setActiveId] = useState<string>(CAPABILITIES[0].id);
  const activeIndex = Math.max(
    0,
    CAPABILITIES.findIndex((c) => c.id === activeId),
  );

  useGSAP(
    () => {
      ensureGsapPlugins();
      if (prefersReducedMotion()) return;

      gsap.from('.cap-reveal', {
        x: -18,
        opacity: 0,
        duration: 0.78,
        stagger: 0.065,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 76%',
          once: true,
        },
      });

    },
    { scope: sectionRef },
  );

  return (
    <section
      id="capabilities"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#152231] py-24 sm:py-32 lg:py-40 hairline-t hairline-b"
    >
      {/* Subtle architectural dark grid texture — zero photographs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(56% 52% at 84% 52%, rgba(77,120,255,0.12) 0%, rgba(10,16,23,0) 70%), linear-gradient(rgba(163,176,190,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(163,176,190,0.04) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 48px 48px, 48px 48px',
        }}
      />

      <div className="relative z-10 max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-14">
        {/* Distinct Full-Width Editorial Header */}
        <div className="cap-reveal flex flex-wrap items-center justify-between gap-4 pb-6 mb-10 hairline-b font-mono-tech text-[11px] sm:text-[12px] tracking-[0.1em] text-[#A3B0BE]">
          <span className="text-[#72D8E7]">02. TECHNICAL CAPABILITIES</span>
          <span>05 DISCIPLINES · STACK INDEX</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mb-14 lg:mb-20 items-end">
          <div className="lg:col-span-8">
            <h2 className="cap-reveal font-display font-semibold text-[#EEF2F5] tracking-[-0.04em] leading-[0.98] text-[clamp(2.2rem,5vw,4.25rem)] max-w-[16ch]">
              Languages, frameworks, AI &amp; foundational tools.
            </h2>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <p className="cap-reveal text-[15px] leading-[1.6] text-[#A3B0BE] max-w-[38ch] lg:ml-auto">
              Hover or select any category row to view applied technical context and focus notes.
            </p>
          </div>
        </div>

        {/* Interactive 3D Modular Architecture Stage paired with Editorial Index */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Interactive 3D Stack — stays visible while exploring rows */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 order-first lg:order-last">
            <div className="relative aspect-[4/3] lg:aspect-[4/4.2] w-full overflow-hidden bg-[#0A1017]/90 hairline-all">
              <CapabilitiesScene3D activeIndex={activeIndex} />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between font-mono-tech text-[10px] tracking-[0.12em] text-[#A3B0BE]/85"
              >
                <span>SYSTEM ARCHITECTURE</span>
                <span className="text-[#72D8E7]">
                  TIER {CAPABILITIES[activeIndex].index} / 05
                </span>
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-center justify-between font-mono-tech text-[10px] tracking-[0.08em] text-[#A3B0BE]/75"
              >
                <span>{CAPABILITIES[activeIndex].title}</span>
                <span>INTERACTIVE 3D</span>
              </div>
            </div>
          </div>

          {/* Full-Width Technical Editorial Index — Zero ratings, meters, or cards */}
          <div className="lg:col-span-7 hairline-t">
          {CAPABILITIES.map((group) => {
            const isOpen = activeId === group.id;
            return (
              <div
                key={group.id}
                onMouseEnter={() => setActiveId(group.id)}
                className={`cap-reveal group relative hairline-b transition-colors duration-200 ${
                  isOpen ? 'bg-[#0A1017]/38' : 'bg-transparent hover:bg-[#0A1017]/22'
                }`}
              >
                {/* Restrained top cobalt active accent hairline */}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-[-1px] h-[1px] bg-[#4D78FF] w-full origin-left transition-transform duration-300 ${
                    isOpen ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />

                <button
                  type="button"
                  onClick={() => setActiveId(group.id)}
                  aria-expanded={isOpen}
                  className="w-full text-left py-7 sm:py-9 px-1 sm:px-4 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start lg:items-baseline"
                >
                  {/* Column 1: Index + Large Category Label */}
                  <div className="lg:col-span-5 flex items-baseline gap-5 sm:gap-7">
                    <span
                      className={`font-mono-tech text-[12px] shrink-0 transition-colors duration-200 ${
                        isOpen ? 'text-[#72D8E7]' : 'text-[#A3B0BE]/65'
                      }`}
                    >
                      {group.index}
                    </span>
                    <h3
                      className={`font-display text-[22px] sm:text-[30px] lg:text-[32px] font-semibold tracking-[-0.03em] leading-[1.08] transition-colors duration-200 ${
                        isOpen
                          ? 'text-[#EEF2F5]'
                          : 'text-[#EEF2F5]/82 group-hover:text-[#EEF2F5]'
                      }`}
                    >
                      {group.title}
                    </h3>
                  </div>

                  {/* Column 2: Precisely Aligned Live HTML Skill Names */}
                  <div className="lg:col-span-6 pl-9 lg:pl-0">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2 font-mono-tech text-[13px] sm:text-[14px] leading-[1.6]">
                      {group.tools.map((skill, idx) => (
                        <span
                          key={skill}
                          className="inline-flex items-baseline gap-3"
                        >
                          <span
                            className={`transition-colors duration-200 ${
                              isOpen ? 'text-[#EEF2F5]' : 'text-[#A3B0BE]'
                            }`}
                          >
                            {skill}
                          </span>
                          {idx < group.tools.length - 1 && (
                            <span
                              aria-hidden="true"
                              className="text-[#4D78FF]/70 select-none"
                            >
                              /
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Column 3: Minimal Expand Affordance */}
                  <div className="hidden lg:flex lg:col-span-1 justify-end items-center text-[#A3B0BE]">
                    {isOpen ? (
                      <Minus className="w-4 h-4 text-[#72D8E7]" strokeWidth={1.6} />
                    ) : (
                      <Plus className="w-4 h-4 group-hover:text-[#EEF2F5]" strokeWidth={1.6} />
                    )}
                  </div>
                </button>

                {/* Smoothly Revealed Technical Context Panel */}
                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="pl-10 pr-4 sm:pl-16 sm:pr-8 pb-8 pt-1 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
                      <div className="lg:col-span-5">
                        <p className="text-[14px] sm:text-[15px] leading-[1.68] text-[#A3B0BE] max-w-[46ch]">
                          {group.summary}
                        </p>
                      </div>
                      <div className="lg:col-span-6">
                        <ul className="flex flex-col gap-2 text-[13px] sm:text-[14px] text-[#EEF2F5]/88 leading-[1.55]">
                          {group.focusAreas.map((area) => (
                            <li key={area} className="flex items-baseline gap-3">
                              <span
                                aria-hidden="true"
                                className="font-mono-tech text-[#72D8E7] text-[11px]"
                              >
                                —
                              </span>
                              <span>{area}</span>
                            </li>
                          ))}
                        </ul>
                        <p className="mt-4 font-mono-tech text-[11px] sm:text-[12px] text-[#A3B0BE]/85 leading-[1.6]">
                          {group.note}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          </div>
        </div>
      </div>
    </section>
  );
}
