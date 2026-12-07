import { ResumeData, ResumeSettings, SectionConfigItem } from '../types/resume';

export const DEFAULT_SECTIONS: SectionConfigItem[] = [
  { id: 'summary', visible: true, customTitle: 'Professional Summary' },
  { id: 'experience', visible: true, customTitle: 'Work Experience' },
  { id: 'skills', visible: true, customTitle: 'Skills' },
  { id: 'education', visible: true, customTitle: 'Education' },
  { id: 'projects', visible: true, customTitle: 'Projects' },
  { id: 'certifications', visible: true, customTitle: 'Certifications' },
];

export const DEFAULT_SETTINGS: ResumeSettings = {
  template: 'executive-projects',
  fontFamily: 'Arial',
  bodyFontSize: 10,
  headingFontSize: 14,
  lineHeight: 1.35,
  marginInches: 0.5,
  paperSize: 'a4',
};

export const SKILL_SUGGESTIONS: Record<string, string[]> = {
  'Engineering & Simulation': [
    'ANSYS Fluent',
    'ANSYS Mechanical',
    'Computational Fluid Dynamics (CFD)',
    'Finite Element Method (FEM)',
    'Structural Analysis',
    'Heat Transfer',
    'Control Systems',
    'SolidWorks',
    'MATLAB',
  ],
  'Technical Skills': [
    'TypeScript',
    'JavaScript',
    'Python',
    'React',
    'Next.js',
    'Node.js',
    'PostgreSQL',
    'GraphQL',
    'REST APIs',
    'AWS',
    'Docker',
    'Kubernetes',
    'CI/CD',
    'System Design',
    'SQL',
  ],
  'Tools & Software': [
    'Git',
    'GitHub',
    'VS Code',
    'FastAPI',
    'Supabase',
    'Docker',
    'Datadog',
    'Figma',
    'Jira',
    'Tableau',
  ],
  'Languages': [
    'English (Native)',
    'Spanish (Professional)',
    'French (Conversational)',
    'German (Elementary)',
  ],
  'Soft Skills': [
    'Cross-Functional Leadership',
    'Stakeholder Management',
    'Technical Mentorship',
    'Agile Delivery',
    'Executive Communication',
  ],
};

export const SAMPLE_JOB_DESCRIPTIONS: Record<string, { label: string; text: string }> = {
  mechanical_cfd_ai: {
    label: 'Mechanical Simulation & AI Intern JD',
    text: `Mechanical Engineering & Simulation Intern (CFD / FEM / Python)
We are seeking an engineering intern to support thermal-fluid simulations, structural finite element analysis, and Python-based automation workflows.
Responsibilities:
- Build and analyze CFD models for forced convection, heat transfer, and pressure drop using ANSYS Fluent.
- Perform structural stress, deformation, and modal analysis using ANSYS Mechanical and FEM principles.
- Develop Python scripts and React/FastAPI engineering tools for simulation post-processing and document intelligence.
Qualifications:
- Pursuing B.E. / B.Tech in Mechanical Engineering.
- Hands-on experience with ANSYS Fluent, CFD, FEM, Structural Analysis, Control Systems, Python, and Git.`,
  },
  software_engineer: {
    label: 'Senior Full-Stack Engineer JD',
    text: `Senior Full-Stack Software Engineer
We are seeking a Senior Full-Stack Engineer to architect and scale high-throughput web applications using TypeScript, React, Next.js, and Node.js.
Responsibilities:
- Design resilient REST APIs and GraphQL services backed by PostgreSQL and Redis.
- Deploy and monitor containerized microservices on AWS using Docker, Kubernetes, and Terraform.
- Improve Core Web Vitals, automated CI/CD pipelines via GitHub Actions, and observability with Datadog.
Qualifications:
- 5+ years of production software engineering experience with TypeScript, React, Node.js, and SQL.`,
  },
  marketing_manager: {
    label: 'Growth Marketing Manager JD',
    text: `Senior Growth & Product Marketing Manager
We are hiring a data-driven Growth Marketing Manager to lead demand generation, product launches, and lifecycle retention.
Responsibilities:
- Own B2B SaaS acquisition funnels across SEO, SEM, paid social, and email marketing automation in HubSpot and Salesforce.
- Run A/B experiments, cohort attribution, and funnel analytics using Google Analytics, Amplitude, and SQL.`,
  },
};

export const SAMPLE_RESUMES: Record<
  'software_engineer' | 'marketing_manager' | 'recent_graduate',
  { label: string; subtitle: string; data: ResumeData }
> = {
  software_engineer: {
    label: 'Software Engineer',
    subtitle: 'Senior Full-Stack · 6 yrs exp',
    data: {
      contact: {
        fullName: 'Elena Rostova',
        targetTitle: 'Senior Full-Stack Software Engineer',
        email: 'elena.rostova@example.com',
        phone: '(415) 555-0194',
        location: 'San Francisco, CA',
        linkedinUrl: 'https://linkedin.com/in/elena-rostova',
        portfolioUrl: 'https://github.com/erostova-dev',
      },
      summary:
        'Senior Full-Stack Engineer with 6+ years of experience building low-latency web platforms in TypeScript, React, and Node.js. Architected distributed billing and analytics systems serving 1.4M monthly active users while reducing p95 API latency by 42%. Known for clean system design, automated CI/CD rigor, and cross-functional technical mentorship.',
      experience: [
        {
          id: 'exp-se-1',
          jobTitle: 'Senior Software Engineer',
          company: 'Vektor Cloud Systems',
          location: 'San Francisco, CA',
          startDate: '03/2023',
          endDate: '',
          current: true,
          bullets: [
            {
              id: 'b-se-1',
              text: 'Architected a multi-tenant React and TypeScript analytics dashboard serving 450+ enterprise accounts, cutting page load times by 38% via route-level code splitting.',
            },
            {
              id: 'b-se-2',
              text: 'Redesigned Node.js and PostgreSQL ingestion pipelines with Redis caching, increasing peak throughput from 1,200 to 4,800 events/sec at 99.98% uptime.',
            },
            {
              id: 'b-se-3',
              text: 'Standardized GitHub Actions CI/CD workflows and Docker container builds, reducing deployment rollback rates by 65% across 4 product squads.',
            },
          ],
        },
        {
          id: 'exp-se-2',
          jobTitle: 'Full-Stack Software Engineer',
          company: 'Northstar Payments',
          location: 'Seattle, WA',
          startDate: '06/2020',
          endDate: '02/2023',
          current: false,
          bullets: [
            {
              id: 'b-se-4',
              text: 'Built GraphQL and REST API integrations in TypeScript and Node.js processing $85M in annual B2B invoice volume with zero reconciliation discrepancies.',
            },
            {
              id: 'b-se-5',
              text: 'Implemented automated Playwright end-to-end test suites covering 92% of checkout flows, eliminating 14 hours/week of manual QA regression testing.',
            },
          ],
        },
      ],
      skills: [
        {
          id: 'sk-se-1',
          name: 'Technical Skills',
          items: ['TypeScript', 'JavaScript', 'React', 'Next.js', 'Node.js', 'PostgreSQL', 'GraphQL', 'REST APIs', 'System Design', 'SQL'],
        },
        {
          id: 'sk-se-2',
          name: 'Tools & Software',
          items: ['AWS', 'Docker', 'GitHub Actions', 'Redis', 'Datadog', 'Git', 'Playwright'],
        },
        {
          id: 'sk-se-3',
          name: 'Soft Skills',
          items: ['Technical Mentorship', 'Cross-Functional Leadership', 'Agile Delivery'],
        },
      ],
      education: [
        {
          id: 'edu-se-1',
          degree: 'Bachelor of Science',
          major: 'Computer Science',
          institution: 'University of Washington',
          location: 'Seattle, WA',
          graduationDate: '06/2020',
          gpa: '3.82/4.00',
          coursework: 'Distributed Systems, Database Internals, Algorithms, Operating Systems',
        },
      ],
      projects: [
        {
          id: 'proj-se-1',
          name: 'PulseTrace OpenTelemetry Viewer',
          role: 'Creator & Lead Maintainer',
          date: '02/2024 - Present',
          techStack: 'TypeScript, React, Node.js, ClickHouse',
          link: 'https://github.com/erostova-dev/pulsetrace',
          description: '',
          focus: '',
          bullets: [
            {
              id: 'pb-se-1',
              text: 'Engineered a virtualized distributed trace inspector rendering 100K+ span records at 60 FPS, adopted by 1,200+ engineers on GitHub.',
            },
          ],
        },
      ],
      certifications: [
        {
          id: 'cert-se-1',
          name: 'AWS Certified Solutions Architect – Associate',
          issuer: 'Amazon Web Services',
          issueDate: '09/2023',
          credentialIdOrUrl: 'AWS-ASA-849201',
        },
      ],
      internshipScope: '',
      sections: DEFAULT_SECTIONS.map((s) => ({ ...s })),
    },
  },
  marketing_manager: {
    label: 'Marketing Manager',
    subtitle: 'B2B SaaS Growth · 5 yrs exp',
    data: {
      contact: {
        fullName: 'Marcus Vance',
        targetTitle: 'Growth & Product Marketing Manager',
        email: 'marcus.vance@example.com',
        phone: '(312) 555-0148',
        location: 'Chicago, IL',
        linkedinUrl: 'https://linkedin.com/in/marcus-vance-gtm',
        portfolioUrl: 'https://marcusvance.io',
      },
      summary:
        'Growth & Product Marketing Manager with 5+ years scaling B2B SaaS pipeline through lifecycle automation, paid acquisition, and GTM positioning. Managed $600K+ annual media budgets while expanding qualified enterprise pipeline by 145% YoY. Skilled in HubSpot, Salesforce attribution, A/B experimentation, and cross-functional launch execution.',
      experience: [
        {
          id: 'exp-mm-1',
          jobTitle: 'Growth Marketing Manager',
          company: 'MetricFlow Analytics',
          location: 'Chicago, IL',
          startDate: '04/2023',
          endDate: '',
          current: true,
          bullets: [
            {
              id: 'b-mm-1',
              text: 'Scaled organic and paid B2B demand generation from $1.8M to $4.4M in qualified annual pipeline while lowering customer acquisition cost (CAC) by 27%.',
            },
            {
              id: 'b-mm-2',
              text: 'Orchestrated 3 flagship product launches across email, webinars, and analyst briefings, driving 3,200+ MQLs and a 24% MQL-to-SQL conversion rate.',
            },
            {
              id: 'b-mm-3',
              text: 'Built multi-touch attribution dashboards connecting HubSpot, Salesforce, and Amplitude to reallocate $180K/quarter toward highest-LTV channels.',
            },
          ],
        },
        {
          id: 'exp-mm-2',
          jobTitle: 'Product Marketing Specialist',
          company: 'ClearDesk Software',
          location: 'Austin, TX',
          startDate: '08/2020',
          endDate: '03/2023',
          current: false,
          bullets: [
            {
              id: 'b-mm-4',
              text: 'Conducted 40+ win/loss customer interviews to overhaul enterprise sales battlecards, boosting competitive win rates by 19% over two quarters.',
            },
            {
              id: 'b-mm-5',
              text: 'Executed 18 landing page A/B tests in partnership with Design, raising demo request conversion rates from 2.4% to 4.1%.',
            },
          ],
        },
      ],
      skills: [
        {
          id: 'sk-mm-1',
          name: 'Technical Skills',
          items: ['Demand Generation', 'Product Positioning', 'A/B Experimentation', 'SEO & SEM', 'Lifecycle Marketing', 'Funnel Attribution'],
        },
        {
          id: 'sk-mm-2',
          name: 'Tools & Software',
          items: ['HubSpot', 'Salesforce', 'Google Analytics', 'Amplitude', 'SQL', 'Excel', 'Figma'],
        },
        {
          id: 'sk-mm-3',
          name: 'Soft Skills',
          items: ['Stakeholder Management', 'Executive Communication', 'Cross-Functional Leadership'],
        },
      ],
      education: [
        {
          id: 'edu-mm-1',
          degree: 'Bachelor of Business Administration',
          major: 'Marketing & Data Analytics',
          institution: 'University of Illinois Urbana-Champaign',
          location: 'Champaign, IL',
          graduationDate: '05/2020',
          gpa: '3.75/4.00',
          coursework: 'Marketing Analytics, Consumer Behavior, Econometrics, Brand Strategy',
        },
      ],
      projects: [
        {
          id: 'proj-mm-1',
          name: 'SaaS Pricing & Packaging Benchmark Report',
          role: 'Lead Author',
          date: '09/2024',
          techStack: 'SQL, Google Analytics, HubSpot',
          link: 'https://marcusvance.io/pricing-benchmark',
          description: '',
          focus: '',
          bullets: [
            {
              id: 'pb-mm-1',
              text: 'Analyzed 120+ B2B SaaS pricing pages to publish an industry benchmark report generating 1,400+ organic downloads and 85 enterprise demos.',
            },
          ],
        },
      ],
      certifications: [
        {
          id: 'cert-mm-1',
          name: 'HubSpot Revenue Operations Certification',
          issuer: 'HubSpot Academy',
          issueDate: '11/2023',
          credentialIdOrUrl: 'HS-REVOPS-4412',
        },
      ],
      internshipScope: '',
      sections: DEFAULT_SECTIONS.map((s) => ({ ...s })),
    },
  },
  recent_graduate: {
    label: 'Recent Graduate',
    subtitle: 'CS B.S. New Grad · Internships',
    data: {
      contact: {
        fullName: 'Priya Nair',
        targetTitle: 'Software Engineer I',
        email: 'priya.nair@example.com',
        phone: '(617) 555-0172',
        location: 'Boston, MA',
        linkedinUrl: 'https://linkedin.com/in/priya-nair-cs',
        portfolioUrl: 'https://github.com/priyanair-dev',
      },
      summary:
        'Computer Science graduate (3.88 GPA) with hands-on internship experience building full-stack React, TypeScript, and Python services. Delivered automated test coverage and REST API endpoints supporting 50,000+ daily student transactions. Eager to contribute clean, well-tested code to a collaborative engineering team.',
      experience: [
        {
          id: 'exp-rg-1',
          jobTitle: 'Software Engineering Intern',
          company: 'Beacon Health Tech',
          location: 'Boston, MA',
          startDate: '05/2025',
          endDate: '08/2025',
          current: false,
          bullets: [
            {
              id: 'b-rg-1',
              text: 'Developed 6 accessible React and TypeScript appointment scheduling components, reducing patient booking drop-off by 18% during pilot testing.',
            },
            {
              id: 'b-rg-2',
              text: 'Built Python FastAPI endpoints backed by PostgreSQL and wrote 35+ unit tests in Pytest, raising service test coverage from 64% to 88%.',
            },
          ],
        },
        {
          id: 'exp-rg-2',
          jobTitle: 'Undergraduate Teaching Assistant',
          company: 'Northeastern University',
          location: 'Boston, MA',
          startDate: '09/2024',
          endDate: '05/2025',
          current: false,
          bullets: [
            {
              id: 'b-rg-3',
              text: 'Mentored 90+ students in Object-Oriented Design and Algorithms through weekly lab sessions and detailed code reviews.',
            },
          ],
        },
      ],
      skills: [
        {
          id: 'sk-rg-1',
          name: 'Technical Skills',
          items: ['TypeScript', 'JavaScript', 'Python', 'Java', 'React', 'Node.js', 'PostgreSQL', 'SQL', 'REST APIs'],
        },
        {
          id: 'sk-rg-2',
          name: 'Tools & Software',
          items: ['Git', 'Docker', 'GitHub Actions', 'Linux', 'Postman', 'Figma'],
        },
        {
          id: 'sk-rg-3',
          name: 'Languages',
          items: ['English (Native)', 'Hindi (Fluent)'],
        },
      ],
      education: [
        {
          id: 'edu-rg-1',
          degree: 'Bachelor of Science',
          major: 'Computer Science',
          institution: 'Northeastern University',
          location: 'Boston, MA',
          graduationDate: '05/2026',
          gpa: '3.88/4.00',
          coursework: 'Algorithms & Data Structures, Database Design, Web Development, Computer Systems',
        },
      ],
      projects: [
        {
          id: 'proj-rg-1',
          name: 'CampusStudy Real-Time Room Finder',
          role: 'Full-Stack Developer',
          date: '09/2025 - 12/2025',
          techStack: 'React, TypeScript, Express, PostgreSQL, Docker',
          link: 'https://github.com/priyanair-dev/campus-study',
          description: '',
          focus: '',
          bullets: [
            {
              id: 'pb-rg-1',
              text: 'Built a real-time library occupancy tracker used by 600+ students during finals week, indexing room availability updates in under 120ms.',
            },
          ],
        },
      ],
      certifications: [
        {
          id: 'cert-rg-1',
          name: 'Google Data Analytics Certificate',
          issuer: 'Coursera / Google',
          issueDate: '01/2025',
          credentialIdOrUrl: 'GDA-2025-9910',
        },
      ],
      internshipScope: '',
      sections: DEFAULT_SECTIONS.map((s) => ({ ...s })),
    },
  },
};

export const EMPTY_RESUME: ResumeData = {
  contact: {
    fullName: '',
    targetTitle: '',
    email: '',
    phone: '',
    location: '',
    linkedinUrl: '',
    portfolioUrl: '',
  },
  summary: '',
  experience: [
    {
      id: 'exp-empty-1',
      jobTitle: '',
      company: '',
      location: '',
      startDate: '',
      endDate: '',
      current: false,
      bullets: [{ id: 'b-empty-1', text: '' }],
    },
  ],
  skills: [
    { id: 'sk-empty-1', name: 'Technical Skills', items: [] },
    { id: 'sk-empty-2', name: 'Tools & Software', items: [] },
  ],
  education: [
    {
      id: 'edu-empty-1',
      degree: '',
      major: '',
      institution: '',
      location: '',
      graduationDate: '',
      gpa: '',
      coursework: '',
    },
  ],
  projects: [],
  certifications: [],
  internshipScope: '',
  sections: DEFAULT_SECTIONS.map((s) => ({ ...s })),
};
