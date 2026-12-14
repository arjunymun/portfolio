import { ImageResponse } from "next/og";

import { site } from "@/lib/site";

export const alt = site.seo.title;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          height: "100%",
          width: "100%",
          background:
            "linear-gradient(135deg, #070a12 0%, #0b1324 58%, #0e1a30 100%)",
          color: "#f1f5f9",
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
            border: "1px solid rgba(148, 163, 184, 0.22)",
            background: "rgba(13, 19, 34, 0.88)",
            padding: "48px",
            position: "relative",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              fontSize: 22,
              color: "#38bdf8",
            }}
          >
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: 999,
                background: "#2dd4bf",
              }}
            />
            <div>Software Development · AI Automation · Data Analytics</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div
              style={{
                fontSize: 74,
                lineHeight: 1.02,
                fontWeight: 600,
                letterSpacing: "-0.025em",
                color: "#f1f5f9",
              }}
            >
              Arjun Yadav
            </div>
            <div
              style={{
                fontSize: 30,
                lineHeight: 1.32,
                maxWidth: "920px",
                color: "#94a3b8",
              }}
            >
              Full-stack web products, verified AI pipelines, and data-driven
              operator systems built from architecture to UI.
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              paddingTop: "24px",
              borderTop: "1px solid rgba(148, 163, 184, 0.18)",
              fontSize: 22,
              color: "#94a3b8",
            }}
          >
            <div>Featuring Sideout &amp; DraftLens</div>
            <div style={{ color: "#2dd4bf", fontWeight: 500 }}>
              linkedin.com/in/arjunyadav-dev · arjuny@mun.ca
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
