import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { ensureGsapPlugins, gsap, prefersReducedMotion } from '../../lib/gsap';

/**
 * Restrained architectural horizon & dimensional perspective geometry
 * for the Closing / Contact section. Zero photographs.
 */
export function ClosingGeometry() {
  const wrapRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      ensureGsapPlugins();
      if (prefersReducedMotion()) return;

      gsap.to('.closing-arc-spin', {
        rotation: 360,
        transformOrigin: '1080px 380px',
        duration: 95,
        repeat: -1,
        ease: 'none',
      });
      gsap.to('.closing-arc-rev', {
        rotation: -360,
        transformOrigin: '1080px 380px',
        duration: 120,
        repeat: -1,
        ease: 'none',
      });
      gsap.fromTo(
        '.closing-grid-shift',
        { y: 24 },
        {
          y: -20,
          ease: 'none',
          scrollTrigger: {
            trigger: wrapRef.current,
            start: 'top bottom',
            end: 'bottom bottom',
            scrub: true,
          },
        },
      );
    },
    { scope: wrapRef },
  );

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Subtle cobalt depth atmosphere */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(58% 60% at 80% 48%, rgba(77,120,255,0.16) 0%, rgba(114,216,231,0.05) 38%, rgba(10,16,23,0) 72%)',
        }}
      />

      <svg
        viewBox="0 0 1440 820"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block opacity-85"
      >
        <defs>
          <linearGradient id="closingArcGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4D78FF" stopOpacity="0.52" />
            <stop offset="60%" stopColor="#72D8E7" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#72D8E7" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Perspective architectural floor horizon lines */}
        <g className="closing-grid-shift" stroke="#A3B0BE" strokeOpacity="0.1" strokeWidth="1">
          <line x1="0" y1="610" x2="1440" y2="610" stroke="#4D78FF" strokeOpacity="0.22" />
          <line x1="0" y1="660" x2="1440" y2="660" />
          <line x1="0" y1="730" x2="1440" y2="730" />
          {Array.from({ length: 13 }, (_, i) => {
            const topX = 720 + (i - 6) * 58;
            const botX = 720 + (i - 6) * 195;
            return <line key={i} x1={topX} y1="610" x2={botX} y2="820" />;
          })}
        </g>

        {/* Monumental concentric precision rings anchored off-center right */}
        <g className="closing-arc-spin">
          <circle
            cx="1080"
            cy="380"
            r="260"
            fill="none"
            stroke="url(#closingArcGrad)"
            strokeWidth="1.2"
            strokeDasharray="160 72 48 64"
          />
        </g>
        <g className="closing-arc-rev">
          <circle
            cx="1080"
            cy="380"
            r="360"
            fill="none"
            stroke="#A3B0BE"
            strokeOpacity="0.12"
            strokeWidth="1"
            strokeDasharray="14 20"
          />
          <circle
            cx="1080"
            cy="380"
            r="465"
            fill="none"
            stroke="#4D78FF"
            strokeOpacity="0.12"
            strokeWidth="1"
            strokeDasharray="240 160"
          />
        </g>

        {/* Quiet radial crosshair intersecting right focal point */}
        <g stroke="#72D8E7" strokeOpacity="0.14" strokeWidth="1">
          <line x1="1080" y1="60" x2="1080" y2="700" strokeDasharray="3 12" />
          <line x1="680" y1="380" x2="1440" y2="380" strokeDasharray="3 12" />
        </g>
      </svg>
    </div>
  );
}
