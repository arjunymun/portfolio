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
            background: "#1b1d1f",
            padding: "48px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              fontSize: 22,
              color: "#a6aaaf",
            }}
          >
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: 999,
                background: "#6fd39a",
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
                color: "#ecede9",
              }}
            >
              Arjun Yadav
            </div>
            <div
              style={{
                fontSize: 30,
                lineHeight: 1.32,
                maxWidth: "920px",
                color: "#a6aaaf",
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
              borderTop: "1px solid #2a2c30",
              fontSize: 22,
              color: "#a6aaaf",
            }}
          >
            <div>Featuring Sideout &amp; DraftLens</div>
            <div style={{ color: "#ecede9", fontWeight: 500 }}>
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
