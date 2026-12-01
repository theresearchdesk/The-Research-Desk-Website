import { ImageResponse } from "next/og";

export const alt = "The Research Desk — Automation, software and web systems";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  const grid = "rgba(255,255,255,0.035)";
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          backgroundColor: "#0a0f14",
          backgroundImage: `radial-gradient(900px 500px at 0% 0%, rgba(91,157,255,0.18), transparent 60%), linear-gradient(to right, ${grid} 1px, transparent 1px), linear-gradient(to bottom, ${grid} 1px, transparent 1px)`,
          backgroundSize: "100% 100%, 80px 80px, 80px 80px",
          color: "#edf0f3",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 56, fontWeight: 700, letterSpacing: 2 }}>TRD</div>
          </div>
          <div style={{ width: 2, height: 56, backgroundColor: "rgba(255,255,255,0.15)" }} />
          <div style={{ display: "flex", flexDirection: "column", fontSize: 20, letterSpacing: 6, color: "#8b94a0", fontFamily: "monospace" }}>
            <div>THE RESEARCH</div>
            <div>DESK</div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, lineHeight: 1.04, maxWidth: 900, fontWeight: 700, letterSpacing: -2 }}>We build the systems your business runs on.</div>
          <div style={{ marginTop: 32, fontSize: 24, color: "#5b9dff", letterSpacing: 4, fontFamily: "monospace" }}>
            AUTOMATION · SOFTWARE · WEB SYSTEMS
          </div>
        </div>
      </div>
    ),
    size,
  );
}
