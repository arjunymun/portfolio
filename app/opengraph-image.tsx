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
              display: "flex",
              alignItems: "center",
              gap: "12px",
              fontSize: 22,
              fontWeight: 600,
              color: "#434e74",
            }}
          >
            <div
              style={{
                width: 12,
                height: 12,
                borderRadius: 999,
                background: "#e0582b",
              }}
            />
            <div>Software Development · AI Automation · Data Analytics</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div
              style={{
                fontSize: 78,
                lineHeight: 1.0,
                fontWeight: 800,
                letterSpacing: "-0.03em",
                color: "#14204f",
              }}
            >
              Arjun Yadav.
            </div>
            <div
              style={{
                fontSize: 30,
                lineHeight: 1.32,
                maxWidth: "920px",
                color: "#434e74",
              }}
            >
              Full-stack products, verified AI pipelines, and operational
              analytics — St. John&apos;s, NL.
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
            <div>Featuring Sideout &amp; DraftLens</div>
            <div style={{ color: "#e0582b" }}>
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
