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
          background:
            "linear-gradient(135deg, #0e1115 0%, #14161a 52%, #171719 100%)",
          color: "#f4f4f5",
          padding: "54px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            width: "100%",
            borderRadius: "32px",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            padding: "46px",
            background:
              "linear-gradient(180deg, rgba(255, 255, 255, 0.04) 0%, rgba(255, 255, 255, 0) 24%), rgba(17, 19, 23, 0.88)",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              width: "100%",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: 22,
                textTransform: "uppercase",
                letterSpacing: "0.2em",
                color: "#ff7859",
                fontWeight: 600,
              }}
            >
              {project?.kicker ?? "Case study"}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <div
                style={{
                  display: "flex",
                  fontSize: 70,
                  lineHeight: 1.02,
                  fontWeight: 700,
                  color: "#f4f4f5",
                }}
              >
                {project?.title ?? "Project"}
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: 30,
                  lineHeight: 1.28,
                  maxWidth: "940px",
                  color: "#c5ced7",
                }}
              >
                {project?.summary ??
                  "A closer look at the product decisions, technical architecture, and interface work behind the build."}
              </div>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                paddingTop: "24px",
                borderTop: "1px solid rgba(255, 255, 255, 0.1)",
                fontSize: 23,
                color: "#c5ced7",
              }}
            >
              <div style={{ display: "flex" }}>
                {project?.status ?? "Case study"}
              </div>
              <div style={{ display: "flex", color: "#ff7859", fontWeight: 700 }}>
                arjunyadav-dev
              </div>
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
