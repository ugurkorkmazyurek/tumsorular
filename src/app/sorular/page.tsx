import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { QuestionBankBrowser } from "@/components/QuestionBankBrowser";
import { CATEGORIES, QUESTIONS } from "@/data/questions";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Soru Bankası — Tüm Sorular ve Cevaplar",
  description:
    "TYT, KPSS, Ehliyet, LGS, İngilizce ve Yazılım sorularını filtrele, ara, kısa cevabını gör veya etkileşimli olarak çöz.",
  alternates: {
    canonical: "/sorular",
  },
  openGraph: {
    title: "Soru Bankası | TümSorular",
    description:
      "Kategori, zorluk ve konu bazlı aranabilir çözümlü soru bankası.",
    url: "/sorular",
  },
};

export default function QuestionsDirectoryPage() {
  return (
    <div className="mx-auto max-w-[920px] px-4 py-6 sm:px-6 sm:py-8">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Ana Sayfa", path: "/" },
          { name: "Soru Bankası", path: "/sorular" },
        ])}
      />

      <Breadcrumbs
        items={[
          { label: "Ana Sayfa", href: "/" },
          { label: "Soru Bankası" },
        ]}
      />

      <header className="bento-card mb-4 rounded-[24px] p-6 sm:p-7">
        <h1 className="text-[24px] font-semibold tracking-tight text-ink sm:text-[28px]">
          Soru Bankası
        </h1>
        <p className="mt-1.5 max-w-xl text-[14px] leading-relaxed text-ink-secondary">
          Tüm soruları anahtar kelime, kategori ve zorluk seviyesine göre
          filtreleyin; kaydettiğiniz veya yanlış yaptığınız sorulara tek tıkla
          dönün.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="bento-card rounded-[24px] p-8 text-[13px] text-ink-muted">
            Sorular yükleniyor...
          </div>
        }
      >
        <QuestionBankBrowser questions={QUESTIONS} categories={CATEGORIES} />
      </Suspense>
    </div>
  );
}
