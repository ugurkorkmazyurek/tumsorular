import type { Metadata } from "next";
import { Suspense } from "react";
import { QuizRunner } from "@/components/QuizRunner";
import { CATEGORIES, QUESTIONS } from "@/data/questions";

export const metadata: Metadata = {
  title: "Soru Çöz — Sade ve Odaklı Test Modu",
  description:
    "Dikkat dağıtmayan, reklamsız ve anında açıklamalı online soru çözme ekranı. Kendi kategorini seç ve teste başla.",
  alternates: {
    canonical: "/soru-coz",
  },
  openGraph: {
    title: "Soru Çöz | TümSorular",
    description:
      "Anında kontrol veya sınav modu ile odaklanmış, göz yormayan test çözme deneyimi.",
    url: "/soru-coz",
  },
};

export default function QuizPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[920px] px-4 py-8 text-sm text-ink-muted sm:px-6">
          Test ekranı hazırlanıyor...
        </div>
      }
    >
      <QuizRunner questions={QUESTIONS} categories={CATEGORIES} />
    </Suspense>
  );
}
