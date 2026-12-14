export interface CtaLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface HeroContent {
  eyebrow: string;
  title: string;
  intro: string;
  summary: string;
  highlights: Array<{
    label: string;
    value: string;
  }>;
  primaryCta: CtaLink;
  secondaryCta: CtaLink;
  preview: {
    label: string;
    title: string;
    description: string;
    bullets: string[];
    badge: string;
    imageSrc: string;
    imageAlt: string;
    imageWidth: number;
    imageHeight: number;
  };
}

export interface ProofItem {
  label: string;
  value: string;
  description: string;
}

export interface CapabilityGroup {
  title: string;
  summary: string;
  items: string[];
}

export interface ExperienceItem {
  period: string;
  title: string;
  org: string;
  summary: string;
  bullets: string[];
}

export interface ProjectLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface ProjectScreenshot {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption: string;
}

export interface ProjectOutcome {
  label: string;
  value: string;
  detail: string;
}

export interface ExecutiveProof {
  label: string;
  value: string;
  detail: string;
}

export interface ProjectSummary {
  slug: string;
  title: string;
  kicker: string;
  summary: string;
  role: string;
  year: string;
  status: string;
  stack: string[];
  takeaway: string;
  featured?: boolean;
  detailPage?: boolean;
  image?: ProjectScreenshot;
  links: ProjectLink[];
}

export interface ProjectCaseStudy extends ProjectSummary {
  executiveSummary: ExecutiveProof[];
  problem: string;
  audience: string;
  challenge: string;
  solutionSummary: string;
  workflow: string[];
  architecture: Array<{
    title: string;
    detail: string;
  }>;
  outcomes: ProjectOutcome[];
  lessons: string[];
  buildNotes: string[];
  screenshots: ProjectScreenshot[];
  availabilityNote?: string;
  screenshotIntro?: string;
  closingHeading?: string;
  closingCopy?: string;
}

export interface CinemaProof {
  label: string;
  value: string;
  detail: string;
}

export interface UniverseNode {
  label: string;
  detail: string;
  tone: "teal" | "amber" | "rose" | "violet" | "steel";
}

export const hero: HeroContent = {
  eyebrow: "Portfolio",
  title: "I build thoughtful web products with strong frontend craft.",
  intro:
    "I'm Arjun Yadav, a full-stack developer with a bachelor's in computer science from Memorial University of Newfoundland.",
  summary:
    "My strongest work right now spans two different lanes: trust-first AI workflows like DraftLens and real-world operations software like Sideout. I care about typed systems, calm interfaces, and product stories that feel believable under scrutiny.",
  highlights: [
    {
      label: "Current focus",
      value: "Flagship-quality product systems",
    },
    {
      label: "Core stack",
      value: "Next.js, TypeScript, Supabase",
    },
    {
      label: "Range",
      value: "AI workflows and commercial operations software",
    },
  ],
  primaryCta: {
    label: "View flagship projects",
    href: "/#work",
  },
  secondaryCta: {
    label: "Browse GitHub",
    href: "https://github.com/arjunymun",
    external: true,
  },
  preview: {
    label: "Lead flagship",
    title: "Sideout",
    description:
      "A premium operator-grade pickleball club OS shaped by a real family-run venue in Dehradun, with guest browsing, bookings, memberships, packs, credits, offers, and operator retention workflows in one system.",
    bullets: [
      "Public marketing, customer routes, and admin/operator surfaces in one Next.js codebase",
      "India-first pricing, wallet value, memberships, and offers shaped around repeat play",
      "Supabase runtime with Stripe and WhatsApp-ready scaffolding for a believable live business system",
    ],
    badge: "Live multi-surface product",
    imageSrc: "/projects/sideout-landing.png",
    imageAlt: "Sideout landing page with premium venue positioning and repeat-play metrics",
    imageWidth: 1280,
    imageHeight: 5960,
  },
};

export const proofItems: ProofItem[] = [
  {
    label: "Product range",
    value: "AI workflow to venue OS",
    description:
      "The portfolio now shows both intelligent document products and real-world commerce and operations software.",
  },
  {
    label: "Frontend discipline",
    value: "Editorial UI with product fidelity",
    description:
      "I care about interfaces that feel intentional, readable, and convincing before they try to impress.",
  },
  {
    label: "System design",
    value: "Storefront to admin console",
    description:
      "I like builds where marketing, customer, and operator surfaces share one clear domain model.",
  },
  {
    label: "Current focus",
    value: "Work that holds up in review",
    description:
      "The goal is not just shipping code, but shipping projects that stand up to real product questions.",
  },
];

export const cinemaHero = {
  eyebrow: "Full-stack product cinema",
  title: "I turn product ideas into systems you can feel.",
  intro:
    "Arjun Yadav is a Memorial University CS graduate building full-stack web products, AI automation pipelines, and data analytics systems.",
  signal:
    "Sideout + DraftLens are the proof: a multi-surface venue OS and a verified AI document pipeline.",
  chips: [
    "Next.js 16",
    "TypeScript",
    "Python",
    "FastAPI",
    "Supabase",
    "pgvector",
  ],
};

export const cinemaProof: CinemaProof[] = [
  {
    label: "Live scope",
    value: "3 product surfaces",
    detail: "Sideout covers public marketing, customer flows, and operator workflows.",
  },
  {
    label: "Business logic",
    value: "Wallet ledger to retention",
    detail: "Venue value is modeled through packs, memberships, offers, wallet credits, and approvals.",
  },
  {
    label: "AI workflow",
    value: "Ingest to verified report",
    detail: "DraftLens turns documents into schema-validated reports, citation confidence signals, and targeted rewrites.",
  },
  {
    label: "Backend posture",
    value: "APIs, retrieval, evals",
    detail: "Both flagships are shaped around persistence, schema validation, deterministic fallback, and deployment constraints.",
  },
  {
    label: "Frontend craft",
    value: "Editorial UI",
    detail: "The portfolio itself is built as a typed product surface, not a pile of paragraphs.",
  },
  {
    label: "Career target",
    value: "Software, AI & analytics",
    detail: "Open to software engineering, AI automation, and data analytics roles.",
  },
];

export const universeNodes: UniverseNode[] = [
  {
    label: "Sideout",
    detail: "Venue OS",
    tone: "teal",
  },
  {
    label: "DraftLens",
    detail: "AI verification pipeline",
    tone: "violet",
  },
  {
    label: "Commerce",
    detail: "Stripe, wallet ledger, packs",
    tone: "amber",
  },
  {
    label: "Data",
    detail: "PostgreSQL, pgvector, SQL",
    tone: "steel",
  },
  {
    label: "Trust",
    detail: "20-case evals, fallback, privacy",
    tone: "rose",
  },
  {
    label: "Interface",
    detail: "Product-grade frontends",
    tone: "teal",
  },
];

export const capabilityGroups: CapabilityGroup[] = [
  {
    title: "Software development",
    summary:
      "Full-stack web systems built from typed React and Next.js interfaces down to PostgreSQL schemas, auth, and commerce flows.",
    items: [
      "Next.js App Router",
      "TypeScript",
      "React",
      "Supabase auth & RLS",
      "PostgreSQL schema design",
      "Stripe & PWA commerce systems",
    ],
  },
  {
    title: "AI automation & pipelines",
    summary:
      "Verified LLM workflows engineered around structured schemas, semantic retrieval, external checks, and repeatable evaluation.",
    items: [
      "OpenAI Responses API",
      "Python FastAPI services",
      "pgvector semantic retrieval",
      "Crossref & OpenAlex verification",
      "Structured 20-case eval suites",
      "Deterministic fallback design",
    ],
  },
  {
    title: "Data analytics & product systems",
    summary:
      "Turning relational domain models and user activity into retention metrics, operator intelligence, and clear technical writing.",
    items: [
      "SQL modeling & retention metrics",
      "Power BI & Tableau dashboards",
      "Python data workflows",
      "Operator intelligence surfaces",
      "Case-study & technical writing",
    ],
  },
];

export const experience: ExperienceItem[] = [
  {
    period: "2026",
    title: "Built Sideout",
    org: "Independent product project",
    summary:
      "Turned a real family-run pickleball venue in Dehradun into a multi-surface venue operating system with public marketing, customer wallet ledger flows, and operator retention analytics.",
    bullets: [
      "Modeled bookings, packs, memberships, wallet credits, offers, and operator workflows around repeat play instead of treating the venue like a generic scheduler.",
      "Built customer and admin surfaces that share one PostgreSQL and Supabase domain model, pairing commerce flows with operator retention visibility.",
      "Used the project to demonstrate range across full-stack software engineering, payment/messaging scaffolding, and operational analytics.",
    ],
  },
  {
    period: "2026",
    title: "Built DraftLens",
    org: "Independent AI pipeline project",
    summary:
      "Engineered an AI document analysis and citation verification pipeline with Python FastAPI, OpenAI Responses API, pgvector retrieval, Crossref/OpenAlex lookups, and a 20-case evaluation suite.",
    bullets: [
      "Replaced ad-hoc prompting with schema-validated extraction, bibliographic verification, and explicit citation confidence states.",
      "Added deterministic fallback logic and a seeded demo workspace so the interface stays reviewable without paid API dependencies.",
      "Automated regression checks across 20 evaluation cases to verify structured output quality and citation signal boundaries.",
    ],
  },
  {
    period: "2026",
    title: "Reframed this portfolio",
    org: "Personal brand and frontend system work",
    summary:
      "Rebuilt the site around stronger writing, clearer proof, a real content model, and a more career-useful presentation of projects.",
    bullets: [
      "Replaced placeholder copy with stronger project storytelling and clearer proof.",
      "Added project detail routing, social metadata, and reusable content types.",
      "Focused on calmer motion, stronger first-fold readability, and more convincing work presentation.",
    ],
  },
  {
    period: "2024 to now",
    title: "Self-directed engineering practice",
    org: "Coursework, experiments, and personal builds",
    summary:
      "The through-line in my work has been using personal builds to strengthen core engineering habits and turn ideas into better-finished products.",
    bullets: [
      "Kept iterating on JavaScript and TypeScript side projects while improving Git and deployment workflows.",
      "Used smaller experiments to build confidence before tackling larger product-shaped apps.",
      "Treat personal work as a proving ground for stronger frontend, backend, and communication skills.",
    ],
  },
];

const sideoutLanding: ProjectScreenshot = {
  src: "/projects/sideout-landing.png",
  alt: "Sideout landing page with premium venue positioning and repeat-play metrics",
  width: 1280,
  height: 5960,
  caption:
    "The landing page frames Sideout as a premium venue system, not a generic sports-tech dashboard.",
};

const sideoutCustomerDashboard: ProjectScreenshot = {
  src: "/projects/sideout-customer-dashboard.png",
  alt: "Sideout customer dashboard with booking cards, wallet value, and active products",
  width: 1280,
  height: 3890,
  caption:
    "The customer surface makes booking rules, wallet value, and repeat-play incentives legible at first glance.",
};

const sideoutWallet: ProjectScreenshot = {
  src: "/projects/sideout-wallet.png",
  alt: "Sideout wallet page with credits, pack balance, and membership value",
  width: 1280,
  height: 1951,
  caption:
    "The wallet page treats credits, packs, and memberships as core product behavior rather than a payment receipt screen.",
};

const sideoutAdminDashboard: ProjectScreenshot = {
  src: "/projects/sideout-admin-dashboard.png",
  alt: "Sideout operator dashboard with request queue, schedule control, occupancy, and retention metrics",
  width: 1280,
  height: 4604,
  caption:
    "The operator dashboard brings queue management, occupancy, and retention signals into one operating surface.",
};

const sideoutAdminCustomers: ProjectScreenshot = {
  src: "/projects/sideout-admin-customers.png",
  alt: "Sideout admin customers view with notes, credits, inactivity, and manual retention actions",
  width: 1280,
  height: 3182,
  caption:
    "Customer intelligence keeps notes, inactivity, credits, and communication actions close to the operator workflow.",
};

const draftLensLanding: ProjectScreenshot = {
  src: "/projects/draftlens-landing.png",
  alt: "DraftLens landing page positioning the AI document analysis and citation verification pipeline",
  width: 1440,
  height: 1600,
  caption:
    "The landing surface frames DraftLens around structured verification and explicit confidence boundaries rather than vague AI claims.",
};

const draftLensDashboard: ProjectScreenshot = {
  src: "/projects/draftlens-dashboard.png",
  alt: "DraftLens demo workspace showing document intake, pipeline runs, and saved report history",
  width: 1440,
  height: 1700,
  caption:
    "The workspace exposes document ingestion, report history, and a seeded demo path when external APIs are unavailable.",
};

const draftLensReport: ProjectScreenshot = {
  src: "/projects/draftlens-report.png",
  alt: "DraftLens structured analysis report with schema-validated scoring and Crossref/OpenAlex citation confidence",
  width: 1440,
  height: 2200,
  caption:
    "The report view turns schema-validated extraction and Crossref/OpenAlex lookups into inspectable confidence states.",
};

export const projects: ProjectSummary[] = [
  {
    slug: "sideout",
    title: "Sideout",
    kicker: "Operator-grade venue OS",
    summary:
      "A multi-surface pickleball club operating system shaped by a real family-run venue in Dehradun — uniting public booking, a wallet and pack ledger, memberships, offers, and operator retention analytics in one typed system.",
    role: "Product architecture, full-stack engineering, and data modeling",
    year: "2026",
    status: "Primary flagship case study",
    stack: ["Next.js 16", "TypeScript", "Supabase", "Stripe", "PWA"],
    takeaway:
      "The strongest part of Sideout is that it models the business behind a venue: a unified wallet ledger, booking rules, operator approvals, and retention analytics in one system.",
    featured: true,
    detailPage: true,
    image: sideoutLanding,
    links: [
      { label: "Read case study", href: "/projects/sideout" },
      {
        label: "Visit live product",
        href: "https://pickleball-xi.vercel.app/",
        external: true,
      },
      {
        label: "View repo",
        href: "https://github.com/arjunymun/Pickleball",
        external: true,
      },
    ],
  },
  {
    slug: "draftlens",
    title: "DraftLens",
    kicker: "AI document & citation pipeline",
    summary:
      "An AI document analysis and citation verification pipeline built with Python FastAPI, OpenAI Responses API, pgvector, Crossref/OpenAlex lookups, and a 20-case evaluation suite — turning unstructured documents into schema-validated reports with explicit confidence states.",
    role: "AI pipeline architecture, backend APIs, evals, and full-stack interface",
    year: "2026",
    status: "Secondary engineering case study",
    stack: [
      "Python",
      "FastAPI",
      "OpenAI Responses API",
      "pgvector",
      "Crossref / OpenAlex",
      "Next.js",
      "TypeScript",
    ],
    takeaway:
      "DraftLens is engineered around verification and repeatability: structured extraction, external bibliographic checks, pgvector retrieval, and 20-case evals rather than an unverified prompt wrapper.",
    featured: true,
    detailPage: true,
    image: draftLensLanding,
    links: [
      { label: "Read case study", href: "/projects/draftlens" },
      {
        label: "Visit live product",
        href: "https://essay-feedback-app.vercel.app/",
        external: true,
      },
      {
        label: "View repo",
        href: "https://github.com/arjunymun/essay-feedback-app",
        external: true,
      },
    ],
  },
  {
    slug: "portfolio-system",
    title: "Editorial portfolio system",
    kicker: "Personal site as product surface",
    summary:
      "This site is deliberately treated like a product: typed content modules, stronger metadata, editorial layout decisions, and project storytelling that reads clearly for recruiters and collaborators.",
    role: "Content modeling, UI direction, and implementation",
    year: "2026",
    status: "Live portfolio refresh",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Framer Motion"],
    takeaway:
      "I wanted the portfolio itself to prove judgment in writing, layout, and system design instead of just listing technologies.",
    links: [
      {
        label: "View repo",
        href: "https://github.com/arjunymun/portfolio",
        external: true,
      },
    ],
  },
  {
    slug: "github-shelf",
    title: "GitHub project shelf",
    kicker: "Smaller experiments and coursework",
    summary:
      "A collection of smaller builds, experiments, and in-progress ideas that helped me build momentum toward stronger end-to-end product work.",
    role: "Ongoing self-directed learning",
    year: "2024 to now",
    status: "Active archive",
    stack: ["JavaScript", "Node.js", "Git", "TypeScript"],
    takeaway:
      "Not every repo deserves a full case study, but the archive shows steady iteration and growing ambition.",
    links: [
      {
        label: "Open GitHub profile",
        href: "https://github.com/arjunymun",
        external: true,
      },
    ],
  },
];

export const homepageFlagships = projects.filter((project) => project.featured);

export const caseStudies: ProjectCaseStudy[] = [
  {
    ...projects[0],
    executiveSummary: [
      {
        label: "Built",
        value: "A multi-surface venue operating system",
        detail:
          "Public storefront, booking flows, a wallet and pack ledger, memberships, offers, and operator retention analytics live in one system.",
      },
      {
        label: "Technical surface",
        value: "Next.js 16, TypeScript, Supabase, Stripe, PWA",
        detail:
          "Structured around auth, a shared relational domain model, commerce scaffolding, and installable customer behavior.",
      },
      {
        label: "Strongest proof",
        value: "It models the ledger and retention, not just slots",
        detail:
          "Repeat play, manual approvals, wallet credits, expiring packs, inactive customers, and operator nudges are core product behavior.",
      },
    ],
    problem:
      "Single-venue clubs do not just sell open court time. They manage a repeat-play ledger of packs, credits, memberships, manual booking exceptions, and player retention. A standalone court calendar could not reflect how a real venue operates.",
    audience:
      "Venue owners, front-desk operators, and regular players at a pickleball club where bookings, wallet credits, offers, and customer memory must stay consistent.",
    challenge:
      "The hard part was connecting storefront discovery, customer commerce flows, and operator retention analytics around one source of truth without collapsing into a generic dashboard or a shallow booking clone.",
    solutionSummary:
      "Sideout turns a real family-run venue in Dehradun into a multi-surface venue OS with public marketing, customer booking and wallet ledger flows, and an operator console for approvals, occupancy visibility, and retention actions.",
    workflow: [
      "Guests can browse availability, offers, and venue positioning before creating an account.",
      "After sign-in, customers move through live bookings, wallet credits, packs, memberships, and offer-led repeat-play flows.",
      "Some slots confirm instantly while others enter an operator review path, reflecting how real venue inventory behaves.",
      "Wallet value, packs, memberships, and offer redemptions shape how customers book and what value gets restored after cancellations.",
      "Operators manage queue approvals, schedule quality, at-risk customers, commercial nudges, and WhatsApp-ready communication flows from the admin side.",
    ],
    architecture: [
      {
        title: "Multi-surface App Router product",
        detail:
          "Next.js 16 App Router handles the public marketing site, customer shell, admin shell, and runtime APIs inside one codebase and one visual system.",
      },
      {
        title: "Supabase auth and venue model",
        detail:
          "Supabase powers phone-first customer auth, operator access, venue bootstrap data, and the shared runtime model behind courts, customers, bookings, and value products.",
      },
      {
        title: "Domain logic for repeat play",
        detail:
          "The product models bookings, mixed confirmation rules, wallet credits, packs, memberships, offers, and operator actions as one connected system instead of isolated features.",
      },
      {
        title: "Hybrid demo and live runtime",
        detail:
          "A demo-first runtime keeps the product reviewable on localhost while Supabase-backed flows can promote the same surfaces into a live venue configuration.",
      },
      {
        title: "Commerce scaffolding",
        detail:
          "Stripe Checkout and webhook routes are wired for pack purchases and recurring memberships, with the data model ready for real value products without overstating live production usage.",
      },
      {
        title: "Communication and installability",
        detail:
          "Twilio WhatsApp scaffolding and PWA support extend the product beyond booking screens into venue operations and repeat customer behavior.",
      },
    ],
    outcomes: [
      {
        label: "Three product surfaces",
        value: "Marketing, customer, operator",
        detail:
          "Sideout reads like one coherent system across public positioning, customer value flows, and operator decision-making.",
      },
      {
        label: "Commerce logic",
        value: "Packs, memberships, credits",
        detail:
          "The product models how a venue actually drives repeat play instead of stopping at court availability and one-off checkout.",
      },
      {
        label: "Retention layer",
        value: "At-risk players and offer response",
        detail:
          "Operators can see expiring value, inactive players, notes, and targeted nudges instead of relying on a generic schedule view alone.",
      },
      {
        label: "Runtime credibility",
        value: "Demo-first with live posture",
        detail:
          "The app stays reviewable without setup but also has the schema, auth, and API shape needed to promote into a live venue runtime.",
      },
    ],
    lessons: [
      "A physical-business product becomes much more convincing when the booking flow, value system, and operator actions all reinforce the same business story.",
      "What made Sideout feel ambitious was not more screens by themselves, but making those screens share one believable operating model.",
      "Retention logic can be a first-class product surface without sounding like a growth hack if the UX stays grounded in real customer behavior.",
      "A second flagship project should not just repeat the first one. Sideout matters because it proves range beyond DraftLens into commerce and operations software.",
    ],
    buildNotes: [
      "The live app currently exposes public marketing, customer routes, and admin routes through one shared product system.",
      "Stripe is wired as product-ready commerce scaffolding for packs and memberships, without claiming more than the current integration supports.",
      "WhatsApp/Twilio flows are scaffolded so communication history and template-driven nudges belong inside the operator workflow.",
      "The app is India-first in pricing and timezone assumptions, which helps the product feel shaped around a real venue instead of a generic international starter.",
    ],
    screenshots: [
      sideoutLanding,
      sideoutCustomerDashboard,
      sideoutWallet,
      sideoutAdminDashboard,
      sideoutAdminCustomers,
    ],
    availabilityNote:
      "The live marketing, customer, and operator surfaces are public, so this case study can point to a working product instead of relying only on static mockups.",
    screenshotIntro:
      "I wanted the case study to show the system where the product stakes are easiest to judge: the storefront, the customer value layer, and the operator workflows behind repeat play.",
    closingHeading:
      "Sideout shows the commercial and operational range I want my portfolio to have.",
    closingCopy:
      "It proves I can build beyond AI tooling into multi-surface software shaped by a real business, real pricing logic, and real customer behavior.",
  },
  {
    ...projects[1],
    executiveSummary: [
      {
        label: "Built",
        value: "An AI document & citation verification pipeline",
        detail:
          "Document parsing, semantic retrieval, schema-validated analysis, bibliographic confidence checks, and 20-case evaluation work as one pipeline.",
      },
      {
        label: "Technical surface",
        value: "Python FastAPI, OpenAI Responses API, pgvector, Next.js",
        detail:
          "Combines FastAPI orchestration, pgvector retrieval, Crossref/OpenAlex verification, deterministic fallback, and a typed TypeScript frontend.",
      },
      {
        label: "Strongest proof",
        value: "Verified outputs instead of an unguarded wrapper",
        detail:
          "Every run produces schema-validated diagnostics, explicit citation confidence states, and regression-tested behavior across 20 eval cases.",
      },
    ],
    problem:
      "Generic LLM wrappers return fluent prose without structural guarantees, hallucinate or rubber-stamp bibliographic references, and break silently when prompts or external models drift. Reviewing long-form documents reliably requires verifiable structure and honest uncertainty.",
    audience:
      "Reviewers, researchers, and writers who need structured document diagnostics, traceable citation verification signals, and repeatable pipeline behavior under real constraints.",
    challenge:
      "The core engineering challenge was reliability across unreliable dependencies: extracting clean text and reference blocks from DOCX/PDF files, enforcing strict output schemas, surfacing Crossref and OpenAlex lookup uncertainty honestly, and keeping the pipeline testable with deterministic fallback and automated evals.",
    solutionSummary:
      "DraftLens pairs a Python FastAPI pipeline (OpenAI Responses API, pgvector retrieval, Crossref/OpenAlex verification, and a 20-case eval suite) with a Next.js and Supabase workspace that turns raw documents into auditable reports.",
    workflow: [
      "A DOCX or text-based PDF is ingested and normalized into structured document sections and extracted bibliographic references.",
      "Relevant rubric criteria and document passages are indexed and retrieved via pgvector to ground analysis in specific evidence.",
      "The Python FastAPI service calls the OpenAI Responses API with strict JSON schema validation—or routes to deterministic fallback logic when offline—to produce scored diagnostics and priority fixes.",
      "Extracted citations are checked against Crossref and OpenAlex metadata APIs and classified into matched, possible-match, not-found, or malformed confidence states.",
      "Source files are deleted after processing completes, while structured reports and targeted passage rewrites persist to the user workspace and are regression-checked against a 20-case eval suite.",
    ],
    architecture: [
      {
        title: "Python FastAPI orchestration",
        detail:
          "A dedicated FastAPI service handles document parsing, chunking, pipeline orchestration, schema validation, and deterministic fallback execution.",
      },
      {
        title: "OpenAI Responses API & structured outputs",
        detail:
          "Analysis runs through the OpenAI Responses API with typed schemas so downstream UI and persistence layers receive predictable fields rather than raw markdown blobs.",
      },
      {
        title: "pgvector semantic retrieval",
        detail:
          "PostgreSQL with pgvector indexes document chunks and rubric context to anchor diagnostic feedback and passage-level rewrites in retrieved text.",
      },
      {
        title: "Crossref & OpenAlex citation verifier",
        detail:
          "External bibliographic lookups resolve DOIs, titles, and author metadata into explicit confidence tiers (matched, possible-match, not-found, malformed) rather than false binary claims.",
      },
      {
        title: "20-case evaluation suite",
        detail:
          "A structured 20-case eval harness validates schema adherence, citation classification boundaries, and fallback behavior across edge-case inputs.",
      },
      {
        title: "Privacy-first persistence & Next.js UI",
        detail:
          "Supabase stores authenticated report history while deleting uploaded source files post-analysis, paired with a Next.js TypeScript workspace and seeded demo mode.",
      },
    ],
    outcomes: [
      {
        label: "Pipeline architecture",
        value: "Ingest to verified report",
        detail:
          "Connects document parsing, pgvector retrieval, FastAPI orchestration, external citation APIs, and persistent report history in one workflow.",
      },
      {
        label: "Evaluation discipline",
        value: "20-case automated eval suite",
        detail:
          "Tests structured extraction quality, confidence state handling, and edge-case stability rather than relying on manual spot checks.",
      },
      {
        label: "Resilience & fallback",
        value: "Deterministic fallback + seeded demo",
        detail:
          "The hosted demo workspace remains explorable and deterministic fallback keeps the pipeline inspectable without paid API keys.",
      },
      {
        label: "Privacy boundary",
        value: "Source files deleted post-run",
        detail:
          "Uploaded documents are removed after extraction and scoring complete, retaining only structured report metadata and short excerpts.",
      },
    ],
    lessons: [
      "AI reliability comes from boundaries around the model—schemas, retrieval, external lookups, and evals—rather than prompt wording alone.",
      "Exposing explicit confidence states (matched, possible match, not found, malformed) builds far more trust than pretending metadata APIs have 100% recall.",
      "A 20-case evaluation suite and deterministic fallback turn an LLM prototype into something reviewable under engineering scrutiny.",
      "Pairing DraftLens with Sideout demonstrates range across both AI automation pipelines and commercial full-stack operations software.",
    ],
    buildNotes: [
      "The hosted live URL serves the seeded demo workspace so reviewers can inspect report flows immediately without credentials.",
      "Pipeline architecture reflects the upgraded Python FastAPI, OpenAI Responses API, pgvector, and 20-case eval stack alongside the Next.js/Supabase web surface.",
      "DOCX and text-based PDFs are supported for reliable text and reference extraction without OCR noise.",
      "Citation verification reports confidence signals derived from Crossref and OpenAlex metadata, not absolute proof of source validity.",
    ],
    screenshots: [draftLensLanding, draftLensDashboard, draftLensReport],
    availabilityNote:
      "The hosted link runs the seeded demo workspace alongside the repository and screenshots; deterministic fallback runs when live API credentials are omitted.",
    screenshotIntro:
      "The visual surfaces show the pipeline from entry point to report inspection: system positioning, document intake workspace, and confidence-graded report output.",
    closingHeading:
      "DraftLens proves AI features can be engineered like verifiable systems.",
    closingCopy:
      "Where Sideout demonstrates multi-surface commerce and operator analytics, DraftLens demonstrates structured LLM orchestration, external verification, and evaluation discipline.",
  },
];

export function getCaseStudyBySlug(slug: string) {
  return caseStudies.find((project) => project.slug === slug);
}
