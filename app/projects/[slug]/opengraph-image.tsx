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

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          height: "100%",
          width: "100%",
          background: "#141517",
          color: "#ecede9",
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
            borderRadius: "24px",
            border: "1px solid #2a2c30",
            padding: "48px",
            background: "#1b1d1f",
          }}
        >
          <div
            style={{
              fontSize: 22,
              color: "#a6aaaf",
            }}
          >
            {project?.kicker ?? "Case study"}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div
              style={{
                fontSize: 70,
                lineHeight: 1.02,
                fontWeight: 600,
                letterSpacing: "-0.025em",
                color: "#ecede9",
              }}
            >
              {project?.title ?? "Project"}
            </div>
            <div
              style={{
                fontSize: 29,
                lineHeight: 1.32,
                maxWidth: "940px",
                color: "#a6aaaf",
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
              paddingTop: "24px",
              borderTop: "1px solid #2a2c30",
              fontSize: 22,
              color: "#a6aaaf",
            }}
          >
            <div>{project?.status ?? "Case study"}</div>
            <div style={{ color: "#ecede9", fontWeight: 500 }}>
              Arjun Yadav · arjuny@mun.ca
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
