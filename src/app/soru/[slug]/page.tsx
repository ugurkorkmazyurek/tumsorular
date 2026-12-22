import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Eye,
  Play,
  Share2,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { InteractiveQuestionBox } from "@/components/InteractiveQuestionBox";
import { JsonLd } from "@/components/JsonLd";
import { QuestionRowCard } from "@/components/QuestionRowCard";
import {
  QUESTIONS,
  getAdjacentQuestions,
  getCategoryBySlug,
  getQuestionBySlug,
  getRelatedQuestions,
} from "@/data/questions";
import {
  buildBreadcrumbJsonLd,
  buildQAPageJsonLd,
  formatTurkishDate,
  formatTurkishNumber,
} from "@/lib/seo";

interface QuestionPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return QUESTIONS.map((question) => ({ slug: question.slug }));
}

export async function generateMetadata({
  params,
}: QuestionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const question = getQuestionBySlug(slug);
  if (!question) return {};

  const category = getCategoryBySlug(question.categorySlug);
  const title = `${question.title} (${category?.shortName ?? "Soru"})`;
  const description = `${question.prompt} Doğru cevap ve adım adım açıklamalı çözüm TümSorular'da.`.slice(
    0,
    160
  );

  return {
    title,
    description,
    keywords: question.tags,
    alternates: {
      canonical: `/soru/${question.slug}`,
    },
    openGraph: {
      type: "article",
      title,
      description,
      url: `/soru/${question.slug}`,
      publishedTime: question.updatedAt,
      modifiedTime: question.updatedAt,
      tags: question.tags,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function SingleQuestionPage({
  params,
}: QuestionPageProps) {
  const { slug } = await params;
  const question = getQuestionBySlug(slug);
  if (!question) notFound();

  const category = getCategoryBySlug(question.categorySlug);
  const related = getRelatedQuestions(question, 2);
  const { prev, next } = getAdjacentQuestions(question);
  const correctOption = question.options.find(
    (o) => o.key === question.correctKey
  );

  return (
    <div className="mx-auto max-w-[920px] px-4 py-6 sm:px-6 sm:py-8">
      <JsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: "Ana Sayfa", path: "/" },
            {
              name: category?.name ?? "Kategoriler",
              path: category ? `/kategori/${category.slug}` : "/kategoriler",
            },
            { name: question.code, path: `/soru/${question.slug}` },
          ]),
          buildQAPageJsonLd(question, category),
        ]}
      />

      <Breadcrumbs
        items={[
          { label: "Ana Sayfa", href: "/" },
          {
            label: category?.name ?? "Kategoriler",
            href: category ? `/kategori/${category.slug}` : "/kategoriler",
          },
          { label: question.code },
        ]}
      />

      <div className="grid gap-3.5 lg:grid-cols-[minmax(0,1fr)_264px]">
        <div className="min-w-0 space-y-3.5">
          <InteractiveQuestionBox
            question={question}
            categoryName={category?.name ?? "Genel"}
            enableKeyboard
            headingLevel="h1"
          />

          {/* Crawlable SEO Answer Section */}
          <section className="bento-card rounded-[24px] p-5 sm:p-6">
            <details className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[13px] font-medium text-ink">
                <span>Yazılı cevabı ve özet çözümü doğrudan görüntüle</span>
                <span className="card-pill rounded-full px-2.5 py-0.5 text-[11px] text-ink-secondary group-open:hidden">
                  Aç
                </span>
                <span className="card-pill hidden rounded-full px-2.5 py-0.5 text-[11px] text-ink-muted group-open:inline">
                  Gizle
                </span>
              </summary>
              <div className="mt-3.5 space-y-2.5 border-t border-border pt-3.5 text-[13px] leading-relaxed text-ink-secondary">
                <p className="font-medium text-ink">
                  Doğru cevap:{" "}
                  <span className="font-mono text-correct">
                    {question.correctKey})
                  </span>{" "}
                  {correctOption?.text}
                </p>
                <p className="whitespace-pre-line">{question.explanation}</p>
                <p className="rounded-[12px] bg-bg p-3 text-ink">
                  <strong className="font-semibold">Kısa kural:</strong>{" "}
                  {question.keyTakeaway}
                </p>
              </div>
            </details>
          </section>

          {/* Tags */}
          <div className="flex flex-wrap items-center gap-1.5 px-1 pt-1">
            {question.tags.map((tag) => (
              <Link
                key={tag}
                href={`/sorular?q=${encodeURIComponent(tag)}`}
                className="card-pill rounded-full px-2.5 py-1 text-[11px] text-ink-secondary transition-colors hover:border-border-strong hover:text-ink"
              >
                #{tag}
              </Link>
            ))}
          </div>

          {/* Prev / Next Navigation */}
          <nav
            aria-label="Önceki ve sonraki soru"
            className="grid gap-3.5 pt-2 sm:grid-cols-2"
          >
            {prev ? (
              <Link
                href={`/soru/${prev.slug}`}
                className="bento-card bento-card-hover group flex flex-col gap-1 rounded-[20px] p-4"
              >
                <span className="inline-flex items-center gap-1 text-[11px] text-ink-muted">
                  <ArrowLeft className="h-3 w-3" strokeWidth={1.75} />
                  Önceki
                </span>
                <span className="line-clamp-1 text-[13px] font-medium text-ink group-hover:text-accent">
                  {prev.title}
                </span>
              </Link>
            ) : (
              <div />
            )}

            {next && (
              <Link
                href={`/soru/${next.slug}`}
                className="bento-card bento-card-hover group flex flex-col items-end gap-1 rounded-[20px] p-4 text-right"
              >
                <span className="inline-flex items-center gap-1 text-[11px] text-ink-muted">
                  Sonraki
                  <ArrowRight className="h-3 w-3" strokeWidth={1.75} />
                </span>
                <span className="line-clamp-1 text-[13px] font-medium text-ink group-hover:text-accent">
                  {next.title}
                </span>
              </Link>
            )}
          </nav>

          {/* Related Questions */}
          <section className="pt-4">
            <h2 className="mb-3 px-1 text-[13px] font-medium tracking-wide text-ink-muted">
              İlgili sorular
            </h2>
            <div className="grid gap-3.5 sm:grid-cols-2">
              {related.map((item) => {
                const itemCategory = getCategoryBySlug(item.categorySlug);
                return (
                  <QuestionRowCard
                    key={item.id}
                    question={item}
                    categoryName={itemCategory?.shortName ?? "Genel"}
                  />
                );
              })}
            </div>
          </section>
        </div>

        {/* Minimal Sticky Sidebar */}
        <aside className="space-y-3.5 lg:sticky lg:top-[84px] lg:self-start">
          <div className="bento-card rounded-[24px] p-5">
            <h2 className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
              Soru Bilgisi
            </h2>
            <dl className="mt-4 space-y-2.5 text-[12.5px]">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-ink-muted">Kod</dt>
                <dd className="font-mono text-[11.5px] font-medium text-ink tabular-nums">
                  {question.code}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-ink-muted">Konu</dt>
                <dd className="font-medium text-ink">{question.topic}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="inline-flex items-center gap-1 text-ink-muted">
                  <Clock className="h-3 w-3" strokeWidth={1.75} />
                  Süre
                </dt>
                <dd className="font-mono text-[11.5px] text-ink tabular-nums">
                  ~{question.estimatedSeconds} sn
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="inline-flex items-center gap-1 text-ink-muted">
                  <Eye className="h-3 w-3" strokeWidth={1.75} />
                  İnceleme
                </dt>
                <dd className="font-mono text-[11.5px] text-ink tabular-nums">
                  {formatTurkishNumber(question.views)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-ink-muted">Başarı</dt>
                <dd className="font-mono text-[11.5px] font-medium text-correct tabular-nums">
                  %{question.solveRate}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-border pt-2.5">
                <dt className="text-ink-muted">Tarih</dt>
                <dd className="text-[11.5px] text-ink-secondary">
                  {formatTurkishDate(question.updatedAt)}
                </dd>
              </div>
            </dl>

            <Link
              href={`/soru-coz?kategori=${question.categorySlug}&baslat=1`}
              className="mt-5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full bg-ink-btn text-[12px] font-medium text-ink-btn-fg transition-colors hover:bg-ink-btn-hover"
            >
              <Play className="h-3 w-3" strokeWidth={2} />
              Test başlat
            </Link>
          </div>

          <div className="bento-card rounded-[24px] p-5">
            <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-ink-muted">
              <Share2 className="h-3 w-3" strokeWidth={1.75} />
              <span>Open Graph</span>
            </div>
            <p className="mt-2 text-[12px] leading-relaxed text-ink-secondary">
              Paylaşımlarda otomatik üretilen düz kapak kartı kullanılır.
            </p>
            <div className="mt-3 rounded-[14px] border border-border bg-bg p-3">
              <p className="flex items-center gap-1.5 font-mono text-[10px] text-ink-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                {category?.shortName ?? "TÜMSORULAR"} · {question.code}
              </p>
              <p className="mt-1.5 line-clamp-2 text-[11.5px] font-medium leading-snug text-ink">
                {question.title}
              </p>
              <p className="mt-2 text-[10px] text-ink-muted">tumsorular.com</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
