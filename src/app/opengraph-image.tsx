import { ImageResponse } from "next/og";

export const alt = "MOD/ARC — the curated mod archive";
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
          background: "#0a0a0c",
          color: "#f4f2ec",
          padding: "64px",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "linear-gradient(to right, rgba(154,160,166,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(154,160,166,0.16) 1px, transparent 1px)",
            backgroundSize: "72px 72px",
          }}
        />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 18,
            letterSpacing: 3,
            textTransform: "uppercase",
            color: "#9aa0a6",
            position: "relative",
          }}
        >
          <span>THE CURATED MOD ARCHIVE / EST. 2026</span>
          <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span
              style={{
                width: 10,
                height: 10,
                background: "#d6ff3f",
                display: "flex",
              }}
            />
            EVERY HASH CHECKED
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", position: "relative" }}>
          <div
            style={{
              fontSize: 168,
              fontWeight: 800,
              letterSpacing: -10,
              lineHeight: 0.85,
              textTransform: "uppercase",
              display: "flex",
            }}
          >
            MOD<span style={{ color: "#d6ff3f" }}>/</span>ARC
          </div>
          <div
            style={{
              marginTop: 28,
              fontSize: 32,
              color: "#9aa0a6",
              maxWidth: "32ch",
              lineHeight: 1.35,
            }}
          >
            Game mods, patched apps, and the tools that keep them running.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #26282d",
            paddingTop: 24,
            fontSize: 18,
            letterSpacing: 3,
            textTransform: "uppercase",
            color: "#9aa0a6",
            position: "relative",
          }}
        >
          <span>24 FILES / 6 GROUPS / 9 CREATORS</span>
          <span style={{ display: "flex", gap: 6 }}>
            {Array.from({ length: 16 }).map((_, index) => (
              <span
                key={index}
                style={{
                  width: index % 3 === 0 ? 4 : 2,
                  height: 24,
                  background: index % 3 === 0 ? "#d6ff3f" : "#f4f2ec",
                  display: "flex",
                }}
              />
            ))}
          </span>
        </div>
      </div>
    ),
    { ...size },
  );
}
