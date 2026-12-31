import { useMemo, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { ensureGsapPlugins, gsap, prefersReducedMotion } from '../../lib/gsap';

interface DentalVisionGraphicProps {
  compact?: boolean;
}

type FocusZone = 'all' | 'upper' | 'lower' | 'left' | 'right';

const FOCUS_ZONES: { id: FocusZone; label: string; short: string; box: { x: number; y: number; w: number; h: number } | null }[] = [
  { id: 'all', label: 'FULL ARCH', short: 'ALL', box: null },
  { id: 'upper', label: 'UPPER MAXILLA', short: 'MAX', box: { x: 158, y: 102, w: 484, h: 112 } },
  { id: 'lower', label: 'LOWER MANDIBLE', short: 'MND', box: { x: 158, y: 204, w: 484, h: 148 } },
  { id: 'left', label: 'LEFT RAMUS', short: 'L', box: { x: 82, y: 122, w: 138, h: 218 } },
  { id: 'right', label: 'RIGHT RAMUS', short: 'R', box: { x: 580, y: 122, w: 138, h: 218 } },
];

const PIPELINE_STEPS = [
  { idx: '01', name: 'PREPROCESS' },
  { idx: '02', name: 'REGION MAP' },
  { idx: '03', name: 'VIEW OVERLAY' },
];

/**
 * Interactive synthetic panoramic dental X-ray scanning UI interface for Dental Vision.
 * Features realistic grayscale vector radiograph anatomy (with subtle pulp/root shadows,
 * sinuses, mandibular canals, and quantum grain), animated scan sweep, calibrated FDI
 * quadrant ticks, and working workstation toggles (ROI, Grid, Invert, Scan, Zone Focus).
 * Strictly illustrative and non-diagnostic: zero patient data, zero fabricated metrics.
 */
export function DentalVisionGraphic({ compact = false }: DentalVisionGraphicProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);

  const [showRoi, setShowRoi] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [inverted, setInverted] = useState(false);
  const [scanning, setScanning] = useState(() => !prefersReducedMotion());
  const [focusZone, setFocusZone] = useState<FocusZone>('all');

  useGSAP(
    () => {
      ensureGsapPlugins();
      if (prefersReducedMotion()) {
        gsap.set('.dv-scan-beam', { x: 392 });
        return;
      }

      tweenRef.current = gsap.fromTo(
        '.dv-scan-beam',
        { x: 64 },
        {
          x: 736,
          duration: 5.4,
          repeat: -1,
          ease: 'power1.inOut',
          yoyo: true,
        },
      );

      gsap.to('.dv-roi-pulse', {
        opacity: 0.94,
        duration: 2.2,
        repeat: -1,
        yoyo: true,
        stagger: 0.35,
        ease: 'sine.inOut',
      });

      if (!scanning) {
        tweenRef.current.pause();
      }
    },
    { scope: wrapRef },
  );

  const handleToggleScan = () => {
    setScanning((prev) => {
      const next = !prev;
      if (tweenRef.current) {
        if (next) tweenRef.current.play();
        else tweenRef.current.pause();
      }
      return next;
    });
  };

  // Symmetric panoramic upper & lower arch schematic teeth (with root & pulp canal forms)
  const { upperTeeth, lowerTeeth } = useMemo(() => {
    const upper = Array.from({ length: 14 }, (_, i) => {
      const t = (i - 6.5) / 6.5;
      const x = 400 + t * 214;
      const archCurve = t * t * 18;
      const width = i >= 5 && i <= 8 ? 17 : i >= 3 && i <= 10 ? 20 : 25;
      const height = i >= 5 && i <= 8 ? 50 : i >= 3 && i <= 10 ? 46 : 42;
      const rootShift = t * 6.5;
      const fdi = i < 7 ? 17 - i : 21 + (i - 7);
      return { x, y: 184 - archCurve, width, height, rootShift, fdi, isMolar: i <= 2 || i >= 11 };
    });

    const lower = Array.from({ length: 14 }, (_, i) => {
      const t = (i - 6.5) / 6.5;
      const x = 400 + t * 208;
      const archCurve = t * t * 14;
      const width = i >= 5 && i <= 8 ? 15 : i >= 3 && i <= 10 ? 19 : 25;
      const height = i >= 5 && i <= 8 ? 45 : i >= 3 && i <= 10 ? 43 : 40;
      const rootShift = t * 5.5;
      const fdi = i < 7 ? 47 - i : 31 + (i - 7);
      return { x, y: 242 - archCurve, width, height, rootShift, fdi, isMolar: i <= 2 || i >= 11 };
    });

    return { upperTeeth: upper, lowerTeeth: lower };
  }, []);

  const activeZoneMeta = FOCUS_ZONES.find((z) => z.id === focusZone) ?? FOCUS_ZONES[0];
  const strokeAccent = inverted ? '#12263A' : '#72D8E7';
  const uiMuted = inverted ? '#3A4A5C' : '#9AA8B8';

  return (
    <div
      ref={wrapRef}
      className="relative w-full h-full flex flex-col bg-[#060B11] text-[#EEF2F5] overflow-hidden select-none"
    >
      {/* Top Dental Vision Application Header */}
      {!compact && (
        <header className="shrink-0 h-9 px-3.5 bg-[#0A111A] border-b border-[#A3B0BE]/18 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              aria-hidden="true"
              className="inline-flex items-center justify-center w-4 h-4 border border-[#72D8E7]/70 text-[#72D8E7] shrink-0"
            >
              <span className="w-1.5 h-1.5 bg-[#72D8E7]" />
            </span>
            <span className="font-display text-[11px] font-semibold tracking-[0.06em] text-[#EEF2F5] whitespace-nowrap">
              DENTAL VISION
            </span>
            <span aria-hidden="true" className="text-[#A3B0BE]/35 text-[10px]">
              /
            </span>
            <span className="font-mono-tech text-[9.5px] tracking-[0.11em] text-[#72D8E7] truncate">
              PANORAMIC X-RAY SCANNER
            </span>
          </div>
          <span className="hidden md:inline font-mono-tech text-[9px] tracking-[0.12em] text-[#A3B0BE]/80 whitespace-nowrap">
            SYNTHETIC · NON-DIAGNOSTIC
          </span>
        </header>
      )}

      {/* Main Scanner Workspace */}
      <div className="flex-1 min-h-0 flex">
        {/* Panoramic Radiograph Viewport */}
        <div
          className={`relative flex-1 min-w-0 min-h-0 transition-colors duration-300 ${
            inverted ? 'bg-[#DFE5EC]' : 'bg-[#04070B]'
          }`}
        >
          <svg
            viewBox="0 0 800 440"
            preserveAspectRatio="xMidYMid meet"
            className={`w-full h-full block transition-[filter] duration-300 ${
              inverted ? 'invert contrast-110' : ''
            }`}
            role="img"
            aria-label="Interactive synthetic Dental Vision panoramic X-ray scanning interface with region mapping controls"
          >
            <defs>
              <filter id="dvFilmGrain" x="0%" y="0%" width="100%" height="100%">
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.78"
                  numOctaves="2"
                  seed="14"
                  result="noise"
                />
                <feColorMatrix type="saturate" values="0" in="noise" result="gray" />
                <feComponentTransfer in="gray" result="soft">
                  <feFuncA type="linear" slope="0.065" />
                </feComponentTransfer>
                <feBlend in="SourceGraphic" in2="soft" mode="screen" />
              </filter>

              <radialGradient id="dvVignette" cx="50%" cy="48%" r="62%">
                <stop offset="0%" stopColor="#262E38" stopOpacity="0.48" />
                <stop offset="68%" stopColor="#0C1016" stopOpacity="0.74" />
                <stop offset="100%" stopColor="#030508" stopOpacity="0.98" />
              </radialGradient>

              <linearGradient id="dvBoneGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#B8C0C9" stopOpacity="0.34" />
                <stop offset="50%" stopColor="#77808B" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#C4CCD6" stopOpacity="0.38" />
              </linearGradient>

              <linearGradient id="dvToothGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#858E98" stopOpacity="0.46" />
                <stop offset="52%" stopColor="#D3DAE2" stopOpacity="0.78" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.92" />
              </linearGradient>

              <linearGradient id="dvLowerToothGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
                <stop offset="48%" stopColor="#CFD6DE" stopOpacity="0.78" />
                <stop offset="100%" stopColor="#79828C" stopOpacity="0.44" />
              </linearGradient>

              <linearGradient id="dvScanBeamGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#72D8E7" stopOpacity="0" />
                <stop offset="62%" stopColor="#72D8E7" stopOpacity="0.09" />
                <stop offset="93%" stopColor="#72D8E7" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </linearGradient>

              <filter id="dvSoftBlur">
                <feGaussianBlur stdDeviation="2.5" />
              </filter>

              <clipPath id="dvFrameClip">
                <rect x="28" y="24" width="744" height="392" />
              </clipPath>
            </defs>

            {/* Darkroom viewport plate */}
            <rect x="0" y="0" width="800" height="440" fill="url(#dvVignette)" />

            {/* Calibrated grid & millimeter ruler */}
            {showGrid && (
              <g>
                <g stroke="#9AA8B8" strokeOpacity="0.095" strokeWidth="0.8">
                  {Array.from({ length: 15 }, (_, i) => (
                    <line key={`v${i}`} x1={50 + i * 50} y1="26" x2={50 + i * 50} y2="414" />
                  ))}
                  {Array.from({ length: 8 }, (_, i) => (
                    <line key={`h${i}`} x1="30" y1={45 + i * 50} x2="770" y2={45 + i * 50} />
                  ))}
                </g>

                {/* Top & bottom ruler tick marks */}
                <g stroke="#A3B0BE" strokeOpacity="0.35" strokeWidth="0.8">
                  {Array.from({ length: 49 }, (_, i) => {
                    const rx = 40 + i * 15;
                    const major = i % 6 === 0;
                    return (
                      <g key={`tk${i}`}>
                        <line x1={rx} y1={24} x2={rx} y2={major ? 35 : 30} />
                        <line x1={rx} y1={major ? 405 : 410} x2={rx} y2={416} />
                      </g>
                    );
                  })}
                </g>

                {/* Occlusal midline & horizontal reference axis */}
                <g stroke="#CBD5E1" strokeOpacity="0.24" strokeWidth="0.85" strokeDasharray="4 6">
                  <line x1="400" y1="36" x2="400" y2="404" />
                  <line x1="90" y1="210" x2="710" y2="210" />
                </g>
              </g>
            )}

            {/* Core radiographic anatomy silhouette */}
            <g filter="url(#dvFilmGrain)" clipPath="url(#dvFrameClip)">
              {/* Soft maxillary, sinus, spine ghost & mandibular shadows */}
              <g filter="url(#dvSoftBlur)" opacity="0.68">
                {/* Cervical spine subtle background density */}
                <rect x="372" y="102" width="56" height="288" rx="18" fill="#8C96A2" opacity="0.16" />

                {/* Maxilla & sinus radiolucencies */}
                <path
                  d="M112,118 C184,88 292,76 400,76 C508,76 616,88 688,118 L674,202 C598,180 502,170 400,170 C298,170 202,180 126,202 Z"
                  fill="url(#dvBoneGrad)"
                />
                <ellipse cx="306" cy="134" rx="64" ry="29" fill="#07090D" opacity="0.62" />
                <ellipse cx="494" cy="134" rx="64" ry="29" fill="#07090D" opacity="0.62" />
                {/* Nasal fossa & septum */}
                <path d="M393,92 L407,92 L404,172 L396,172 Z" fill="#C9D1DA" opacity="0.54" />
                <path d="M366,140 Q382,110 395,140 L395,168 Q376,174 366,158 Z" fill="#07090D" opacity="0.54" />
                <path d="M434,140 Q418,110 405,140 L405,168 Q424,174 434,158 Z" fill="#07090D" opacity="0.54" />

                {/* Mandible, ascending rami, and condyles */}
                <path
                  d="M94,150 C108,128 128,128 136,148 L154,242 C158,274 180,306 218,324 C280,352 342,366 400,366 C458,366 520,352 582,324 C620,306 642,274 646,242 L664,148 C672,128 692,128 706,150 L718,216 C720,270 688,326 620,360 C550,394 475,406 400,406 C325,406 250,394 180,360 C112,326 80,270 82,216 Z"
                  fill="url(#dvBoneGrad)"
                  stroke="#C9D1DA"
                  strokeOpacity="0.28"
                  strokeWidth="2"
                />
                {/* Cortical border */}
                <path
                  d="M150,328 C226,376 312,394 400,394 C488,394 574,376 650,328"
                  fill="none"
                  stroke="#E2E8F0"
                  strokeOpacity="0.34"
                  strokeWidth="5.5"
                />
                {/* Bilateral mandibular nerve canal shadows */}
                <path
                  d="M132,248 C158,302 236,336 332,344"
                  fill="none"
                  stroke="#05070A"
                  strokeOpacity="0.5"
                  strokeWidth="6.5"
                />
                <path
                  d="M668,248 C642,302 564,336 468,344"
                  fill="none"
                  stroke="#05070A"
                  strokeOpacity="0.5"
                  strokeWidth="6.5"
                />
              </g>

              {/* Upper arch teeth + inner dark pulp chamber canal hints */}
              <g>
                {upperTeeth.map((t, idx) => {
                  const w = t.width;
                  const h = t.height;
                  const d = `
                    M ${t.x - w * 0.24 + t.rootShift} ${t.y - h}
                    Q ${t.x + t.rootShift} ${t.y - h - 10} ${t.x + w * 0.24 + t.rootShift} ${t.y - h}
                    L ${t.x + w * 0.48} ${t.y - 4}
                    Q ${t.x + w * 0.52} ${t.y + 16} ${t.x + w * 0.24} ${t.y + 20}
                    L ${t.x - w * 0.24} ${t.y + 20}
                    Q ${t.x - w * 0.52} ${t.y + 16} ${t.x - w * 0.48} ${t.y - 4}
                    Z
                  `;
                  return (
                    <g key={`u${idx}`}>
                      <path
                        d={d}
                        fill="url(#dvToothGrad)"
                        stroke="#E9EEF4"
                        strokeOpacity="0.22"
                        strokeWidth="0.75"
                        opacity={0.86}
                      />
                      {/* Pulp / root canal radiolucent shadow */}
                      <path
                        d={`M ${t.x + t.rootShift * 0.55} ${t.y - h + 6} Q ${t.x + t.rootShift * 0.2} ${t.y - 16} ${t.x} ${t.y + 4}`}
                        stroke="#1A222C"
                        strokeOpacity="0.34"
                        strokeWidth={t.isMolar ? 2.4 : 1.6}
                        strokeLinecap="round"
                        fill="none"
                      />
                    </g>
                  );
                })}
              </g>

              {/* Lower arch teeth + inner pulp chamber hints */}
              <g>
                {lowerTeeth.map((t, idx) => {
                  const w = t.width;
                  const h = t.height;
                  const d = `
                    M ${t.x - w * 0.44} ${t.y + 4}
                    Q ${t.x - w * 0.48} ${t.y - 15} ${t.x - w * 0.2} ${t.y - 18}
                    L ${t.x + w * 0.2} ${t.y - 18}
                    Q ${t.x + w * 0.48} ${t.y - 15} ${t.x + w * 0.44} ${t.y + 4}
                    L ${t.x + w * 0.22 + t.rootShift} ${t.y + h}
                    Q ${t.x + t.rootShift} ${t.y + h + 9} ${t.x - w * 0.22 + t.rootShift} ${t.y + h}
                    Z
                  `;
                  return (
                    <g key={`l${idx}`}>
                      <path
                        d={d}
                        fill="url(#dvLowerToothGrad)"
                        stroke="#E9EEF4"
                        strokeOpacity="0.2"
                        strokeWidth="0.75"
                        opacity={0.85}
                      />
                      <path
                        d={`M ${t.x} ${t.y - 4} Q ${t.x + t.rootShift * 0.2} ${t.y + 18} ${t.x + t.rootShift * 0.55} ${t.y + h - 5}`}
                        stroke="#1A222C"
                        strokeOpacity="0.32"
                        strokeWidth={t.isMolar ? 2.3 : 1.5}
                        strokeLinecap="round"
                        fill="none"
                      />
                    </g>
                  );
                })}
              </g>

              {/* Standard FDI anatomical reference numbering (schematic ticks, non-diagnostic) */}
              {showGrid && !compact && (
                <g
                  fontFamily="'IBM Plex Mono', monospace"
                  fontSize="7.5"
                  fill="#9AA8B8"
                  fillOpacity="0.58"
                  textAnchor="middle"
                >
                  {upperTeeth.map((t) => (
                    <text key={`uf${t.fdi}`} x={t.x} y={t.y + 30}>
                      {t.fdi}
                    </text>
                  ))}
                  {lowerTeeth.map((t) => (
                    <text key={`lf${t.fdi}`} x={t.x} y={t.y - 23}>
                      {t.fdi}
                    </text>
                  ))}
                </g>
              )}
            </g>

            {/* Animated horizontal X-ray laser scanning beam */}
            <g className="dv-scan-beam" clipPath="url(#dvFrameClip)">
              <rect x="-86" y="24" width="88" height="392" fill="url(#dvScanBeamGrad)" />
              <line
                x1="0"
                y1="24"
                x2="0"
                y2="416"
                stroke="#72D8E7"
                strokeOpacity="0.88"
                strokeWidth="1.5"
              />
              {/* Tiny top & bottom scanner carriage arrows */}
              <polygon points="-4,24 4,24 0,31" fill="#72D8E7" />
              <polygon points="-4,416 4,416 0,409" fill="#72D8E7" />
              {/* Center tracking dot */}
              <circle cx="0" cy="210" r="3" fill="#EEF2F5" />
            </g>

            {/* Structural ROI bounding brackets (zero diagnostic labels or percentages) */}
            {showRoi && (
              <g className="dv-roi-pulse" opacity="0.72" fill="none">
                {/* Left lateral ramus */}
                <path
                  stroke={focusZone === 'left' ? '#72D8E7' : '#CBD5E1'}
                  strokeOpacity={focusZone === 'left' ? 1 : 0.65}
                  strokeWidth={focusZone === 'left' ? 1.8 : 1.1}
                  d="M90,152 L90,130 L114,130 M182,130 L206,130 L206,152 M90,308 L90,330 L114,330 M182,330 L206,330 L206,308"
                />
                {/* Central occlusal arch */}
                <path
                  stroke={focusZone === 'upper' || focusZone === 'lower' ? '#72D8E7' : '#4D78FF'}
                  strokeWidth={focusZone === 'upper' || focusZone === 'lower' ? 1.8 : 1.25}
                  d="M254,130 L254,112 L278,112 M522,112 L546,112 L546,130 M254,288 L254,306 L278,306 M522,306 L546,306 L546,288"
                />
                {/* Right lateral ramus */}
                <path
                  stroke={focusZone === 'right' ? '#72D8E7' : '#CBD5E1'}
                  strokeOpacity={focusZone === 'right' ? 1 : 0.65}
                  strokeWidth={focusZone === 'right' ? 1.8 : 1.1}
                  d="M594,152 L594,130 L618,130 M686,130 L710,130 L710,152 M594,308 L594,330 L618,330 M686,330 L710,330 L710,308"
                />

                {/* Active selected zone highlight frame */}
                {activeZoneMeta.box && (
                  <rect
                    x={activeZoneMeta.box.x}
                    y={activeZoneMeta.box.y}
                    width={activeZoneMeta.box.w}
                    height={activeZoneMeta.box.h}
                    fill="#72D8E7"
                    fillOpacity="0.06"
                    stroke="#72D8E7"
                    strokeWidth="1.2"
                    strokeDasharray="6 4"
                  />
                )}
              </g>
            )}

            {/* Clinical Left / Right orientation markers & structural ROI tags */}
            <g
              fontFamily="'IBM Plex Mono', monospace"
              fontSize="10"
              letterSpacing="0.12em"
              fill="#C7D2DE"
            >
              <text x="42" y="54" fontSize="13" fontWeight="600" fill="#72D8E7">
                R
              </text>
              <text x="758" y="54" fontSize="13" fontWeight="600" fill="#72D8E7" textAnchor="end">
                L
              </text>

              {!compact && showRoi && (
                <>
                  <text x="92" y="122" fontSize="8.5" fill="#A3B0BE">
                    RAMUS · R
                  </text>
                  <text x="400" y="102" fontSize="8.5" fill="#72D8E7" textAnchor="middle">
                    OCCLUSAL ARCH · FDI REF
                  </text>
                  <text x="708" y="122" fontSize="8.5" fill="#A3B0BE" textAnchor="end">
                    RAMUS · L
                  </text>
                </>
              )}
            </g>

            {/* Outer optical frame & corner crop ticks */}
            <rect
              x="28"
              y="24"
              width="744"
              height="392"
              fill="none"
              stroke="#A3B0BE"
              strokeOpacity="0.2"
              strokeWidth="0.9"
            />
            <g stroke="#72D8E7" strokeOpacity="0.65" strokeWidth="1.2" fill="none">
              <path d="M28,44 L28,24 L48,24" />
              <path d="M752,24 L772,24 L772,44" />
              <path d="M28,396 L28,416 L48,416" />
              <path d="M752,416 L772,416 L772,396" />
            </g>
          </svg>

          {/* Subtle viewport corner status strip (strictly structural, no fake telemetry) */}
          {!compact && (
            <div
              className="pointer-events-none absolute bottom-2 left-3 right-3 flex items-center justify-between font-mono-tech text-[8.5px] tracking-[0.1em]"
              style={{ color: uiMuted }}
            >
              <span>
                VIEW: {inverted ? 'INVERTED' : 'DARKROOM'} · FOCUS: {activeZoneMeta.label}
              </span>
              <span style={{ color: scanning ? strokeAccent : uiMuted }}>
                {scanning ? 'SCAN SWEEP: ON' : 'SCAN SWEEP: PAUSED'}
              </span>
            </div>
          )}
        </div>

        {/* Right Dental Vision Workstation Inspector Rail */}
        {!compact && (
          <aside
            aria-label="X-ray scanner view controls"
            className="hidden sm:flex shrink-0 w-[178px] bg-[#0A111A] border-l border-[#A3B0BE]/18 flex-col justify-between p-3 text-left overflow-hidden"
          >
            <div className="space-y-3">
              {/* Interactive Display Toggles */}
              <div>
                <p className="font-mono-tech text-[8.5px] tracking-[0.14em] text-[#72D8E7] mb-1.5">
                  VIEW CONTROLS
                </p>
                <div className="grid grid-cols-2 gap-1">
                  <button
                    type="button"
                    onClick={() => setShowRoi((v) => !v)}
                    aria-pressed={showRoi}
                    className={`px-2 py-1.5 font-mono-tech text-[8.5px] tracking-[0.06em] border text-center transition-colors ${
                      showRoi
                        ? 'border-[#72D8E7]/65 bg-[#72D8E7]/12 text-[#EEF2F5]'
                        : 'border-[#A3B0BE]/18 text-[#A3B0BE] hover:text-[#EEF2F5]'
                    }`}
                  >
                    ROI {showRoi ? 'ON' : 'OFF'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowGrid((v) => !v)}
                    aria-pressed={showGrid}
                    className={`px-2 py-1.5 font-mono-tech text-[8.5px] tracking-[0.06em] border text-center transition-colors ${
                      showGrid
                        ? 'border-[#72D8E7]/65 bg-[#72D8E7]/12 text-[#EEF2F5]'
                        : 'border-[#A3B0BE]/18 text-[#A3B0BE] hover:text-[#EEF2F5]'
                    }`}
                  >
                    FDI {showGrid ? 'ON' : 'OFF'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setInverted((v) => !v)}
                    aria-pressed={inverted}
                    className={`px-2 py-1.5 font-mono-tech text-[8.5px] tracking-[0.06em] border text-center transition-colors ${
                      inverted
                        ? 'border-[#4D78FF]/75 bg-[#4D78FF]/18 text-[#EEF2F5]'
                        : 'border-[#A3B0BE]/18 text-[#A3B0BE] hover:text-[#EEF2F5]'
                    }`}
                  >
                    INVERT
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleScan}
                    aria-pressed={scanning}
                    className={`px-2 py-1.5 font-mono-tech text-[8.5px] tracking-[0.06em] border text-center transition-colors ${
                      scanning
                        ? 'border-[#4D78FF]/75 bg-[#4D78FF]/16 text-[#72D8E7]'
                        : 'border-[#A3B0BE]/18 text-[#A3B0BE] hover:text-[#EEF2F5]'
                    }`}
                  >
                    {scanning ? 'PAUSE' : 'SCAN'}
                  </button>
                </div>
              </div>

              {/* Structural Region Focus */}
              <div className="pt-2.5 border-t border-[#A3B0BE]/16">
                <p className="font-mono-tech text-[8.5px] tracking-[0.14em] text-[#72D8E7] mb-1.5">
                  REGION FOCUS
                </p>
                <div className="grid grid-cols-2 gap-1">
                  {FOCUS_ZONES.map((z) => {
                    const active = focusZone === z.id;
                    const isAll = z.id === 'all';
                    return (
                      <button
                        key={z.id}
                        type="button"
                        onClick={() => {
                          setShowRoi(true);
                          setFocusZone(z.id);
                        }}
                        aria-pressed={active}
                        className={`px-2 py-1 font-mono-tech text-[8.5px] tracking-[0.06em] border transition-colors ${
                          isAll ? 'col-span-2 text-left' : 'text-center'
                        } ${
                          active
                            ? 'border-[#72D8E7]/70 bg-[#72D8E7]/12 text-[#EEF2F5]'
                            : 'border-[#A3B0BE]/14 bg-[#152231]/55 text-[#A3B0BE] hover:text-[#EEF2F5]'
                        }`}
                      >
                        {isAll ? z.label : z.short}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Conceptual AI Engine Pipeline */}
              <div className="pt-2.5 border-t border-[#A3B0BE]/16">
                <p className="font-mono-tech text-[8.5px] tracking-[0.14em] text-[#A3B0BE]/80 mb-1.5">
                  PIPELINE
                </p>
                <ol className="space-y-1 font-mono-tech text-[8.5px] tracking-[0.08em] text-[#A3B0BE]">
                  {PIPELINE_STEPS.map((st) => (
                    <li key={st.idx} className="flex items-center gap-2">
                      <span className="text-[#4D78FF]">{st.idx}</span>
                      <span className="text-[#EEF2F5]/85">{st.name}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <p className="pt-2 text-[8px] leading-[1.35] font-mono-tech text-[#A3B0BE]/65 border-t border-[#A3B0BE]/14">
              Illustrative UI schematic. Not clinical or patient data.
            </p>
          </aside>
        )}
      </div>

      {/* Compact Mobile Toolbar */}
      {!compact && (
        <div className="flex sm:hidden shrink-0 items-center justify-between gap-1.5 px-2.5 py-2 bg-[#0A111A] border-t border-[#A3B0BE]/18">
          <button
            type="button"
            onClick={() => setShowRoi((v) => !v)}
            className="flex-1 py-1 font-mono-tech text-[9px] tracking-[0.08em] border border-[#A3B0BE]/24 text-[#EEF2F5]"
          >
            ROI {showRoi ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            onClick={() => setInverted((v) => !v)}
            className="flex-1 py-1 font-mono-tech text-[9px] tracking-[0.08em] border border-[#A3B0BE]/24 text-[#EEF2F5]"
          >
            INVERT
          </button>
          <button
            type="button"
            onClick={handleToggleScan}
            className="flex-1 py-1 font-mono-tech text-[9px] tracking-[0.08em] border border-[#72D8E7]/50 text-[#72D8E7]"
          >
            {scanning ? 'PAUSE' : 'SCAN'}
          </button>
        </div>
      )}
    </div>
  );
}
