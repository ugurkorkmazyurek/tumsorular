import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CategoryIcon } from "@/components/CategoryIcon";
import { JsonLd } from "@/components/JsonLd";
import { CATEGORIES, getQuestionsByCategory } from "@/data/questions";
import { buildBreadcrumbJsonLd, formatTurkishNumber } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Kategoriler — Sınav ve Konu Başlıkları",
  description:
    "TYT, KPSS, Ehliyet, LGS, İngilizce ve Yazılım kategorilerindeki tüm soru ve çözümlere hızlıca ulaşın.",
  alternates: {
    canonical: "/kategoriler",
  },
  openGraph: {
    title: "Kategoriler | TümSorular",
    description:
      "Sınav ve konu başlıklarına göre ayrılmış çözümlü soru bankası kategorileri.",
    url: "/kategoriler",
  },
};

export default function CategoriesPage() {
  return (
    <div className="mx-auto max-w-[920px] px-4 py-6 sm:px-6 sm:py-8">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Ana Sayfa", path: "/" },
          { name: "Kategoriler", path: "/kategoriler" },
        ])}
      />

      <Breadcrumbs
        items={[
          { label: "Ana Sayfa", href: "/" },
          { label: "Kategoriler" },
        ]}
      />

      <header className="bento-card rounded-[24px] p-6 sm:p-7">
        <h1 className="text-[24px] font-semibold tracking-tight text-ink sm:text-[28px]">
          Kategoriler
        </h1>
        <p className="mt-1.5 max-w-xl text-[14px] leading-relaxed text-ink-secondary">
          Çalışmak istediğiniz alanı seçerek konu bazlı soruları inceleyebilir
          veya doğrudan o kategoriden kısa bir test başlatabilirsiniz.
        </p>
      </header>

      <div className="mt-3.5 grid gap-3.5 sm:grid-cols-2 md:grid-cols-3">
        {CATEGORIES.map((category) => {
          const sampleCount = getQuestionsByCategory(category.slug).length;
          return (
            <section
              key={category.slug}
              className="bento-card bento-card-hover group flex flex-col justify-between rounded-[24px] p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="card-pill inline-flex h-9 w-9 items-center justify-center rounded-[12px] text-ink">
                    <CategoryIcon icon={category.icon} className="h-4 w-4" />
                  </span>
                  <Link
                    href={`/kategori/${category.slug}`}
                    aria-label={`${category.name} kategorisine git`}
                    className="card-pill flex h-7 w-7 items-center justify-center rounded-full text-ink-muted transition-colors duration-200 group-hover:border-ink-btn group-hover:bg-ink-btn group-hover:text-ink-btn-fg"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </Link>
                </div>

                <h2 className="mt-4 text-[16px] font-semibold tracking-tight text-ink">
                  <Link
                    href={`/kategori/${category.slug}`}
                    className="transition-colors hover:text-accent"
                  >
                    {category.name}
                  </Link>
                </h2>

                <p className="mt-1 text-[12.5px] leading-relaxed text-ink-secondary">
                  {category.description}
                </p>

                <div className="mt-3.5 flex flex-wrap gap-1">
                  {category.topics.map((topic) => (
                    <span
                      key={topic}
                      className="rounded-full bg-surface-muted px-2.5 py-0.5 text-[10.5px] text-ink-secondary"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-2 border-t border-border pt-3.5">
                <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                  {formatTurkishNumber(category.totalDisplayCount)} · {sampleCount} aktif
                </span>
                <Link
                  href={`/soru-coz?kategori=${category.slug}&baslat=1`}
                  className="inline-flex h-7 items-center rounded-full bg-ink-btn px-3 text-[11px] font-medium text-ink-btn-fg transition-colors hover:bg-ink-btn-hover"
                >
                  Test çöz
                </Link>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
