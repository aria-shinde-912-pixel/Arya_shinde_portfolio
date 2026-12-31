import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { useSmoothScroll } from './SmoothScroll';

const RADIUS = 21;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function ScrollProgress() {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const { scrollTo } = useSmoothScroll();

  useEffect(() => {
    const update = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const next = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      setProgress(next);
      setVisible(scrollTop > 180);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const strokeDashoffset = CIRCUMFERENCE * (1 - progress);
  const pct = Math.round(progress * 100);

  return (
    <button
      type="button"
      onClick={() => scrollTo(0)}
      aria-label={`Scroll progress ${pct} percent. Click to return to top.`}
      className={`fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-30 w-12 h-12 rounded-full bg-[#0A1017]/86 backdrop-blur-md hairline-all flex items-center justify-center text-[#EEF2F5] hover:text-[#72D8E7] transition-[opacity,transform,color] duration-300 group ${
        visible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-3 pointer-events-none'
      }`}
    >
      <svg
        width="48"
        height="48"
        viewBox="0 0 48 48"
        className="absolute inset-0 -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx="24"
          cy="24"
          r={RADIUS}
          fill="none"
          stroke="rgba(163, 176, 190, 0.2)"
          strokeWidth="1.5"
        />
        <circle
          cx="24"
          cy="24"
          r={RADIUS}
          fill="none"
          stroke="#4D78FF"
          strokeWidth="1.75"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
        />
      </svg>

      <span className="font-mono-tech text-[10px] tabular-nums group-hover:hidden">
        {pct}
      </span>
      <ArrowUp className="w-3.5 h-3.5 hidden group-hover:block" strokeWidth={1.8} />
    </button>
  );
}
