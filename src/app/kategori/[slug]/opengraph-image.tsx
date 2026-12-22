import { ImageResponse } from "next/og";
import { CATEGORIES, getCategoryBySlug } from "@/data/questions";

export const dynamic = "force-static";
export const alt = "TümSorular Kategori Kapak Görseli";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export function generateStaticParams() {
  return CATEGORIES.map((category) => ({ slug: category.slug }));
}

export default async function CategoryOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);

  const name = category?.name ?? "Soru Bankası";
  const desc =
    category?.description ??
    "Açıklamalı soru ve cevaplar ile minimal test çözme platformu.";
  const topics = category?.topics.slice(0, 4) ?? [];
  const label = category?.accentLabel ?? "Kategori";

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
                fontSize: "22px",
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
              backgroundColor: "#ffffff",
              border: "1px solid rgba(0,0,0,0.08)",
              color: "#525252",
              borderRadius: "9999px",
              padding: "8px 18px",
              fontSize: "17px",
              fontWeight: 600,
            }}
          >
            {label}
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
              display: "flex",
              fontSize: "52px",
              fontWeight: 700,
              color: "#111111",
              lineHeight: 1.15,
            }}
          >
            {`${name} Soruları`}
          </div>
          <div style={{ fontSize: "24px", color: "#525252", lineHeight: 1.4 }}>
            {desc}
          </div>
          {topics.length > 0 && (
            <div style={{ display: "flex", gap: "10px", marginTop: "6px" }}>
              {topics.map((topic) => (
                <div
                  key={topic}
                  style={{
                    display: "flex",
                    backgroundColor: "#f2f2f2",
                    color: "#111111",
                    padding: "8px 18px",
                    borderRadius: "9999px",
                    fontSize: "17px",
                  }}
                >
                  {topic}
                </div>
              ))}
            </div>
          )}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: "19px",
            color: "#737373",
          }}
        >
          <span>{`tumsorular.com/kategori/${slug}`}</span>
          <span>Çözümlü soru & test modu</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
