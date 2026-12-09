import { ImageResponse } from "next/og";

// Temporary share image (WhatsApp/Facebook/Instagram link preview).
// TODO: once real photos arrive, replace this file with app/opengraph-image.jpg (1200×630).
export const alt = "Reezky Kuih Chang: Halal Bakchang, made in Kuching";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", background: "#2e6b30", color: "#fff8e8", borderBottom: "24px solid #f2b632" }}>
        <svg width="160" height="160" viewBox="0 0 64 64">
          <path d="M32 7 L7 50 L36 57 Z" fill="#3f8a3c" />
          <path d="M32 7 L36 57 L58 45 Z" fill="#1d4a21" />
          <path d="M12 41 L35.5 47 L55 38" fill="none" stroke="#f2b632" strokeWidth="3" />
          <path d="M21 25 L33.8 28.5 L45 22.5" fill="none" stroke="#f2b632" strokeWidth="2.5" />
        </svg>
        <div style={{ fontSize: 88, fontWeight: 800, marginTop: 10 }}>Reezky Kuih Chang</div>
        <div style={{ fontSize: 48, color: "#f2b632", marginTop: 20 }}>Halal Bakchang, made in Kuching</div>
        <div style={{ fontSize: 34, marginTop: 30 }}>Open order · WhatsApp +60 12-585 0767</div>
      </div>
    ),
    size,
  );
}
