export interface ProductScreen {
  id: string;
  project: "sideout" | "draftlens";
  projectTitle: string;
  surface: string;
  description: string;
  src: string;
  srcSet: string;
  width: number;
  height: number;
  alt: string;
}

function screen(
  name: string,
  height: number,
  details: Omit<ProductScreen, "id" | "src" | "srcSet" | "width" | "height">,
): ProductScreen {
  return {
    id: name,
    src: `/studio/${name}.webp`,
    srcSet: `/studio/${name}-480.webp 480w, /studio/${name}-800.webp 800w, /studio/${name}.webp 1280w`,
    width: 1280,
    height,
    ...details,
  };
}

export const productScreens: ProductScreen[] = [
  screen("sideout-customer", 850, {
    project: "sideout",
    projectTitle: "Sideout",
    surface: "Customer app",
    description: "Booking rules, member value, and offers in one view.",
    alt: "Sideout customer app showing the booking experience, member profile, wallet balance, and access rules",
  }),
  screen("sideout-operator", 950, {
    project: "sideout",
    projectTitle: "Sideout",
    surface: "Operator console",
    description: "Approvals, occupancy, and retention for venue staff.",
    alt: "Sideout operator console with repeat-play rate, occupancy, and a live request queue with approve actions",
  }),
  screen("draftlens-report", 889, {
    project: "draftlens",
    projectTitle: "DraftLens",
    surface: "Analysis report",
    description: "Schema-validated scores and citation confidence.",
    alt: "DraftLens analysis report with an overall score, rubric scores, and source check counts",
  }),
  screen("sideout-wallet", 850, {
    project: "sideout",
    projectTitle: "Sideout",
    surface: "Wallet",
    description: "Credits, packs, and memberships as part of booking.",
    alt: "Sideout wallet showing credit balance, pack credits, and an active membership",
  }),
  screen("draftlens-dashboard", 889, {
    project: "draftlens",
    projectTitle: "DraftLens",
    surface: "Workspace",
    description: "Document intake with saved analysis history.",
    alt: "DraftLens workspace with document upload and previous analyses",
  }),
];

const showcaseOrder: Record<ProductScreen["project"], string[]> = {
  sideout: ["sideout-customer", "sideout-wallet", "sideout-operator"],
  draftlens: ["draftlens-report", "draftlens-dashboard"],
};

export function screensFor(project: ProductScreen["project"]) {
  const order = showcaseOrder[project];
  return productScreens
    .filter((item) => item.project === project)
    .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
}
