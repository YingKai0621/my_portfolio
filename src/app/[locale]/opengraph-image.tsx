import { ImageResponse } from "next/og";

export const alt = "Luong Khuong Duy — Software Engineering Portfolio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        overflow: "hidden",
        background: "#0B1013",
        color: "#E8F3F6",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: "0",
          display: "flex",
          opacity: 0.16,
          backgroundImage: "repeating-linear-gradient(118deg, transparent 0 52px, #1BA6CD 53px 55px, transparent 56px 108px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 256,
          height: 102,
          display: "flex",
          background: "repeating-linear-gradient(132deg, #B6FF00 0 42px, #0B1013 42px 80px)",
          opacity: 0.82,
        }}
      />
      <div
        style={{
          position: "relative",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px 58px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 26, fontWeight: 700, letterSpacing: "0.18em", color: "#B6FF00" }}>LKD.</span>
          <span style={{ fontSize: 20, letterSpacing: "0.12em", color: "#91A8AF" }}>QUIET PRECISION · BOLD CURIOSITY</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <span style={{ fontSize: 78, lineHeight: 0.95, fontWeight: 800, letterSpacing: "-0.055em" }}>LUONG KHUONG DUY</span>
          <span style={{ fontSize: 30, fontWeight: 500, color: "#C6D7DC" }}>Software Engineering · Java Backend Development</span>
        </div>
      </div>
    </div>,
    size,
  );
}
