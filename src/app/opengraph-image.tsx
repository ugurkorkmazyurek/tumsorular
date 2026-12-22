import { ImageResponse } from "next/og";

export const dynamic = "force-static";
export const alt = "TümSorular — Çözümlü Soru Bankası ve Minimal Test Platformu";
export const size = {
  width: 1200,
  height: 630,
};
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
          backgroundColor: "#f7f7f7",
          padding: "56px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              style={{
                width: "12px",
                height: "12px",
                borderRadius: "9999px",
                backgroundColor: "#ec742c",
              }}
            />
            <div
              style={{
                fontSize: "24px",
                fontWeight: 700,
                letterSpacing: "0.14em",
                color: "#111111",
              }}
            >
              TÜMSORULAR
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              backgroundColor: "#ffffff",
              border: "1px solid rgba(0,0,0,0.08)",
              color: "#525252",
              borderRadius: "9999px",
              padding: "8px 20px",
              fontSize: "17px",
              fontWeight: 600,
            }}
          >
            Minimal · Sade · Açıklamalı
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            backgroundColor: "#ffffff",
            border: "1px solid rgba(0,0,0,0.06)",
            borderRadius: "28px",
            padding: "52px",
            gap: "20px",
          }}
        >
          <div
            style={{
              fontSize: "58px",
              fontWeight: 700,
              color: "#111111",
              lineHeight: 1.12,
              letterSpacing: "-0.025em",
            }}
          >
            Soru çöz, çözümleri oku.
          </div>
          <div
            style={{
              fontSize: "25px",
              color: "#525252",
              lineHeight: 1.4,
            }}
          >
            TYT · KPSS · Ehliyet · LGS · İngilizce · Yazılım
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: "19px",
            color: "#737373",
          }}
        >
          <span>tumsorular.com</span>
          <span>Adım adım çözümler · Etkileşimli test modu</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
