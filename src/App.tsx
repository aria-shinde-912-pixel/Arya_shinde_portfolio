import { useEffect, useState } from 'react';
import { About } from './components/About';
import { Approach } from './components/Approach';
import { Background } from './components/Background';
import { Capabilities } from './components/Capabilities';
import { Closing } from './components/Closing';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { ProjectDrawer } from './components/ProjectDrawer';
import { ScrollProgress } from './components/ScrollProgress';
import { SectionDivider } from './components/SectionDivider';
import { SelectedProjects } from './components/SelectedProjects';
import { SmoothScroll } from './components/SmoothScroll';
import type { ProjectItem } from './data/portfolio';

export default function App() {
  const [activeSection, setActiveSection] = useState('hero');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null,
  );

  useEffect(() => {
    const ids = ['hero', 'about', 'capabilities', 'projects', 'approach', 'background', 'contact'];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-28% 0px -52% 0px',
        threshold: [0.05, 0.2, 0.45],
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <SmoothScroll>
      <div className="min-h-screen bg-[#0A1017] text-[#EEF2F5]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:px-4 focus:py-2.5 focus:bg-[#EEF2F5] focus:text-[#0A1017] focus:font-mono-tech focus:text-xs focus:tracking-wide"
        >
          Skip to main content
        </a>

        <Navbar activeSection={activeSection} />

        <main id="main-content" tabIndex={-1} className="outline-none">
          <Hero />

          <SectionDivider
            items={[
              'Software Developer',
              'Applied AI',
              'Computer Vision',
              'Intelligent Systems',
              'Full-Stack Engineering',
            ]}
          />

          <About />

          <Capabilities />

          <SectionDivider
            items={[
              'Selected Projects',
              'Dental Vision',
              'CareerBoost AI',
              'Ascend AI',
              'Udaan AI',
            ]}
          />

          <SelectedProjects onSelectProject={setSelectedProject} />

          <Approach />

          <Background />
        </main>

        <Closing />

        <ScrollProgress />

        <ProjectDrawer
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      </div>
    </SmoothScroll>
  );
}
