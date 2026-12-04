import { ImageResponse } from "next/og";
import { GABLE_PATH } from "@/components/pignon/logo";

export const alt = "Pignon : trouve les commerces sans site, arrive avec leur maquette";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Heights of the columns on the right: the opportunities of a city, as on the map. */
const COLUMNS = [34, 58, 44, 82, 52, 96, 40, 70, 30, 62, 48, 88];

// The picture shown when a page of the site is shared: the promise, and the skyline of opportunities.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#fafafa", color: "#171717", padding: 72, justifyContent: "space-between" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 640 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 40, fontWeight: 600 }}>
            <svg width="52" height="52" viewBox="0 0 24 24">
              <path d={GABLE_PATH} fill="#d9391a" />
              <rect x="9" y="11.6" width="6" height="6" rx="1.3" fill="#fafafa" />
            </svg>
            Pignon
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 68, fontWeight: 600, lineHeight: 1.04, letterSpacing: -2.5 }}>Trouve les commerces sans site. Arrive avec leur maquette.</div>
            <div style={{ marginTop: 28, fontSize: 28, color: "#525252" }}>Le radar à clients de ceux qui vendent des sites web</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 14, borderBottom: "3px solid #171717", height: 486 }}>
          {COLUMNS.map((height, index) => (
            <div key={index} style={{ width: 22, height: `${height}%`, background: index % 4 === 2 ? "#f5bfa0" : index % 3 === 0 ? "#f28a55" : "#d9391a" }} />
          ))}
        </div>
      </div>
    ),
    size,
  );
}
