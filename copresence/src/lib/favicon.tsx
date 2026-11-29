import { ImageResponse } from "next/og";

/**
 * Site mark: the biped's face. An off-white head, the black visor and two
 * pill eyes, drawn from plain shapes so it stays legible at 16px.
 */
export function renderFavicon(size: number, rounded = true) {
  const u = size / 32; // drawn on a 32-unit grid
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "#efece4",
          borderRadius: rounded ? 7 * u : 0,
          // A warm outline keeps the pale head visible on light tab bars.
          border: rounded ? `${Math.max(1, u)}px solid #c4b8a6` : "none",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 3 * u,
            top: 9.5 * u,
            width: 26 * u,
            height: 14 * u,
            borderRadius: 4.5 * u,
            background: "#1c1c1f",
          }}
        />
        {[10.75, 17.75].map((x) => (
          <div
            key={x}
            style={{
              position: "absolute",
              left: x * u,
              top: 13 * u,
              width: 3.5 * u,
              height: 7 * u,
              borderRadius: 1.75 * u,
              background: "#f3f1ea",
            }}
          />
        ))}
      </div>
    ),
    { width: size, height: size }
  );
}
