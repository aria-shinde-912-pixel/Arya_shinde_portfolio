import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { PROFILE } from '../data/portfolio';
import { ensureGsapPlugins, gsap, prefersReducedMotion } from '../lib/gsap';
import { AboutEngineeringGraphic } from './visuals/AboutEngineeringGraphic';

export function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const envMaskRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      ensureGsapPlugins();
      if (prefersReducedMotion()) return;

      gsap.fromTo(
        '.about-heading-blur',
        { y: 28, opacity: 0, filter: 'blur(7px)' },
        {
          y: 0,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 1.0,
          ease: 'power3.out',
          clearProps: 'filter',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 78%',
            once: true,
          },
        },
      );

      gsap.from('.about-reveal', {
        y: 22,
        opacity: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 72%',
          once: true,
        },
      });

      gsap.fromTo(
        envMaskRef.current,
        { clipPath: 'inset(10% 0% 10% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 1.05,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: envMaskRef.current,
            start: 'top 82%',
            once: true,
          },
        },
      );
    },
    { scope: sectionRef },
  );

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative bg-[#0E1620] py-24 sm:py-32 lg:py-40"
    >
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-14">
        {/* Top Metadata Row */}
        <div className="about-reveal flex flex-wrap items-center justify-between gap-4 pb-6 mb-12 lg:mb-16 hairline-b font-mono-tech text-[11px] sm:text-[12px] tracking-[0.1em] text-[#A3B0BE]">
          <span className="text-[#72D8E7]">01. ABOUT</span>
          <span>
            {PROFILE.degree.toUpperCase()} · {PROFILE.location.toUpperCase()}
          </span>
        </div>

        {/* Large Asymmetrical Editorial Heading */}
        <h2 className="about-heading-blur font-display font-semibold text-[#EEF2F5] tracking-[-0.04em] leading-[0.96] text-[clamp(2.4rem,6.4vw,5.4rem)] max-w-[14ch]">
          {PROFILE.aboutLead}
        </h2>

        {/* Asymmetrical Narrative & Layered Visual Spread */}
        <div className="mt-14 lg:mt-20 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Left Narrative Column */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div className="flex flex-col gap-6">
              {PROFILE.aboutBody.map((para, idx) => (
                <p
                  key={idx}
                  className={`about-reveal leading-[1.72] max-w-[50ch] ${
                    idx === 0
                      ? 'text-[17px] sm:text-[19px] text-[#EEF2F5]/94 font-normal'
                      : 'text-[15px] sm:text-[16px] text-[#A3B0BE]'
                  }`}
                >
                  {para}
                </p>
              ))}
            </div>

            {/* Technical Metadata Ledger */}
            <dl className="about-reveal mt-12 pt-6 hairline-t grid grid-cols-1 sm:grid-cols-2 gap-6 font-mono-tech text-[12px]">
              <div>
                <dt className="text-[#A3B0BE]/75 tracking-[0.08em] mb-1.5">
                  EDUCATION
                </dt>
                <dd className="text-[#EEF2F5] leading-[1.5]">
                  Electronics &amp; Telecommunication Engineering
                </dd>
              </div>
              <div>
                <dt className="text-[#A3B0BE]/75 tracking-[0.08em] mb-1.5">
                  FOCUS
                </dt>
                <dd className="text-[#EEF2F5] leading-[1.5]">
                  Software Development · Applied AI · Computer Vision
                </dd>
              </div>
              <div>
                <dt className="text-[#A3B0BE]/75 tracking-[0.08em] mb-1.5">
                  BASE
                </dt>
                <dd className="text-[#72D8E7]">Pune, India</dd>
              </div>
              <div>
                <dt className="text-[#A3B0BE]/75 tracking-[0.08em] mb-1.5">
                  APPROACH
                </dt>
                <dd className="text-[#EEF2F5] leading-[1.5]">
                  Experimentation &amp; independent learning
                </dd>
              </div>
            </dl>
          </div>

          {/* Right Bespoke Animated Engineering Graphic (zero photographs) */}
          <div className="lg:col-span-7 relative">
            <div ref={envMaskRef} className="will-change-transform">
              <AboutEngineeringGraphic />
            </div>

            <div className="about-reveal mt-4 flex flex-wrap items-center justify-between gap-3 font-mono-tech text-[11px] tracking-[0.06em] text-[#A3B0BE]/85">
              <span>CURIOSITY · SYSTEMS · IMPLEMENTATION</span>
              <span>SCROLL-REACTIVE GEOMETRIC DIAGRAM</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
