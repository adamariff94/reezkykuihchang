import { ImageResponse } from "next/og";

// Temporary share image (WhatsApp/Facebook/Instagram link preview).
// TODO: once real photos arrive, replace this file with app/opengraph-image.jpg (1200×630).
export const alt = "Reezky Kuih Chang: Halal Bakchang, made in Kuching";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", background: "#2e6b30", color: "#fff8e8" }}>
        <div style={{ fontSize: 88, fontWeight: 800 }}>Reezky Kuih Chang</div>
        <div style={{ fontSize: 48, color: "#f2b632", marginTop: 20 }}>Halal Bakchang, made in Kuching</div>
        <div style={{ fontSize: 34, marginTop: 30 }}>Open order · WhatsApp +60 12-585 0767</div>
      </div>
    ),
    size,
  );
}
