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
            "linear-gradient(135deg, #0e1115 0%, #14161a 52%, #171719 100%)",
          color: "#f4f4f5",
          padding: "54px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            borderRadius: "32px",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            background:
              "linear-gradient(180deg, rgba(255, 255, 255, 0.04) 0%, rgba(255, 255, 255, 0) 26%), rgba(17, 19, 23, 0.88)",
            padding: "46px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 21,
              textTransform: "uppercase",
              letterSpacing: "0.18em",
              color: "#ff7859",
              fontWeight: 600,
            }}
          >
            Software Development · AI Automation · Data Analytics
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                fontSize: 74,
                lineHeight: 1.02,
                fontWeight: 700,
                color: "#f4f4f5",
              }}
            >
              <span>Arjun Yadav</span>
              <span style={{ color: "#ff7859" }}>.</span>
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 32,
                lineHeight: 1.28,
                maxWidth: "920px",
                color: "#c5ced7",
              }}
            >
              Full-stack web products, verified AI pipelines, and data-driven
              operator systems.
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
            <div style={{ display: "flex" }}>Featuring Sideout &amp; DraftLens</div>
            <div style={{ display: "flex", color: "#f4f4f5", fontWeight: 600 }}>
              linkedin.com/in/arjunyadav-dev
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
