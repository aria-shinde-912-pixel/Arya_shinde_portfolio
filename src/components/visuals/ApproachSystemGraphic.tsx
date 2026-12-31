import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { ensureGsapPlugins, gsap, prefersReducedMotion } from '../../lib/gsap';

interface ApproachSystemGraphicProps {
  activeStage: number;
  onSelectStage: (idx: number) => void;
}

const STAGE_LABELS = ['UNDERSTAND', 'EXPLORE', 'BUILD', 'REFINE'];

/**
 * Custom animated four-stage engineering system diagram.
 * Interconnected chambers morph geometrically across Understand → Explore →
 * Build → Refine and synchronize with scroll progress or direct click.
 */
export function ApproachSystemGraphic({
  activeStage,
  onSelectStage,
}: ApproachSystemGraphicProps) {
  const wrapRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      ensureGsapPlugins();
      if (prefersReducedMotion()) return;

      gsap.to('.approach-signal-dash', {
        strokeDashoffset: -120,
        duration: 5.5,
        repeat: -1,
        ease: 'none',
      });

      gsap.to('.approach-refine-ring', {
        rotation: 360,
        transformOrigin: '600px 132px',
        duration: 28,
        repeat: -1,
        ease: 'none',
      });
    },
    { scope: wrapRef },
  );

  // Horizontal centers for the four interconnected chambers
  const cx = [120, 280, 440, 600];

  return (
    <div
      ref={wrapRef}
      className="relative aspect-[16/7] min-h-[210px] w-full overflow-hidden bg-[#0A1017] hairline-all"
    >
      {/* Subtle precision dot grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            'radial-gradient(rgba(163,176,190,0.14) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      <svg
        viewBox="0 0 720 264"
        className="relative z-10 w-full h-full block"
        role="img"
        aria-label="Interactive four-stage engineering workflow graphic progressing through Understand, Explore, Build, and Refine"
      >
        <defs>
          <linearGradient id="approachSpineGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#4D78FF" />
            <stop offset="100%" stopColor="#72D8E7" />
          </linearGradient>
        </defs>

        {/* Horizontal connecting circuit rail */}
        <line
          x1="56"
          y1="132"
          x2="664"
          y2="132"
          stroke="#A3B0BE"
          strokeOpacity="0.18"
          strokeWidth="1"
        />
        <line
          x1="120"
          y1="132"
          x2={cx[Math.max(0, Math.min(3, activeStage))]}
          y2="132"
          stroke="url(#approachSpineGrad)"
          strokeWidth="2.2"
          style={{ transition: 'x2 0.5s cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
        <line
          x1="120"
          y1="132"
          x2="600"
          y2="132"
          className="approach-signal-dash"
          stroke="#72D8E7"
          strokeOpacity="0.55"
          strokeWidth="1.2"
          strokeDasharray="10 30"
        />

        {/* Stage 01: UNDERSTAND — wireframe constraint frame + origin target */}
        <g
          role="button"
          tabIndex={0}
          onClick={() => onSelectStage(0)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') onSelectStage(0);
          }}
          className="cursor-pointer focus:outline-none"
          opacity={activeStage >= 0 ? 1 : 0.45}
        >
          <rect
            x="76"
            y="88"
            width="88"
            height="88"
            fill={activeStage === 0 ? '#152231' : '#0E1620'}
            stroke={activeStage === 0 ? '#72D8E7' : '#A3B0BE'}
            strokeOpacity={activeStage === 0 ? 0.95 : 0.32}
            strokeWidth={activeStage === 0 ? 1.5 : 1}
          />
          <rect
            x="92"
            y="104"
            width="56"
            height="56"
            fill="none"
            stroke="#4D78FF"
            strokeOpacity={activeStage === 0 ? 0.9 : 0.4}
            strokeDasharray="4 4"
          />
          <line x1="120" y1="88" x2="120" y2="176" stroke="#A3B0BE" strokeOpacity="0.25" />
          <line x1="76" y1="132" x2="164" y2="132" stroke="#A3B0BE" strokeOpacity="0.25" />
          <circle cx="120" cy="132" r="5" fill={activeStage === 0 ? '#72D8E7' : '#4D78FF'} />
          <text
            x="120"
            y="64"
            textAnchor="middle"
            fill={activeStage === 0 ? '#72D8E7' : '#A3B0BE'}
            fontSize="11"
            fontFamily="'IBM Plex Mono', monospace"
            letterSpacing="0.12em"
          >
            01
          </text>
          <text
            x="120"
            y="206"
            textAnchor="middle"
            fill={activeStage === 0 ? '#EEF2F5' : '#A3B0BE'}
            fontSize="10"
            fontFamily="'IBM Plex Mono', monospace"
            letterSpacing="0.12em"
          >
            {STAGE_LABELS[0]}
          </text>
        </g>

        {/* Stage 02: EXPLORE — branching decision & architecture tree */}
        <g
          role="button"
          tabIndex={0}
          onClick={() => onSelectStage(1)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') onSelectStage(1);
          }}
          className="cursor-pointer focus:outline-none"
          opacity={activeStage >= 1 ? 1 : 0.5}
        >
          <rect
            x="236"
            y="88"
            width="88"
            height="88"
            fill={activeStage === 1 ? '#152231' : '#0E1620'}
            stroke={activeStage === 1 ? '#72D8E7' : '#A3B0BE'}
            strokeOpacity={activeStage === 1 ? 0.95 : 0.32}
            strokeWidth={activeStage === 1 ? 1.5 : 1}
          />
          <g
            stroke={activeStage === 1 ? '#72D8E7' : '#4D78FF'}
            strokeWidth="1.3"
            fill="none"
            strokeOpacity={activeStage === 1 ? 0.95 : 0.55}
          >
            <path d="M250,132 L272,132 L288,108 L308,108" />
            <path d="M250,132 L308,132" />
            <path d="M250,132 L272,132 L288,156 L308,156" />
          </g>
          <circle cx="250" cy="132" r="3.5" fill="#EEF2F5" />
          <circle cx="308" cy="108" r="3.5" fill={activeStage === 1 ? '#72D8E7' : '#4D78FF'} />
          <circle cx="308" cy="132" r="4" fill="#4D78FF" />
          <circle cx="308" cy="156" r="3.5" fill={activeStage === 1 ? '#72D8E7' : '#4D78FF'} />
          <text
            x="280"
            y="64"
            textAnchor="middle"
            fill={activeStage === 1 ? '#72D8E7' : '#A3B0BE'}
            fontSize="11"
            fontFamily="'IBM Plex Mono', monospace"
            letterSpacing="0.12em"
          >
            02
          </text>
          <text
            x="280"
            y="206"
            textAnchor="middle"
            fill={activeStage === 1 ? '#EEF2F5' : '#A3B0BE'}
            fontSize="10"
            fontFamily="'IBM Plex Mono', monospace"
            letterSpacing="0.12em"
          >
            {STAGE_LABELS[1]}
          </text>
        </g>

        {/* Stage 03: BUILD — interlocked isometric structural module */}
        <g
          role="button"
          tabIndex={0}
          onClick={() => onSelectStage(2)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') onSelectStage(2);
          }}
          className="cursor-pointer focus:outline-none"
          opacity={activeStage >= 2 ? 1 : 0.5}
        >
          <rect
            x="396"
            y="88"
            width="88"
            height="88"
            fill={activeStage === 2 ? '#152231' : '#0E1620'}
            stroke={activeStage === 2 ? '#72D8E7' : '#A3B0BE'}
            strokeOpacity={activeStage === 2 ? 0.95 : 0.32}
            strokeWidth={activeStage === 2 ? 1.5 : 1}
          />
          <polygon
            points="440,100 470,117 440,134 410,117"
            fill={activeStage === 2 ? '#4D78FF' : '#1D2B3A'}
            fillOpacity={activeStage === 2 ? 0.45 : 0.7}
            stroke="#72D8E7"
            strokeWidth="1.2"
          />
          <polygon
            points="410,117 440,134 440,164 410,147"
            fill="#0A1017"
            stroke="#A3B0BE"
            strokeOpacity="0.55"
            strokeWidth="1.1"
          />
          <polygon
            points="470,117 440,134 440,164 470,147"
            fill="#152231"
            stroke="#4D78FF"
            strokeOpacity="0.8"
            strokeWidth="1.1"
          />
          <text
            x="440"
            y="64"
            textAnchor="middle"
            fill={activeStage === 2 ? '#72D8E7' : '#A3B0BE'}
            fontSize="11"
            fontFamily="'IBM Plex Mono', monospace"
            letterSpacing="0.12em"
          >
            03
          </text>
          <text
            x="440"
            y="206"
            textAnchor="middle"
            fill={activeStage === 2 ? '#EEF2F5' : '#A3B0BE'}
            fontSize="10"
            fontFamily="'IBM Plex Mono', monospace"
            letterSpacing="0.12em"
          >
            {STAGE_LABELS[2]}
          </text>
        </g>

        {/* Stage 04: REFINE — calibrated precision tolerance ring & verified center */}
        <g
          role="button"
          tabIndex={0}
          onClick={() => onSelectStage(3)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') onSelectStage(3);
          }}
          className="cursor-pointer focus:outline-none"
          opacity={activeStage >= 3 ? 1 : 0.5}
        >
          <rect
            x="556"
            y="88"
            width="88"
            height="88"
            fill={activeStage === 3 ? '#152231' : '#0E1620'}
            stroke={activeStage === 3 ? '#72D8E7' : '#A3B0BE'}
            strokeOpacity={activeStage === 3 ? 0.95 : 0.32}
            strokeWidth={activeStage === 3 ? 1.5 : 1}
          />
          <g className="approach-refine-ring">
            <circle
              cx="600"
              cy="132"
              r="29"
              fill="none"
              stroke={activeStage === 3 ? '#72D8E7' : '#4D78FF'}
              strokeWidth="1.4"
              strokeDasharray="18 8 6 8"
            />
          </g>
          <circle
            cx="600"
            cy="132"
            r="17"
            fill="#0A1017"
            stroke="#EEF2F5"
            strokeOpacity={activeStage === 3 ? 0.85 : 0.35}
            strokeWidth="1.2"
          />
          <path
            d="M593,132 L598,137 L608,126"
            fill="none"
            stroke="#72D8E7"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text
            x="600"
            y="64"
            textAnchor="middle"
            fill={activeStage === 3 ? '#72D8E7' : '#A3B0BE'}
            fontSize="11"
            fontFamily="'IBM Plex Mono', monospace"
            letterSpacing="0.12em"
          >
            04
          </text>
          <text
            x="600"
            y="206"
            textAnchor="middle"
            fill={activeStage === 3 ? '#EEF2F5' : '#A3B0BE'}
            fontSize="10"
            fontFamily="'IBM Plex Mono', monospace"
            letterSpacing="0.12em"
          >
            {STAGE_LABELS[3]}
          </text>
        </g>

        {/* Bottom baseline measurement ruler */}
        <g stroke="#A3B0BE" strokeOpacity="0.14" strokeWidth="1">
          <line x1="76" y1="234" x2="644" y2="234" />
          {Array.from({ length: 25 }, (_, i) => (
            <line
              key={i}
              x1={76 + i * 23.66}
              y1="230"
              x2={76 + i * 23.66}
              y2={i % 6 === 0 ? 240 : 237}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}
