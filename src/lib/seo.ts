import type { Category, FaqItem, Question } from "./types";

export const SITE_CONFIG = {
  name: "TümSorular",
  tagline: "Açıklamalı Soru Bankası ve Online Test Platformu",
  description:
    "TYT, KPSS, Ehliyet, LGS, İngilizce ve Yazılım alanlarında binlerce çözümlü soru ve cevabı incele, adım adım açıklamalarla öğren, reklamsız ve sade arayüzle test çöz.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://tumsorular.com",
  locale: "tr_TR",
  language: "tr",
  twitterHandle: "@tumsorular",
} as const;

export function buildCanonical(path: string): string {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_CONFIG.url}${cleanPath}`;
}

export function buildWebSiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_CONFIG.name,
    url: SITE_CONFIG.url,
    description: SITE_CONFIG.description,
    inLanguage: "tr-TR",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_CONFIG.url}/sorular?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_CONFIG.name,
    url: SITE_CONFIG.url,
    logo: `${SITE_CONFIG.url}/opengraph-image`,
    description: SITE_CONFIG.tagline,
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: buildCanonical(item.path),
    })),
  };
}

export function buildQAPageJsonLd(question: Question, category?: Category) {
  const correctOption = question.options.find((o) => o.key === question.correctKey);
  const fullQuestionText = question.passage
    ? `${question.passage}\n\n${question.prompt}`
    : question.prompt;

  return {
    "@context": "https://schema.org",
    "@type": "QAPage",
    mainEntity: {
      "@type": "Question",
      name: question.title,
      text: fullQuestionText,
      answerCount: 1,
      dateCreated: question.updatedAt,
      dateModified: question.updatedAt,
      inLanguage: "tr-TR",
      author: {
        "@type": "Organization",
        name: SITE_CONFIG.name,
      },
      about: category
        ? {
            "@type": "Thing",
            name: `${category.name} - ${question.topic}`,
          }
        : undefined,
      acceptedAnswer: {
        "@type": "Answer",
        text: `${question.correctKey}) ${correctOption?.text ?? question.shortAnswer}. ${question.explanation}`,
        dateCreated: question.updatedAt,
        upvoteCount: Math.max(12, Math.round(question.views * 0.08)),
        url: `${buildCanonical(`/soru/${question.slug}`)}#cozum`,
        author: {
          "@type": "Organization",
          name: SITE_CONFIG.name,
        },
      },
    },
  };
}

export function buildFaqJsonLd(items: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function buildCollectionPageJsonLd(
  category: Category,
  questions: Question[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${category.name} Soruları ve Çözümleri`,
    description: category.seoDescription,
    url: buildCanonical(`/kategori/${category.slug}`),
    inLanguage: "tr-TR",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: questions.length,
      itemListElement: questions.slice(0, 20).map((q, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: buildCanonical(`/soru/${q.slug}`),
        name: q.title,
      })),
    },
  };
}

export function formatTurkishNumber(num: number): string {
  return new Intl.NumberFormat("tr-TR").format(num);
}

export function formatTurkishDate(isoDate: string): string {
  return new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(isoDate));
}
