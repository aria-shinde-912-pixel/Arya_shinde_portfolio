import { useEffect, useRef } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import type { ProjectItem } from '../data/portfolio';
import { ProjectVisual } from './visuals/ProjectVisual';
import { useSmoothScroll } from './SmoothScroll';

interface ProjectDrawerProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectDrawer({ project, onClose }: ProjectDrawerProps) {
  const { pause, resume } = useSmoothScroll();
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastActiveRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!project) return;
    lastActiveRef.current = document.activeElement as HTMLElement | null;
    pause();
    requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      resume();
      requestAnimationFrame(() => {
        lastActiveRef.current?.focus?.();
      });
    };
  }, [project, onClose, pause, resume]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-project-title"
      className="fixed inset-0 z-50 flex justify-end"
    >
      {/* Backdrop scrim */}
      <button
        type="button"
        aria-label="Close project details"
        onClick={onClose}
        className="absolute inset-0 bg-[#0A1017]/80 backdrop-blur-sm cursor-default"
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 w-full max-w-[740px] h-full overflow-y-auto bg-[#152231] border-l border-[#A3B0BE]/18 flex flex-col">
        {/* Sticky Drawer Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-4 px-6 sm:px-10 py-5 bg-[#152231]/94 backdrop-blur-md hairline-b">
          <div className="flex items-center gap-3 font-mono-tech text-[12px] text-[#A3B0BE]">
            <span className="text-[#72D8E7]">{project.index}</span>
            <span aria-hidden="true">·</span>
            <span>{project.category}</span>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="inline-flex items-center justify-center w-10 h-10 text-[#EEF2F5] hover:text-[#72D8E7] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="px-6 sm:px-10 py-8 sm:py-10 flex-1">
          <h2
            id="drawer-project-title"
            className="font-display text-[32px] sm:text-[42px] font-semibold tracking-[-0.035em] leading-[1.06] text-[#EEF2F5]"
          >
            {project.title}
          </h2>

          <p className="mt-4 text-[16px] leading-[1.68] text-[#A3B0BE]">
            {project.summary}
          </p>

          {project.contribution && (
            <p className="mt-4 text-[14px] leading-[1.6] text-[#EEF2F5]/90">
              <span className="font-mono-tech text-[12px] text-[#72D8E7] mr-2">
                ROLE:
              </span>
              {project.contribution}
            </p>
          )}

          {/* Visual Plate + Full Authenticity Note */}
          <figure className="mt-8">
            <div className="overflow-hidden bg-[#05080C] hairline-all aspect-[16/10]">
              <ProjectVisual projectId={project.id} active={Boolean(project)} />
            </div>
            <figcaption className="mt-3 p-4 bg-[#0A1017]/65 hairline-all text-[12px] leading-[1.6] text-[#A3B0BE]">
              <span className="font-mono-tech text-[#72D8E7] block mb-1">
                Visual authenticity note
              </span>
              {project.authenticityNote}
            </figcaption>
          </figure>

          {/* Problem Framing */}
          <div className="mt-10 pt-7 hairline-t">
            <h3 className="font-mono-tech text-[12px] tracking-[0.06em] text-[#72D8E7] mb-3">
              Problem Context
            </h3>
            <p className="text-[15px] leading-[1.7] text-[#EEF2F5]/90">
              {project.problem}
            </p>
          </div>

          {/* Engineering Approach */}
          <div className="mt-9 pt-7 hairline-t">
            <h3 className="font-mono-tech text-[12px] tracking-[0.06em] text-[#72D8E7] mb-4">
              System &amp; Design Decisions
            </h3>
            <ol className="flex flex-col divide-y divide-[#A3B0BE]/14">
              {project.approach.map((step, idx) => (
                <li
                  key={idx}
                  className="py-3.5 flex items-baseline gap-4 text-[14px] sm:text-[15px] leading-[1.65] text-[#A3B0BE]"
                >
                  <span className="font-mono-tech text-[12px] text-[#72D8E7] shrink-0">
                    0{idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Technical Stack */}
          <div className="mt-9 pt-7 hairline-t">
            <h3 className="font-mono-tech text-[12px] tracking-[0.06em] text-[#72D8E7] mb-3">
              Technologies &amp; Focus
            </h3>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono-tech text-[13px] text-[#EEF2F5]">
              {project.stack.map((tech, idx) => (
                <span key={tech} className="inline-flex items-center gap-3">
                  <span>{tech}</span>
                  {idx < project.stack.length - 1 && (
                    <span aria-hidden="true" className="text-[#4D78FF]">
                      ·
                    </span>
                  )}
                </span>
              ))}
            </div>
            <p className="mt-4 text-[13px] leading-[1.6] text-[#A3B0BE]/85">
              {project.scopeNote}
            </p>
          </div>

          {/* Actions */}
          <div className="mt-10 pt-7 hairline-t flex flex-wrap items-center gap-5">
            {project.links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#4D78FF] hover:bg-[#3A63E6] text-[#EEF2F5] text-[14px] font-medium transition-colors rounded-sm whitespace-nowrap"
              >
                <span>{link.label}</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            ))}
            <button
              type="button"
              onClick={onClose}
              className="editorial-link text-[14px] text-[#A3B0BE] hover:text-[#EEF2F5] transition-colors"
            >
              Return to portfolio
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
