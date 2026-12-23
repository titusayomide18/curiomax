import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "The Unfiltered You — a spoiler-free self-discovery experience from curioMax";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "58px 72px",
          color: "#f4f1f8",
          background: "radial-gradient(ellipse at 82% 18%, rgba(151,112,210,.32), transparent 38%), radial-gradient(ellipse at 12% 100%, rgba(213,139,181,.16), transparent 42%), #09090d",
          fontFamily: "Arial"
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", fontSize: 30, fontWeight: 800, letterSpacing: "-2px" }}>
            curio<span style={{ color: "#b49aff" }}>Max.</span>
          </div>
          <div style={{ display: "flex", color: "#cbb8ef", fontSize: 15, letterSpacing: "4px" }}>
            THE CURIOUS SELF COLLECTION
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column", maxWidth: 690 }}>
            <div style={{ display: "flex", color: "#cbb8ef", fontSize: 18, letterSpacing: "5px", marginBottom: 20 }}>
              12 QUESTIONS · ABOUT 3 MINUTES
            </div>
            <div style={{ display: "flex", fontSize: 76, fontWeight: 750, lineHeight: 1.02, letterSpacing: "-5px" }}>
              The Unfiltered
            </div>
            <div style={{ display: "flex", fontSize: 88, fontWeight: 800, lineHeight: 1.02, letterSpacing: "-6px", color: "#d9caff" }}>
              You.
            </div>
            <div style={{ display: "flex", marginTop: 25, color: "#b8b0c4", fontSize: 25 }}>
              A little self-discovery. One unexpected snapshot.
            </div>
          </div>
          <div style={{ display: "flex", width: 280, height: 280, borderRadius: 110, alignItems: "center", justifyContent: "center", background: "radial-gradient(circle at 30% 25%, #f5eaff 0%, #c6a5ff 22%, #8359c5 53%, #2b1b46 78%)", boxShadow: "0 0 100px rgba(155,112,220,.35)" }}>
            <div style={{ display: "flex", width: 210, height: 210, border: "1px solid rgba(255,255,255,.38)", borderRadius: 80, transform: "rotate(35deg)" }} />
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid rgba(255,255,255,.16)", paddingTop: 24 }}>
          <div style={{ display: "flex", color: "#e8def6", fontSize: 21 }}>Find out what yours says.</div>
          <div style={{ display: "flex", color: "#93899f", fontSize: 16, letterSpacing: "2px" }}>A SMALL DISCOVERY, JUST FOR YOU</div>
        </div>
      </div>
    ),
    { ...size }
  );
}
