import { getCaseStudyBySlug, type ProjectScreenshot } from "@/lib/content";

export interface ShowcaseView {
  label: string;
  image: ProjectScreenshot & { mobileSrcSet: string };
  detail: string;
  detailImage: string;
  detailLabel: string;
}

function preview(
  slug: string,
  source: string,
  name: string,
  height: number,
): ShowcaseView["image"] {
  const image = getCaseStudyBySlug(slug)?.screenshots.find((item) =>
    item.src.endsWith(source),
  );
  if (!image)
    throw new Error(`Missing portfolio screenshot: ${slug}/${source}`);
  return {
    ...image,
    src: `/studio/${name}.webp`,
    mobileSrcSet: `/studio/${name}-480.webp 480w, /studio/${name}-800.webp 800w`,
    width: 1280,
    height,
  };
}

export const studioViews: Record<string, ShowcaseView[]> = {
  sideout: [
    {
      label: "Customer",
      image: preview(
        "sideout",
        "sideout-customer-dashboard.png",
        "sideout-customer",
        850,
      ),
      detail:
        "Booking rules, member value, and access in one customer surface.",
      detailImage: "/studio/sideout-booking-rules.webp",
      detailLabel: "Booking rules",
    },
    {
      label: "Wallet",
      image: preview("sideout", "sideout-wallet.png", "sideout-wallet", 850),
      detail: "Credits, packs, and memberships belong to the booking model.",
      detailImage: "/studio/sideout-wallet-value.webp",
      detailLabel: "Wallet value",
    },
    {
      label: "Operator",
      image: preview(
        "sideout",
        "sideout-admin-dashboard.png",
        "sideout-operator",
        950,
      ),
      detail:
        "The other side of the product: approvals, scheduling, and retention.",
      detailImage: "/studio/sideout-approvals.webp",
      detailLabel: "Request approvals",
    },
  ],
  draftlens: [
    {
      label: "Dashboard",
      image: preview(
        "draftlens",
        "draftlens-dashboard.png",
        "draftlens-dashboard",
        889,
      ),
      detail:
        "Document ingestion pipeline with structured run history and a seeded demo workspace.",
      detailImage: "/studio/draftlens-upload.webp",
      detailLabel: "Document intake",
    },
    {
      label: "Report",
      image: preview(
        "draftlens",
        "draftlens-report.png",
        "draftlens-report",
        889,
      ),
      detail:
        "Schema-validated analysis and Crossref/OpenAlex citation confidence signals, not unverified prose.",
      detailImage: "/studio/draftlens-confidence.webp",
      detailLabel: "Citation confidence",
    },
  ],
};
