import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CategoryFilterList } from "@/components/CategoryFilterList";
import { CategoryIcon } from "@/components/CategoryIcon";
import { JsonLd } from "@/components/JsonLd";
import {
  CATEGORIES,
  getCategoryBySlug,
  getQuestionsByCategory,
} from "@/data/questions";
import {
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
  formatTurkishNumber,
} from "@/lib/seo";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return CATEGORIES.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) return {};

  const title = `${category.name} Soruları ve Çözümleri`;
  return {
    title,
    description: category.seoDescription,
    alternates: {
      canonical: `/kategori/${category.slug}`,
    },
    openGraph: {
      type: "website",
      title: `${title} | TümSorular`,
      description: category.seoDescription,
      url: `/kategori/${category.slug}`,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: category.seoDescription,
    },
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const questions = getQuestionsByCategory(category.slug);

  return (
    <div className="mx-auto max-w-[920px] px-4 py-6 sm:px-6 sm:py-8">
      <JsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: "Ana Sayfa", path: "/" },
            { name: "Kategoriler", path: "/kategoriler" },
            { name: category.name, path: `/kategori/${category.slug}` },
          ]),
          buildCollectionPageJsonLd(category, questions),
        ]}
      />

      <Breadcrumbs
        items={[
          { label: "Ana Sayfa", href: "/" },
          { label: "Kategoriler", href: "/kategoriler" },
          { label: category.name },
        ]}
      />

      <header className="bento-card flex flex-col justify-between gap-5 rounded-[24px] p-6 sm:flex-row sm:items-end sm:p-7">
        <div className="max-w-xl">
          <div className="flex items-center gap-2.5">
            <span className="card-pill inline-flex h-9 w-9 items-center justify-center rounded-[12px] text-ink">
              <CategoryIcon icon={category.icon} className="h-4 w-4" />
            </span>
            <span className="card-pill rounded-full px-2.5 py-0.5 text-[11px] font-medium text-ink-secondary">
              {category.accentLabel}
            </span>
          </div>

          <h1 className="mt-4 text-[24px] font-semibold tracking-tight text-ink sm:text-[28px]">
            {category.name}
          </h1>
          <p className="mt-1.5 text-[14px] leading-relaxed text-ink-secondary">
            {category.description}
          </p>

          <p className="mt-3 font-mono text-[11.5px] text-ink-muted tabular-nums">
            {formatTurkishNumber(category.totalDisplayCount)} soru hedefi · ~
            {category.avgMinutes} dk mini test
          </p>
        </div>

        <Link
          href={`/soru-coz?kategori=${category.slug}&baslat=1`}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-ink-btn px-5 text-[12.5px] font-medium text-ink-btn-fg transition-colors hover:bg-ink-btn-hover whitespace-nowrap"
        >
          Test başlat
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
        </Link>
      </header>

      <div className="mt-4">
        <CategoryFilterList
          questions={questions}
          categoryName={category.shortName}
          topics={category.topics}
        />
      </div>

      <section className="bento-card mt-8 rounded-[24px] p-6">
        <h2 className="text-[14px] font-semibold text-ink">
          {category.name} hakkında
        </h2>
        <p className="mt-1.5 text-[13px] leading-relaxed text-ink-secondary">
          {category.seoDescription}
        </p>
      </section>
    </div>
  );
}
