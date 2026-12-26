import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "TradeLab: İşleme girmeden önce planını yaz. Ücretsiz Türkçe mini kurs.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Bağlantı Instagram, WhatsApp vb. üzerinden paylaşıldığında görünen kart. */
export default async function Image() {
  const fraunces = await readFile(join(process.cwd(), "src/assets/fraunces-600.ttf"));

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 80px 72px 128px",
        background: "#faf7f2",
        color: "#1f2a37",
        fontFamily: "Fraunces",
        borderLeft: "28px solid #1f5f4a",
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 72,
          top: 0,
          width: 3,
          height: 630,
          background: "#d9a096",
        }}
      />
      <div style={{ fontSize: 40 }}>TradeLab</div>
      <div style={{ fontSize: 96, lineHeight: 1.08, letterSpacing: -2, maxWidth: 900 }}>
        İşleme girmeden önce planını yaz.
      </div>
      <div style={{ fontSize: 36, color: "#1f5f4a" }}>Ücretsiz Türkçe mini kurs</div>
    </div>,
    { ...size, fonts: [{ name: "Fraunces", data: fraunces, style: "normal", weight: 600 }] },
  );
}
