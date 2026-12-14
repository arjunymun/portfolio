export interface NavItem {
  label: string;
  href: string;
  external?: boolean;
}

export interface SocialLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface ResumeLink {
  label: string;
  href: string;
  external: boolean;
  downloadName?: string;
}

export interface SiteConfig {
  name: string;
  shortName: string;
  url: string;
  role: string;
  location: string;
  availability: string;
  email: string;
  github: string;
  linkedin: string;
  description: string;
  resume: ResumeLink;
  navigation: NavItem[];
  socialLinks: SocialLink[];
  seo: {
    title: string;
    description: string;
    keywords: string[];
  };
}

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
  "https://portfolio-navy-three-96.vercel.app";
const configuredResumeUrl = process.env.NEXT_PUBLIC_RESUME_URL?.trim();
const resumeHref = configuredResumeUrl || "/resume.pdf";
const resumeIsExternal = /^https?:\/\//.test(resumeHref);

export const site: SiteConfig = {
  name: "Arjun Yadav",
  shortName: "Arjun",
  url: siteUrl,
  role: "Software Development · AI Automation · Data Analytics",
  location: "St. John's, Newfoundland and Labrador",
  availability:
    "Open to software engineering, AI automation, and data analytics roles.",
  email: "arjuny@mun.ca",
  github: "https://github.com/arjunymun",
  linkedin: "https://www.linkedin.com/in/arjunyadav-dev/",
  description:
    "Portfolio of Arjun Yadav — Software Development, AI Automation, and Data Analytics. Featuring Sideout (multi-surface venue operating system) and DraftLens (AI document analysis and citation verification pipeline).",
  resume: {
    label: "Download resume",
    href: resumeHref,
    external: resumeIsExternal,
    downloadName: resumeIsExternal ? undefined : "Arjun-Yadav-Resume.pdf",
  },
  navigation: [
    { label: "Work", href: "/#work" },
    { label: "Approach", href: "/#universe" },
    { label: "Writing", href: "/blog" },
    { label: "Contact", href: "/#contact" },
  ],
  socialLinks: [
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/arjunyadav-dev/",
      external: true,
    },
    { label: "GitHub", href: "https://github.com/arjunymun", external: true },
    { label: "Email", href: "mailto:arjuny@mun.ca", external: true },
    {
      label: "Sideout Live",
      href: "https://pickleball-xi.vercel.app/",
      external: true,
    },
  ],
  seo: {
    title: "Arjun Yadav | Software Development · AI Automation · Data Analytics",
    description:
      "Portfolio of Arjun Yadav, a Memorial University CS graduate building full-stack web products, AI automation pipelines, and data analytics systems — featuring Sideout and DraftLens.",
    keywords: [
      "Arjun Yadav",
      "software developer",
      "AI automation",
      "data analytics",
      "Next.js",
      "TypeScript",
      "Python",
      "FastAPI",
      "OpenAI Responses API",
      "pgvector",
      "SQL",
      "Power BI",
      "Sideout",
      "DraftLens",
    ],
  },
};
