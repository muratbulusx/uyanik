import { ImageResponse } from "next/og";

export const alt = "Uyanık — scam message checker";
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
          padding: "72px 80px",
          background: "#f6f4ee",
          color: "#15212b",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="72" height="72" viewBox="0 0 32 32">
            <rect width="32" height="32" rx="8" fill="#0f4c5c" />
            <path d="M4.5 16s4.4-7.5 11.5-7.5S27.5 16 27.5 16s-4.4 7.5-11.5 7.5S4.5 16 4.5 16z" fill="none" stroke="#fff" strokeWidth="2.2" />
            <circle cx="16" cy="16" r="3.6" fill="#e3a034" />
          </svg>
          <div style={{ fontSize: 44, fontWeight: 700 }}>Uyanık</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>Is this message a scam?</div>
          <div style={{ fontSize: 34, color: "#44505b" }}>Paste an SMS, e-mail or WhatsApp message. See the warning signs and what to do next.</div>
        </div>
        <div style={{ display: "flex", gap: 16, fontSize: 26, color: "#0f4c5c" }}>
          <div style={{ display: "flex", padding: "10px 22px", border: "2px solid #cbc4b4", borderRadius: 999 }}>Nothing is stored</div>
          <div style={{ display: "flex", padding: "10px 22px", border: "2px solid #cbc4b4", borderRadius: 999 }}>Links are never opened</div>
          <div style={{ display: "flex", padding: "10px 22px", border: "2px solid #cbc4b4", borderRadius: 999 }}>Türkçe · English</div>
        </div>
      </div>
    ),
    size,
  );
}
