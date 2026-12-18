import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "DockAudit — 3PL & Parcel Invoice Audit Software";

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
          padding: "64px 72px",
          background: "linear-gradient(135deg, #0B1120 0%, #0F172A 60%, #064E3B 100%)",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 60,
              height: 60,
              borderRadius: 16,
              background: "#10B981",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="38" height="38" viewBox="0 0 40 40" fill="none">
              <path
                d="M20 5L32 11V21C32 28 26.8 33.5 20 35C13.2 33.5 8 28 8 21V11L20 5Z"
                fill="#0F172A"
              />
              <path
                d="M15 20.5L18.5 24L25.5 17"
                stroke="#10B981"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 34,
              fontWeight: 800,
              letterSpacing: "-0.02em",
            }}
          >
            <span>Dock</span>
            <span style={{ color: "#34D399" }}>Audit</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.1 }}>
            Catch 3PL &amp; Parcel Overcharges in 10 Seconds
          </div>
          <div style={{ fontSize: 26, color: "#CBD5E1", lineHeight: 1.35 }}>
            Rate creep, DIM weight inflation, phantom fees &amp; late GSR refunds. Flat $79/mo — keep 100% of every credit recovered.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(255,255,255,0.16)",
            paddingTop: 24,
            fontSize: 22,
            color: "#34D399",
            fontWeight: 700,
          }}
        >
          <span>dock-audit.vercel.app</span>
          <span>0% Contingency Cut &bull; 6 Audit Rules</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
