import type { StatItem, FooterLinkItem, SectionVisibilityMap, ThemeConfig } from '../db/schema.js';

export interface ContactTopic { label: string; activeVariant: string; }
export interface ContactConfig {
  eyebrow: string;
  title: string;
  responseBadge: string;
  locationBadge?: string;
  channelsHeading: string;
  channelsDescription: string;
  whatsappSub: string;
  telegramSub: string;
  linkedinSub: string;
  githubSub: string;
  directEmailLabel: string;
  formHeading: string;
  formSubtitle: string;
  topics: ContactTopic[];
}
export const DEFAULT_CONTACT_CONFIG: ContactConfig = {
  "eyebrow": "Get In Touch",
  "title": "Let's Build Together",
  "responseBadge": "Responds in under 24 hours",
  "channelsHeading": "Instant Channels",
  "channelsDescription": "Prefer a quick conversation? Message me directly on WhatsApp, Telegram, LinkedIn, or GitHub—or send a detailed brief on the right.",
  "whatsappSub": "+90 531 253 96 81",
  "telegramSub": "@DanteV91",
  "linkedinSub": "Professional Network",
  "githubSub": "@Da94-St",
  "directEmailLabel": "Direct Email",
  "formHeading": "Send a Project Brief",
  "formSubtitle": "Pick a focus area and share your goals, stack, or timeline.",
  "topics": [
    {
      "label": "AI / RAG System",
      "activeVariant": "brand"
    },
    {
      "label": "Full-Stack Web App",
      "activeVariant": "purple"
    },
    {
      "label": "ML & Data Consulting",
      "activeVariant": "teal"
    },
    {
      "label": "Advisory / Hiring",
      "activeVariant": "amber"
    }
  ]
};

export interface AboutLanguage { name: string; level: string; dots: number; }
export interface AboutConfig {
  profileEyebrow: string;
  profileTitle: string;
  languagesEyebrow: string;
  languagesTitle: string;
  skillsEyebrow: string;
  skillsTitle: string;
  trackEyebrow: string;
  trackTitle: string;
  languages: AboutLanguage[];
}
export const DEFAULT_ABOUT_CONFIG: AboutConfig = {
  "profileEyebrow": "Profile & Languages",
  "profileTitle": "Engineering & Analytical Background",
  "languagesEyebrow": "Communication",
  "languagesTitle": "Multilingual Fluency",
  "skillsEyebrow": "Capability Matrix",
  "skillsTitle": "AI & Full-Stack Technical Stack",
  "trackEyebrow": "Track Record",
  "trackTitle": "Experience, Education & Certifications",
  "languages": [
    {
      "name": "Arabic",
      "level": "Native / Bilingual",
      "dots": 5
    },
    {
      "name": "English",
      "level": "Full Professional (TOEFL)",
      "dots": 5
    },
    {
      "name": "Turkish",
      "level": "Professional Working",
      "dots": 4
    },
    {
      "name": "German",
      "level": "Intermediate (B1)",
      "dots": 3
    },
    {
      "name": "Japanese",
      "level": "Elementary",
      "dots": 2
    }
  ]
};

export interface SeedPortfolioData {
  profile: {
    id: number;
    fullName: string;
    headline: string;
    subheadline: string;
    bio: string;
    location: string;
    email: string;
    phone: string;
    availabilityText: string;
    resumeUrl: string;
    statsJson: StatItem[];
    footerLinksJson: FooterLinkItem[];
    sectionVisibilityJson: SectionVisibilityMap;
    contactConfigJson?: ContactConfig;
    aboutConfigJson?: AboutConfig;
    themeConfigJson: ThemeConfig;
  };
  projects: Array<{
    id: number;
    slug: string;
    title: string;
    category: string;
    status: string;
    year: number;
    summary: string;
    architectureNotes: string;
    metricsBadge: string;
    techStack: string[];
    thumbnailUrl: string;
    liveUrl: string;
    repoUrl: string;
    featured: boolean;
    published: boolean;
    sortOrder: number;
  }>;
  experiences: Array<{
    id: number;
    type: 'work' | 'education' | 'certification';
    title: string;
    organization: string;
    location: string;
    period: string;
    highlights: string[];
    sortOrder: number;
  }>;
  skills: Array<{
    id: number;
    category: string;
    name: string;
    proficiency: number;
    sortOrder: number;
  }>;
}

export const SEED_PORTFOLIO: SeedPortfolioData = {
  profile: {
    id: 1,
    fullName: 'Muhammad Alshwikh',
    headline: 'AI Data Analyst · Prompt Engineering & ML Specialist · Full-Stack Developer',
    subheadline: 'Architecting Production LLM/RAG Pipelines, Predictive ML Systems & Scalable TypeScript Web Applications',
    bio: 'End-to-end AI Engineer and Full-Stack Developer specializing in Retrieval-Augmented Generation (RAG), NLP inference pipelines, statistical modeling, and high-throughput Node.js/TypeScript + React + PostgreSQL systems. Experienced delivering data and AI solutions for BCG, CBRE, and Skyscanner engagements. Fluent across Arabic, English, German, Turkish, and Japanese.',
    location: 'Istanbul, Turkey',
    email: 'grayss1994@gmail.com',
    phone: '+90 531 253 96 81',
    availabilityText: 'Available for AI & Full-Stack Roles',
    resumeUrl: '/resume.pdf',
    statsJson: [
      { label: 'Production AI & Web Systems', value: '15+' },
      { label: 'Model Inference Latency', value: '<15ms' },
      { label: 'Enterprise Consulting', value: 'BCG · CBRE · Skyscanner' },
      { label: 'Languages Spoken', value: '5' },
    ],
    footerLinksJson: [
      { id: '1', platform: 'linkedin', label: 'LinkedIn', url: 'https://linkedin.com' },
      { id: '2', platform: 'github', label: 'GitHub', url: 'https://github.com' },
      { id: '3', platform: 'telegram', label: 'Telegram', url: 'https://t.me' },
      { id: '4', platform: 'whatsapp', label: 'WhatsApp', url: 'https://wa.me' },
      { id: '5', platform: 'email', label: 'Email', url: 'mailto:grayss1994@gmail.com' },
    ],
    contactConfigJson: DEFAULT_CONTACT_CONFIG,
    aboutConfigJson: DEFAULT_ABOUT_CONFIG,
    sectionVisibilityJson: { hero: true, projects: true, skills: true, experience: true, contact: true },
    themeConfigJson: { glassBlur: 16, accentPreset: 'cyan' },
  },
  projects: [
  {
    "id": 1,
    "slug": "artec",
    "title": "Artec",
    "category": "Full-Stack",
    "status": "live",
    "year": 2024,
    "summary": "Arabic-first e-commerce platform with Neon PostgreSQL, Google Drive media sync, live gold/currency pricing, and WhatsApp checkout.",
    "architectureNotes": "### Architecture\n- React, TypeScript & Tailwind RTL storefront\n- Neon PostgreSQL serverless API + live market pricing",
    "metricsBadge": "Neon PostgreSQL · RTL",
    "techStack": [
      "React",
      "TypeScript",
      "Tailwind",
      "Neon",
      "Vercel"
    ],
    "thumbnailUrl": "/projects/artec.png",
    "liveUrl": "https://artec-k.vercel.app/",
    "repoUrl": "",
    "featured": true,
    "published": true,
    "sortOrder": 1
  },
  {
    "id": 2,
    "slug": "voltique",
    "title": "Voltique",
    "category": "Full-Stack",
    "status": "live",
    "year": 2024,
    "summary": "Global electronics and fashion storefront integrating Bolt AI product frames and multi-currency checkout.",
    "architectureNotes": "### Architecture\n- React & Tailwind modular storefront\n- Embedded Bolt AI product visualization frames",
    "metricsBadge": "Bolt AI · Commerce",
    "techStack": [
      "React",
      "TypeScript",
      "Tailwind",
      "Bolt AI"
    ],
    "thumbnailUrl": "/projects/voltique.png",
    "liveUrl": "https://voltique-bay.vercel.app/",
    "repoUrl": "",
    "featured": true,
    "published": true,
    "sortOrder": 2
  },
  {
    "id": 3,
    "slug": "nova-tech",
    "title": "Nova Tech",
    "category": "Full-Stack",
    "status": "live",
    "year": 2024,
    "summary": "AI-driven tech news portal with automated content synthesis and 3D glassmorphism interface.",
    "architectureNotes": "### Architecture\n- Automated AI news summarization pipeline\n- React, Three.js & Tailwind 3D glass UI",
    "metricsBadge": "AI Content · 3D UI",
    "techStack": [
      "React",
      "TypeScript",
      "Three.js",
      "Tailwind",
      "AI"
    ],
    "thumbnailUrl": "/projects/nova-tech.png",
    "liveUrl": "https://nova-tech-da.vercel.app/",
    "repoUrl": "",
    "featured": true,
    "published": true,
    "sortOrder": 3
  },
  {
    "id": 4,
    "slug": "distrovisor",
    "title": "DistroVisor",
    "category": "Full-Stack",
    "status": "live",
    "year": 2024,
    "summary": "Offensive security reference comparing 18 pentesting Linux distros, kill-chain toolkits, and OSCP/CEH tracks.",
    "architectureNotes": "### Architecture\n- Structured comparison across 18 pentesting distributions\n- Toolkits mapped by reconnaissance, exploitation & forensics",
    "metricsBadge": "18 Distros · Security",
    "techStack": [
      "TypeScript",
      "React",
      "Vite",
      "Tailwind"
    ],
    "thumbnailUrl": "/projects/distrovisor.png",
    "liveUrl": "https://distro-visor.vercel.app/",
    "repoUrl": "",
    "featured": false,
    "published": true,
    "sortOrder": 4
  },
  {
    "id": 10,
    "slug": "codenexus",
    "title": "CodeNexus",
    "category": "Full-Stack",
    "status": "live",
    "year": 2026,
    "summary": "Premium digital marketplace and engineering platform offering AI automation, full-stack web applications, and cybersecurity solutions with real-time telemetry and Stripe payments.",
    "architectureNotes": "Next.js App Router with React 19, Tailwind CSS v4 frosted glass UI, interactive particle canvas, AI assistant, and Stripe checkout integration.",
    "metricsBadge": "Full-Stack SaaS & Marketplace",
    "techStack": [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "PostgreSQL",
      "Stripe"
    ],
    "thumbnailUrl": "",
    "liveUrl": "https://codenexus-da.vercel.app/",
    "repoUrl": "https://github.com",
    "featured": true,
    "published": true,
    "sortOrder": 4
  },
  {
    "id": 5,
    "slug": "contextual-prompt-bi",
    "title": "Contextual Prompt & BI Framework",
    "category": "Prompt Engineering",
    "status": "live",
    "year": 2025,
    "summary": "Enterprise prompt architectures and contextual grounding pipelines for structured data extraction and executive BI synthesis.",
    "architectureNotes": "### Prompt Architecture\n- Schema-constrained prompt templates with iterative accuracy verification\n- Automated report drafting and analytical QA guardrails",
    "metricsBadge": "Contextual AI · GenAI",
    "techStack": [
      "Prompt Engineering",
      "Contextual AI",
      "Generative AI",
      "NLP",
      "Python"
    ],
    "thumbnailUrl": "",
    "liveUrl": "",
    "repoUrl": "",
    "featured": false,
    "published": true,
    "sortOrder": 5
  },
  {
    "id": 6,
    "slug": "genai-crm-automation",
    "title": "GenAI CRM & Workflow Automation",
    "category": "Prompt Engineering",
    "status": "live",
    "year": 2025,
    "summary": "Prompt-driven AI automation inside Salesforce and HubSpot workflows for lead scoring and lifecycle reporting.",
    "architectureNotes": "### Automation Workflow\n- Repeatable data extraction & qualification prompts integrated into Salesforce and HubSpot\n- Automated customer lifecycle analytics and lead prioritization",
    "metricsBadge": "Salesforce & HubSpot AI",
    "techStack": [
      "Generative AI",
      "Prompt Frameworks",
      "Salesforce",
      "HubSpot",
      "CRM Automation"
    ],
    "thumbnailUrl": "",
    "liveUrl": "",
    "repoUrl": "",
    "featured": false,
    "published": true,
    "sortOrder": 6
  },
  {
    "id": 7,
    "slug": "bcg-market-analytics",
    "title": "BCG — Strategic Market & Predictive Analytics",
    "category": "Data Analysis",
    "status": "live",
    "year": 2024,
    "summary": "Consulting engagement for Boston Consulting Group (bcg.com): automated Python pipelines and predictive models on large market datasets.",
    "architectureNotes": "### Engagement Highlights\n- Built Python (Pandas, NumPy) cleaning and transformation pipelines\n- Applied statistical modeling & predictive analytics for executive strategy dashboards",
    "metricsBadge": "BCG Consulting · Python",
    "techStack": [
      "Python",
      "Pandas",
      "NumPy",
      "Predictive Analytics",
      "Statistical Modeling"
    ],
    "thumbnailUrl": "",
    "liveUrl": "",
    "repoUrl": "",
    "featured": false,
    "published": true,
    "sortOrder": 7
  },
  {
    "id": 8,
    "slug": "cbre-real-estate-analytics",
    "title": "CBRE — Global Real Estate Portfolio Analytics",
    "category": "Data Analysis",
    "status": "live",
    "year": 2024,
    "summary": "Real estate analytics engagement for CBRE (cbre.com): analyzed retail rent trends, occupancy rates, and portfolio pricing patterns.",
    "architectureNotes": "### Engagement Highlights\n- Evaluated global portfolio rent and occupancy datasets for revenue optimization\n- Automated repeatable market intelligence reporting workflows",
    "metricsBadge": "CBRE · Market Intel",
    "techStack": [
      "SQL",
      "Python",
      "Pandas",
      "Data Visualization",
      "Portfolio Analytics"
    ],
    "thumbnailUrl": "",
    "liveUrl": "",
    "repoUrl": "",
    "featured": false,
    "published": true,
    "sortOrder": 8
  },
  {
    "id": 9,
    "slug": "skyscanner-travel-forecasting",
    "title": "Skyscanner — Travel Demand & Pricing Forecasting",
    "category": "Data Analysis",
    "status": "live",
    "year": 2024,
    "summary": "Travel intelligence project for Skyscanner (skyscanner.com): ML feature engineering to forecast seasonal demand and fare trends.",
    "architectureNotes": "### Engagement Highlights\n- Engineered temporal and route features to forecast demand fluctuations\n- Designed visual insights supporting pricing positioning and UX decisions",
    "metricsBadge": "Skyscanner · ML Forecast",
    "techStack": [
      "Machine Learning",
      "Feature Engineering",
      "Python",
      "SQL",
      "A/B Testing"
    ],
    "thumbnailUrl": "",
    "liveUrl": "",
    "repoUrl": "",
    "featured": false,
    "published": true,
    "sortOrder": 9
  }
],
  experiences: [
  {
    "id": 1,
    "type": "work",
    "title": "Full Stack Developer & AI Specialist (Freelance & Consulting)",
    "organization": "Independent · BCG, CBRE & Skyscanner Engagements",
    "location": "Istanbul, Turkey",
    "period": "Jan 2025 — Present",
    "highlights": [
      "Build full-stack TypeScript/React web apps and AI analytics dashboards.",
      "Delivered predictive analytics and Python/SQL pipelines for BCG, CBRE, and Skyscanner.",
      "Design prompt & contextual AI workflows for business intelligence and CRM automation."
    ],
    "sortOrder": 1
  },
  {
    "id": 2,
    "type": "work",
    "title": "Sales Manager — German & English Departments",
    "organization": "Elif Inshaat Real Estate",
    "location": "Istanbul, Turkey",
    "period": "2022 — 2024",
    "highlights": [
      "Exceeded targets by 15% and grew German-market revenue by 25%.",
      "Analyzed Salesforce, HubSpot & Zoho CRM data to raise lead follow-up by 35% and shorten sales cycles by 20%."
    ],
    "sortOrder": 2
  },
  {
    "id": 3,
    "type": "work",
    "title": "Conversion & Retention Specialist",
    "organization": "Arena Finance",
    "location": "Istanbul, Turkey",
    "period": "2020 — 2021",
    "highlights": [
      "Converted 200+ qualified leads monthly via CRM behavioral analytics.",
      "Reached 85% client retention and +30% user growth through A/B testing frameworks."
    ],
    "sortOrder": 3
  },
  {
    "id": 4,
    "type": "work",
    "title": "Conversion Agent",
    "organization": "L-QIF Limited Qualified Investor Fund",
    "location": "Remote",
    "period": "2018 — 2019",
    "highlights": [
      "Converted 50–75 investor leads monthly using profile segmentation and market analysis."
    ],
    "sortOrder": 4
  },
  {
    "id": 5,
    "type": "certification",
    "title": "AI Specialist & Frontend Web Development Certificates",
    "organization": "No Limits Academy",
    "location": "2025",
    "period": "2025",
    "highlights": [
      "Specialized in Generative AI, Prompt & Contextual Engineering, Machine Learning, and React/TypeScript."
    ],
    "sortOrder": 5
  },
  {
    "id": 6,
    "type": "education",
    "title": "Cybersecurity Specialist Program (In Progress) & Higher Education",
    "organization": "Security Fundamentals · Nuclear Physics & English Literature",
    "location": "Expected 2026",
    "period": "In Progress — 2026",
    "highlights": [
      "Vulnerability assessment, ethical hacking concepts & secure coding practices.",
      "Higher education studies in Nuclear Physics (2 yrs) & English Literature (2 yrs); TOEFL & German B1."
    ],
    "sortOrder": 6
  }
],
  skills: [
  {
    "id": 1,
    "category": "Data Analysis & AI",
    "name": "Python (Pandas & NumPy)",
    "proficiency": 95,
    "sortOrder": 1
  },
  {
    "id": 2,
    "category": "Data Analysis & AI",
    "name": "Prompt & Contextual Engineering",
    "proficiency": 96,
    "sortOrder": 2
  },
  {
    "id": 3,
    "category": "Data Analysis & AI",
    "name": "Machine Learning & Predictive Analytics",
    "proficiency": 92,
    "sortOrder": 3
  },
  {
    "id": 4,
    "category": "Data Analysis & AI",
    "name": "SQL, Statistical Modeling & NLP",
    "proficiency": 93,
    "sortOrder": 4
  },
  {
    "id": 5,
    "category": "Full-Stack Development",
    "name": "TypeScript & JavaScript",
    "proficiency": 94,
    "sortOrder": 5
  },
  {
    "id": 6,
    "category": "Full-Stack Development",
    "name": "React.js & Tailwind CSS",
    "proficiency": 95,
    "sortOrder": 6
  },
  {
    "id": 7,
    "category": "Full-Stack Development",
    "name": "Node.js, Express.js & REST APIs",
    "proficiency": 90,
    "sortOrder": 7
  },
  {
    "id": 8,
    "category": "CRM & Business Intelligence",
    "name": "Salesforce, HubSpot & Zoho CRM",
    "proficiency": 94,
    "sortOrder": 8
  },
  {
    "id": 9,
    "category": "CRM & Business Intelligence",
    "name": "GenAI CRM & Lifecycle Analytics",
    "proficiency": 93,
    "sortOrder": 9
  },
  {
    "id": 10,
    "category": "Cybersecurity",
    "name": "Vulnerability Assessment & Secure Coding",
    "proficiency": 85,
    "sortOrder": 10
  }
],
};
