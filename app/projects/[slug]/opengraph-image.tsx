import { ImageResponse } from "next/og";

import { getCaseStudyBySlug } from "@/lib/content";

export const alt = "Project case study";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getCaseStudyBySlug(slug);
  const accent = slug === "sideout" ? "#1c7c68" : "#4b46b5";

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          height: "100%",
          width: "100%",
          background:
            "linear-gradient(135deg, #2b84b8 0%, #3d9ec9 55%, #84d2dc 100%)",
          color: "#14204f",
          padding: "48px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            borderRadius: "6px",
            border: "3px solid #14204f",
            background: "#f4f5f6",
            boxShadow: "12px 12px 0px #14204f",
            padding: "48px",
          }}
        >
          <div
            style={{
              fontSize: 22,
              fontWeight: 600,
              color: accent,
            }}
          >
            {project?.kicker ?? "Case study"}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div
              style={{
                fontSize: 74,
                lineHeight: 1.0,
                fontWeight: 800,
                letterSpacing: "-0.03em",
                color: "#14204f",
              }}
            >
              {project?.title ?? "Project"}
            </div>
            <div
              style={{
                fontSize: 28,
                lineHeight: 1.32,
                maxWidth: "940px",
                color: "#434e74",
              }}
            >
              {project?.summary ??
                "Product decisions, technical architecture, and interface craft."}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              paddingTop: "22px",
              borderTop: "2px solid #14204f",
              fontSize: 22,
              color: "#14204f",
              fontWeight: 600,
            }}
          >
            <div>{project?.status ?? "Case study"}</div>
            <div style={{ color: "#e0582b" }}>Arjun Yadav · arjuny@mun.ca</div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
