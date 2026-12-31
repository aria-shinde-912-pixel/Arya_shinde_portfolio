import { DentalVisionGraphic } from './DentalVisionGraphic';
import { ProjectScene3D, type ProjectSceneMode } from './ProjectScene3D';

interface ProjectVisualProps {
  projectId: string;
  active?: boolean;
  compact?: boolean;
}

const MODE_LABELS: Record<ProjectSceneMode, { title: string; subtitle: string }> = {
  careerboost: {
    title: 'CAREER PATHWAY MAP',
    subtitle: 'PROFILE · SKILLS · ROLES',
  },
  ascend: {
    title: 'CAREER PREPARATION',
    subtitle: 'STAGED READINESS ROADMAP',
  },
  udaan: {
    title: 'OPPORTUNITY DISCOVERY',
    subtitle: 'SCHOLARSHIPS & CAREER ROUTES',
  },
};

/**
 * Dispatches each project's bespoke animated visual identity.
 * Zero generated photographs or repeated image placeholders.
 */
export function ProjectVisual({
  projectId,
  active = true,
  compact = false,
}: ProjectVisualProps) {
  if (projectId === 'dental-vision') {
    return <DentalVisionGraphic compact={compact} />;
  }

  const mode: ProjectSceneMode =
    projectId === 'careerboost-ai'
      ? 'careerboost'
      : projectId === 'ascend-ai'
        ? 'ascend'
        : 'udaan';

  const meta = MODE_LABELS[mode];

  return (
    <div className="relative w-full h-full bg-[#070C12] overflow-hidden">
      <ProjectScene3D mode={mode} active={active} />

      {/* Subtle corner technical annotation rendered cleanly in HTML */}
      {!compact && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between font-mono-tech text-[10px] tracking-[0.12em] text-[#A3B0BE]/80"
        >
          <span>{meta.title}</span>
          <span className="text-[#72D8E7]/85">{meta.subtitle}</span>
        </div>
      )}

      {/* Subtle grounding edge vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070C12]/48 via-transparent to-transparent"
      />
    </div>
  );
}
