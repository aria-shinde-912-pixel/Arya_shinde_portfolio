import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { ensureGsapPlugins, gsap, prefersReducedMotion } from '../../lib/gsap';

/**
 * Bespoke animated engineering diagram for the About section.
 * Precision orthographic rings, isometric lattice planes, degree ticks,
 * and interconnected vector pathways that evolve subtly on scroll.
 * Zero photographs.
 */
export function AboutEngineeringGraphic() {
  const wrapRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      ensureGsapPlugins();
      if (prefersReducedMotion()) return;

      // Subtle continuous breathing rotations
      gsap.to('.about-ring-slow', {
        rotation: 360,
        transformOrigin: '320px 240px',
        duration: 72,
        repeat: -1,
        ease: 'none',
      });
      gsap.to('.about-ring-rev', {
        rotation: -360,
        transformOrigin: '320px 240px',
        duration: 54,
        repeat: -1,
        ease: 'none',
      });

      // Signal trace dash motion
      gsap.to('.about-trace-flow', {
        strokeDashoffset: -180,
        duration: 9,
        repeat: -1,
        ease: 'none',
      });

      // Scroll-driven geometric expansion & isometric tilt evolution
      gsap.fromTo(
        '.about-geo-layer-1',
        { y: 18, scale: 0.96, transformOrigin: '320px 240px' },
        {
          y: -14,
          scale: 1.03,
          ease: 'none',
          scrollTrigger: {
            trigger: wrapRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      );
      gsap.fromTo(
        '.about-geo-layer-2',
        { y: -12, rotation: -6, transformOrigin: '320px 240px' },
        {
          y: 12,
          rotation: 8,
          ease: 'none',
          scrollTrigger: {
            trigger: wrapRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      );
      gsap.fromTo(
        '.about-core-hex',
        { scale: 0.88, opacity: 0.65, transformOrigin: '320px 240px' },
        {
          scale: 1.06,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: wrapRef.current,
            start: 'top 85%',
            end: 'bottom 25%',
            scrub: true,
          },
        },
      );
    },
    { scope: wrapRef },
  );

  // Build degree calibration ticks around primary stator circle
  const ticks = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2;
    const isMajor = i % 4 === 0;
    const r1 = isMajor ? 156 : 162;
    const r2 = 172;
    return {
      x1: 320 + Math.cos(a) * r1,
      y1: 240 + Math.sin(a) * r1,
      x2: 320 + Math.cos(a) * r2,
      y2: 240 + Math.sin(a) * r2,
      isMajor,
    };
  });

  // Isometric nodal vertices connecting systems
  const nodes = [
    { x: 112, y: 128, label: 'SYS' },
    { x: 528, y: 118, label: 'DATA' },
    { x: 118, y: 356, label: 'LOGIC' },
    { x: 520, y: 352, label: 'MODEL' },
    { x: 320, y: 60, label: 'INPUT' },
    { x: 320, y: 420, label: 'OUTPUT' },
  ];

  return (
    <div
      ref={wrapRef}
      className="relative aspect-[4/3] w-full overflow-hidden bg-[#0A1017] hairline-all"
    >
      {/* Subtle architectural grid & radial depth behind vector geometry */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(62% 62% at 50% 50%, rgba(77,120,255,0.14) 0%, rgba(14,22,32,0.5) 54%, rgba(10,16,23,1) 100%), linear-gradient(rgba(163,176,190,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(163,176,190,0.06) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 40px 40px, 40px 40px',
        }}
      />

      <svg
        viewBox="0 0 640 480"
        className="relative z-10 w-full h-full block"
        role="img"
        aria-label="Animated precision engineering diagram showing interconnected orthographic rings, isometric geometry, and signal pathways"
      >
        <defs>
          <linearGradient id="aboutCobaltGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4D78FF" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#72D8E7" stopOpacity="0.65" />
          </linearGradient>
          <linearGradient id="aboutPlateGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1D2B3A" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#0E1620" stopOpacity="0.18" />
          </linearGradient>
        </defs>

        {/* Crosshair orthographic reference axes */}
        <g stroke="#A3B0BE" strokeOpacity="0.15" strokeWidth="1">
          <line x1="24" y1="240" x2="616" y2="240" strokeDasharray="3 6" />
          <line x1="320" y1="18" x2="320" y2="462" strokeDasharray="3 6" />
          <line x1="90" y1="68" x2="550" y2="412" strokeDasharray="2 10" />
          <line x1="550" y1="68" x2="90" y2="412" strokeDasharray="2 10" />
        </g>

        {/* Outer calibrated ring & degree ticks */}
        <g className="about-geo-layer-1">
          <circle
            cx="320"
            cy="240"
            r="174"
            fill="none"
            stroke="#A3B0BE"
            strokeOpacity="0.18"
            strokeWidth="1"
          />
          <g className="about-ring-slow">
            {ticks.map((t, idx) => (
              <line
                key={idx}
                x1={t.x1}
                y1={t.y1}
                x2={t.x2}
                y2={t.y2}
                stroke={t.isMajor ? '#72D8E7' : '#A3B0BE'}
                strokeOpacity={t.isMajor ? '0.68' : '0.26'}
                strokeWidth={t.isMajor ? '1.3' : '0.9'}
              />
            ))}
          </g>
          <g className="about-ring-rev">
            <circle
              cx="320"
              cy="240"
              r="142"
              fill="none"
              stroke="url(#aboutCobaltGrad)"
              strokeWidth="1.5"
              strokeDasharray="68 28 24 38"
              strokeOpacity="0.72"
            />
          </g>
        </g>

        {/* Interconnected signal pathways linking outer nodes to core */}
        <g fill="none" strokeWidth="1.2">
          {[
            'M112,128 L206,128 L254,176',
            'M528,118 L434,118 L386,176',
            'M118,356 L210,356 L254,304',
            'M520,352 L430,352 L386,304',
            'M320,60 L320,146',
            'M320,420 L320,334',
          ].map((d, i) => (
            <g key={i}>
              <path d={d} stroke="#A3B0BE" strokeOpacity="0.22" />
              <path
                d={d}
                className="about-trace-flow"
                stroke={i % 2 === 0 ? '#4D78FF' : '#72D8E7'}
                strokeOpacity="0.88"
                strokeDasharray="18 72"
                strokeLinecap="round"
              />
            </g>
          ))}
        </g>

        {/* Stacked isometric structural diamond plates */}
        <g className="about-geo-layer-2">
          <polygon
            points="320,152 414,240 320,328 226,240"
            fill="url(#aboutPlateGrad)"
            stroke="#4D78FF"
            strokeOpacity="0.4"
            strokeWidth="1.1"
          />
          <polygon
            points="320,168 398,240 320,312 242,240"
            fill="none"
            stroke="#72D8E7"
            strokeOpacity="0.32"
            strokeWidth="0.9"
          />
        </g>

        {/* Central precision hexagonal engineering assembly */}
        <g className="about-core-hex">
          <polygon
            points="320,180 372,210 372,270 320,300 268,270 268,210"
            fill="#0E1620"
            stroke="url(#aboutCobaltGrad)"
            strokeWidth="1.6"
          />
          <polygon
            points="320,202 353,221 353,259 320,278 287,259 287,221"
            fill="#152231"
            stroke="#A3B0BE"
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          {/* Inner radial truss lines */}
          <g stroke="#72D8E7" strokeOpacity="0.4" strokeWidth="0.9">
            <line x1="320" y1="180" x2="320" y2="300" />
            <line x1="268" y1="210" x2="372" y2="270" />
            <line x1="372" y1="210" x2="268" y2="270" />
          </g>
          <circle cx="320" cy="240" r="10" fill="#0A1017" stroke="#72D8E7" strokeWidth="1.6" />
          <circle cx="320" cy="240" r="3.5" fill="#4D78FF" />
        </g>

        {/* Structural corner anchor nodes & clean technical labels */}
        {nodes.map((n) => (
          <g key={n.label}>
            <circle cx={n.x} cy={n.y} r="4.5" fill="#0A1017" stroke="#72D8E7" strokeWidth="1.2" />
            <circle cx={n.x} cy={n.y} r="1.8" fill="#4D78FF" />
            <text
              x={n.x}
              y={n.y < 240 ? n.y - 12 : n.y + 19}
              textAnchor="middle"
              fill="#A3B0BE"
              fontSize="10"
              letterSpacing="0.14em"
              fontFamily="'IBM Plex Mono', monospace"
            >
              {n.label}
            </text>
          </g>
        ))}

        {/* Corner framing ticks */}
        <g stroke="#A3B0BE" strokeOpacity="0.32" strokeWidth="1" fill="none">
          <path d="M18,38 L18,18 L38,18" />
          <path d="M602,18 L622,18 L622,38" />
          <path d="M18,442 L18,462 L38,462" />
          <path d="M602,462 L622,462 L622,442" />
        </g>
      </svg>
    </div>
  );
}
