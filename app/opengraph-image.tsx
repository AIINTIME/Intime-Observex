import { ImageResponse } from "next/og";
import { content } from "@/lib/content";

export const alt = content.meta.ogTitle;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0b2756",
          color: "#ffffff",
          padding: 72,
        }}
      >
        <div style={{ display: "flex", fontSize: 44, fontWeight: 700, letterSpacing: 2 }}>
          INTIME <span style={{ color: "#25aae2", marginLeft: 16 }}>Observex</span>
        </div>
        <div style={{ display: "flex", fontSize: 68, fontWeight: 700, lineHeight: 1.1, maxWidth: 980 }}>
          {content.meta.ogTagline}
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#a9d9f0" }}>{content.brand.company}</div>
      </div>
    ),
    size,
  );
}
