import { ImageResponse } from "next/og";
import {
  QUESTIONS,
  getCategoryBySlug,
  getQuestionBySlug,
} from "@/data/questions";

export const dynamic = "force-static";
export const alt = "TümSorular Soru Kartı";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export function generateStaticParams() {
  return QUESTIONS.map((question) => ({ slug: question.slug }));
}

export default async function QuestionOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const question = getQuestionBySlug(slug);
  const category = question
    ? getCategoryBySlug(question.categorySlug)
    : undefined;

  const title = question?.title ?? "Çözümlü Soru ve Açıklama";
  const categoryName = category?.name ?? "Soru Bankası";
  const topic = question?.topic ?? "Genel";
  const code = question?.code ?? "SORU";
  const difficulty = question?.difficulty ?? "Orta";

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

          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div
              style={{
                display: "flex",
                backgroundColor: "#111111",
                color: "#ffffff",
                borderRadius: "9999px",
                padding: "8px 18px",
                fontSize: "17px",
                fontWeight: 600,
              }}
            >
              {categoryName}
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
              {difficulty}
            </div>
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
              fontSize: "19px",
              color: "#ec742c",
              fontWeight: 600,
            }}
          >
            {`${topic} · ${code}`}
          </div>
          <div
            style={{
              fontSize: title.length > 75 ? "36px" : "42px",
              fontWeight: 700,
              color: "#111111",
              lineHeight: 1.25,
            }}
          >
            {title}
          </div>
          <div style={{ fontSize: "21px", color: "#525252" }}>
            Soruyu kendin çöz veya adım adım açıklamalı cevabı hemen oku.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: "19px",
            color: "#737373",
          }}
        >
          <span>tumsorular.com</span>
          <span>Doğru cevap ve kısa kural notu dahil</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
