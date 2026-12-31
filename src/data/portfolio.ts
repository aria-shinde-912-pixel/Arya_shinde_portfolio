export interface CapabilityItem {
  id: string;
  index: string;
  title: string;
  shortDesc: string;
  summary: string;
  focusAreas: string[];
  tools: string[];
  note: string;
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  category: string;
  year: string;
  summary: string;
  contribution?: string;
  aspectClass: string;
  authenticityLabel: string;
  authenticityNote: string;
  problem: string;
  approach: string[];
  stack: string[];
  scopeNote: string;
  links: {
    label: string;
    href: string;
  }[];
  accentTone: 'ice' | 'cobalt' | 'steel' | 'mono';
}

export interface ApproachStage {
  index: string;
  title: string;
  subtitle: string;
  description: string;
  principle: string;
}

export interface BackgroundEntry {
  index: string;
  period: string;
  category: string;
  title: string;
  organization: string;
  description: string;
  highlights: string[];
}

export const PROFILE = {
  name: 'Arya Shinde',
  rolePrimary: 'Software Developer',
  roleSecondary: 'Applied AI / Intelligent Systems',
  degree: 'Electronics & Telecommunication Engineering',
  location: 'Pune, India',
  fullLocation: 'Pune, Maharashtra, India',
  email: 'arya.shinde1512@gmail.com',
  portraitSrc: '/assets/aistudio/arya-portrait-cutout.webp',
  portraitFallbackPng: '/assets/aistudio/arya-portrait-cutout.png',
  heroStatement:
    "I'm Arya. I build software, explore applied AI and turn ideas into working applications through engineering, experimentation and continuous learning.",
  aboutLead: 'A LITTLE ABOUT HOW I THINK.',
  aboutBody: [
    "I'm pursuing Electronics and Telecommunication Engineering while exploring software development and applied AI through hands-on projects.",
    'I enjoy understanding how systems work, translating ideas into implementations and learning through the technical challenges that arise along the way.',
    'My interests span software engineering, intelligent applications, computer vision and the technologies that make products useful.',
    'I am continuously developing my engineering abilities through experimentation, implementation and independent learning.',
  ],
  focusLine: [
    'Software Engineering',
    'Intelligent Applications',
    'Computer Vision',
    'Applied AI',
  ],
};

export const SOCIAL_LINKS: { label: string; href: string }[] = [
  // Populate verified destinations when ready; empty entries stay hidden.
  { label: 'GitHub', href: '' },
  { label: 'LinkedIn', href: '' },
];

export const NAV_ITEMS = [
  { id: 'hero', label: 'HOME' },
  { id: 'about', label: 'ABOUT' },
  { id: 'projects', label: 'WORK' },
  { id: 'capabilities', label: 'CAPABILITIES' },
  { id: 'contact', label: 'CONTACT' },
] as const;

export const CAPABILITIES: CapabilityItem[] = [
  {
    id: 'programming',
    index: '01',
    title: 'PROGRAMMING',
    shortDesc: 'Core languages for problem-solving, software logic, and applied scripting.',
    summary:
      'Foundational languages used across coursework, algorithmic problem-solving, data handling, and web application development.',
    focusAreas: [
      'Data structures, algorithms, and structured problem-solving',
      'Object-oriented design and modular program structure',
      'Scripting for preprocessing, automation, and experimentation',
    ],
    tools: ['Python', 'Java', 'C', 'C++', 'JavaScript'],
    note: 'Selected based on the problem domain—Python for AI/data workflows, JavaScript for interactive web systems, and C/C++/Java for core foundations.',
  },
  {
    id: 'web-development',
    index: '02',
    title: 'WEB DEVELOPMENT',
    shortDesc: 'Frontend interfaces, backend endpoints, and lightweight application prototypes.',
    summary:
      'Building clean, responsive web applications and API-connected prototypes that turn underlying code and models into usable tools.',
    focusAreas: [
      'Responsive component layouts with semantic HTML and CSS',
      'Interactive user flows in React and server routes in Node.js',
      'Rapid interactive demos for data and AI projects with Streamlit',
    ],
    tools: ['HTML', 'CSS', 'React', 'Node.js', 'REST APIs', 'Streamlit'],
    note: 'Emphasis on clear structure, accessibility, and straightforward API communication.',
  },
  {
    id: 'ai-and-data',
    index: '03',
    title: 'AI AND DATA',
    shortDesc: 'Applied machine learning, language, vision, and structured data analysis.',
    summary:
      'Exploring practical ways to structure data, build visual and language pipelines, and evaluate models thoughtfully across hands-on projects.',
    focusAreas: [
      'Data cleaning, exploration, and tabular workflows with Pandas',
      'Classical ML pipelines and experimentation with Scikit-Learn',
      'Applied exploration across Generative AI, NLP, and Computer Vision',
    ],
    tools: [
      'Machine Learning',
      'Generative AI',
      'NLP',
      'Computer Vision',
      'Pandas',
      'Scikit-Learn',
    ],
    note: 'Approached with honest evaluation, clear data boundaries, and non-inflated framing.',
  },
  {
    id: 'cloud',
    index: '04',
    title: 'CLOUD',
    shortDesc: 'Cloud platforms supporting deployment, hosting, and scalable experimentation.',
    summary:
      'Working familiarity with core cloud ecosystems used to host applications, manage services, and understand modern deployment foundations.',
    focusAreas: [
      'Core cloud service concepts and application hosting workflows',
      'Connecting web applications and data services safely',
      'Building foundational familiarity with scalable infrastructure',
    ],
    tools: ['AWS', 'Microsoft Azure'],
    note: 'Continuously deepening practical deployment and architecture fluency through projects.',
  },
  {
    id: 'databases-and-tools',
    index: '05',
    title: 'DATABASES AND TOOLS',
    shortDesc: 'Persistence layers, version control, and daily development environment.',
    summary:
      'Practical data storage options and reliable engineering tooling that keep codebases organized, collaborative, and easy to iterate on.',
    focusAreas: [
      'Relational querying and structured schemas using SQL',
      'Application persistence and auth fundamentals via Firebase and Supabase',
      'Version control workflows and disciplined development in Git, GitHub, and VS Code',
    ],
    tools: ['Firebase', 'Supabase', 'SQL', 'Git', 'GitHub', 'VS Code'],
    note: 'Clean version history and simple data schemas keep projects maintainable from day one.',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'dental-vision',
    index: '01',
    title: 'Dental Vision',
    category: 'ARTIFICIAL INTELLIGENCE / COMPUTER VISION / HEALTHCARE',
    year: 'Featured Project',
    summary:
      'Dental Vision explores computer vision for analysing panoramic dental X-rays. I own the AI engine, working on image analysis and mapping relevant dental regions into the application experience.',
    contribution:
      'AI Engine Owner — image analysis and mapping relevant dental regions into the application experience.',
    aspectClass: 'aspect-[16/9]',
    authenticityLabel:
      'Synthetic illustrative visual — not patient data.',
    authenticityNote:
      'Synthetic illustrative visual — not patient data. This interactive grayscale panoramic radiograph-inspired schematic is built from custom vector geometry and scanning lines, not a real patient scan, and claims no accuracy figures, diagnostic confidence, or clinical validation.',
    problem:
      'Panoramic dental X-rays pack dense overlapping anatomy into a single wide frame. Making image analysis intelligible inside an application requires clear visual structure and disciplined region mapping.',
    approach: [
      'Own the computer-vision AI engine covering preprocessing, image analysis, and structured dental-region mapping.',
      'Organize model outputs so relevant regions translate cleanly into the surrounding application interface.',
      'Keep visual presentation strictly non-diagnostic and transparent about scope and limitations.',
    ],
    stack: ['Python', 'Computer Vision', 'Machine Learning', 'REST APIs', 'React'],
    scopeNote:
      'Exploratory computer vision project. Strictly non-diagnostic and not intended for clinical decision-making.',
    links: [
      {
        label: 'Request walkthrough',
        href: 'mailto:arya.shinde1512@gmail.com?subject=Dental%20Vision%20Walkthrough',
      },
    ],
    accentTone: 'mono',
  },
  {
    id: 'careerboost-ai',
    index: '02',
    title: 'CareerBoost AI',
    category: 'AI / CAREER ADVISORY',
    year: 'Featured Project',
    summary:
      'A student-focused career advisory platform exploring personalised opportunities and accessible guidance.',
    contribution:
      'Exploring structured student career guidance, pathway discovery, and accessible application flows.',
    aspectClass: 'aspect-[4/3]',
    authenticityLabel: 'Interactive 3D pathway model — not an application screenshot.',
    authenticityNote:
      'Custom procedural Three.js visualisation illustrating career exploration, branching routes, and connected opportunity nodes. It is not a screenshot of the working interface and contains no fabricated project statistics.',
    problem:
      'Students planning early careers often navigate fragmented, generic advice that makes identifying relevant opportunities and next steps unnecessarily difficult.',
    approach: [
      'Frame guidance around personalised career exploration rather than static, one-size-fits-all checklists.',
      'Use clear, approachable language flows so advice remains accessible and actionable.',
      'Structure data and UI boundaries cleanly to connect student goals with relevant pathways.',
    ],
    stack: ['Python', 'Generative AI', 'NLP', 'React', 'Node.js'],
    scopeNote:
      'Student-focused career advisory exploration. Project walkthrough and details available on request.',
    links: [
      {
        label: 'Discuss CareerBoost AI',
        href: 'mailto:arya.shinde1512@gmail.com?subject=CareerBoost%20AI%20Inquiry',
      },
    ],
    accentTone: 'cobalt',
  },
  {
    id: 'ascend-ai',
    index: '03',
    title: 'Ascend AI',
    category: 'AI / CAREER PREPARATION',
    year: 'Featured Project',
    summary:
      'An AI-assisted career preparation platform focused on helping students explore career paths and prepare for opportunities.',
    contribution:
      'Designing modular preparation pathways connecting skill development with practical role exploration.',
    aspectClass: 'aspect-[4/3]',
    authenticityLabel: 'Interactive 3D progression model — not an application screenshot.',
    authenticityNote:
      'Custom procedural Three.js visualisation depicting structured skill progression across ascending cantilevered stages. It does not represent fabricated scores, dashboards, or product screenshots.',
    problem:
      'Technical career preparation demands organized progression, yet students frequently encounter disconnected study resources with little sense of sequence.',
    approach: [
      'Organize preparation into modular stages linking foundational learning with targeted practice.',
      'Support calm, structured navigation across career tracks without noisy scoring gimmicks.',
      'Build responsive, maintainable interface components designed for steady expansion.',
    ],
    stack: ['Python', 'Machine Learning', 'Generative AI', 'React', 'REST APIs'],
    scopeNote:
      'AI-assisted career preparation platform. Detailed architecture notes available on request.',
    links: [
      {
        label: 'Discuss Ascend AI',
        href: 'mailto:arya.shinde1512@gmail.com?subject=Ascend%20AI%20Inquiry',
      },
    ],
    accentTone: 'steel',
  },
  {
    id: 'udaan-ai',
    index: '04',
    title: 'Udaan AI',
    category: 'SCHOLARSHIP / CAREER DISCOVERY',
    year: 'Featured Project',
    summary:
      'A platform exploring how students can discover relevant scholarships and career opportunities through structured information.',
    contribution:
      'Exploring structured opportunity mapping and accessible scholarship discovery workflows.',
    aspectClass: 'aspect-[4/3]',
    authenticityLabel: 'Interactive 3D topographic terrain — no invented locations or listings.',
    authenticityNote:
      'Custom procedural Three.js heightfield terrain and connecting opportunity-route arcs representing structured discovery. Contains no invented institution names, scholarship listings, real geographic claims, or statistics.',
    problem:
      'Relevant scholarships and educational opportunities are scattered across separate portals with inconsistent formatting, making discovery time-consuming for students.',
    approach: [
      'Structure scholarship and career records around clear, comparable information fields.',
      'Focus on accessible discovery flows that help students trace relevant regional and educational pathways.',
      'Ground all data design in factual, structured schemas rather than invented listings.',
    ],
    stack: ['Python', 'Pandas', 'React', 'SQL', 'Firebase'],
    scopeNote:
      'Scholarship and career discovery project. More details available on request.',
    links: [
      {
        label: 'Discuss Udaan AI',
        href: 'mailto:arya.shinde1512@gmail.com?subject=Udaan%20AI%20Inquiry',
      },
    ],
    accentTone: 'ice',
  },
];

export const APPROACH_STAGES: ApproachStage[] = [
  {
    index: '01',
    title: 'UNDERSTAND',
    subtitle: 'Problem · Constraints · Objective',
    description:
      'I begin by understanding the problem, its constraints and what the solution needs to accomplish.',
    principle: 'Clarity first',
  },
  {
    index: '02',
    title: 'EXPLORE',
    subtitle: 'Research · Technologies · Plan',
    description:
      'I research possible approaches, examine relevant technologies and plan the implementation.',
    principle: 'Informed direction',
  },
  {
    index: '03',
    title: 'BUILD',
    subtitle: 'Develop · Integrate · Debug',
    description:
      'I develop the application, connect its components and work through the actual engineering challenges.',
    principle: 'Working implementation',
  },
  {
    index: '04',
    title: 'REFINE',
    subtitle: 'Test · Review · Improve',
    description:
      'I test, review and improve the implementation and user experience.',
    principle: 'Iterative craft',
  },
];

export const EDUCATION_RECORD = {
  degree: 'BE — ELECTRONICS AND TELECOMMUNICATION ENGINEERING',
  institution: 'Ajeenkya D. Y. Patil School of Engineering',
  period: '2024–2028',
  location: 'Pune, India',
  summary:
    'Pursuing an undergraduate degree in Electronics and Telecommunication Engineering alongside independent exploration in software development, computer vision, and applied AI.',
};

export const TECHNICAL_ACTIVITIES = [
  {
    index: '01',
    title: 'AWS Cloud Club',
    area: 'Cloud Community',
    description:
      'Engaging with cloud fundamentals, peer learning sessions, and community exploration around AWS technologies.',
  },
  {
    index: '02',
    title: 'Student Technology Initiatives',
    area: 'Peer Learning',
    description:
      'Participating in student-led technical discussions, collaborative study, and shared software learning.',
  },
  {
    index: '03',
    title: 'AI & Software Hackathons',
    area: 'Rapid Prototyping',
    description:
      'Taking part in focused build sessions to test ideas, explore applied AI workflows, and ship working prototypes.',
  },
  {
    index: '04',
    title: 'Technical Project Collaborations',
    area: 'Team Engineering',
    description:
      'Working alongside peers on software and applied AI projects spanning system integration, interfaces, and experimentation.',
  },
];

export const BACKGROUND_ENTRIES: BackgroundEntry[] = [
  {
    index: '01',
    period: '2024–2028',
    category: 'Education',
    title: 'BE — Electronics and Telecommunication Engineering',
    organization: 'Ajeenkya D. Y. Patil School of Engineering',
    description:
      'Undergraduate engineering programme in Pune, India complemented by hands-on software development and applied AI projects.',
    highlights: [
      'Electronics & Telecommunication',
      'Software Development',
      'Applied AI',
    ],
  },
];
