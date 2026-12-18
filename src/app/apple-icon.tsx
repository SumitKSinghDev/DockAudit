import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0F172A",
          borderRadius: 36,
        }}
      >
        <svg width="130" height="130" viewBox="0 0 40 40" fill="none">
          <path
            d="M20 5L32 11V21C32 28 26.8 33.5 20 35C13.2 33.5 8 28 8 21V11L20 5Z"
            fill="#1E293B"
            stroke="#10B981"
            strokeWidth="2.2"
          />
          <path
            d="M15 20.5L18.5 24L25.5 17"
            stroke="#10B981"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    ),
    { ...size }
  );
}
