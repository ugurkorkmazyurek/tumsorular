import { ArrowRight, ArrowUpRight, Clock, Layers } from "lucide-react";
import Link from "next/link";
import { CategoryIcon } from "@/components/CategoryIcon";
import { FaqAccordion } from "@/components/FaqAccordion";
import { HomeSearchBar } from "@/components/HomeSearchBar";
import { InteractiveQuestionBox } from "@/components/InteractiveQuestionBox";
import { JsonLd } from "@/components/JsonLd";
import { QuestionRowCard } from "@/components/QuestionRowCard";
import {
  CATEGORIES,
  HOME_FAQS,
  QUESTIONS,
  QUIZ_PRESETS,
  getCategoryBySlug,
} from "@/data/questions";
import { buildFaqJsonLd, formatTurkishNumber } from "@/lib/seo";

const FEATURED_QUESTION = QUESTIONS[0];
const POPULAR_QUESTIONS = [...QUESTIONS]
  .sort((a, b) => b.views - a.views)
  .slice(0, 6);

const QUICK_TAGS = [
  { label: "TYT Türkçe", href: "/kategori/tyt-yks" },
  { label: "Geçiş Üstünlüğü", href: "/sorular?q=geçiş" },
  { label: "HTTP 401 vs 403", href: "/soru/yazilim-http-durum-kodlari-401-ve-403-farki" },
  { label: "KPSS", href: "/kategori/kpss" },
  { label: "Bağlaçlar", href: "/kategori/ingilizce" },
];

export default function HomePage() {
  const featuredCategory = getCategoryBySlug(FEATURED_QUESTION.categorySlug);
  const totalDisplayQuestions = CATEGORIES.reduce(
    (sum, cat) => sum + cat.totalDisplayCount,
    0
  );

  return (
    <div className="mx-auto max-w-[920px] space-y-10 px-4 pb-6 pt-3 sm:px-6 sm:pt-5">
      <JsonLd data={buildFaqJsonLd(HOME_FAQS)} />

      {/* Top Minimal Bento Grid: Hero + Stats */}
      <section className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
        <div className="bento-card flex flex-col justify-between rounded-[24px] p-6 sm:p-7 md:col-span-2">
          <div>
            <span className="card-pill inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-medium text-ink-secondary">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              Sade & açıklamalı soru bankası
            </span>

            <h1 className="mt-5 text-[28px] font-semibold leading-[1.12] tracking-tight text-ink sm:text-[36px]">
              Soru çöz, çözümleri oku.
            </h1>

            <p className="mt-2.5 max-w-lg text-[14.5px] leading-relaxed text-ink-secondary">
              TYT, KPSS, Ehliyet, LGS, İngilizce ve Yazılım için karmaşadan uzak,
              göz yormayan ve her soruda adım adım açıklama sunan arayüz.
            </p>
          </div>

          <div className="mt-6 space-y-3">
            <HomeSearchBar />

            <div className="flex flex-wrap items-center gap-1.5">
              {QUICK_TAGS.map((tag) => (
                <Link
                  key={tag.label}
                  href={tag.href}
                  className="card-pill rounded-full px-2.5 py-1 text-[11px] font-medium text-ink-secondary transition-colors hover:border-border-strong hover:text-ink"
                >
                  {tag.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <aside className="bento-card flex flex-col justify-between rounded-[24px] p-5 sm:p-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                Özet
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-correct">
                <span className="h-1.5 w-1.5 rounded-full bg-correct" aria-hidden="true" />
                Ücretsiz
              </span>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <p className="font-mono text-[26px] font-semibold leading-none tracking-tight text-ink tabular-nums">
                  {formatTurkishNumber(totalDisplayQuestions)}+
                </p>
                <p className="mt-1 text-[12px] text-ink-muted">Hedef soru arşivi</p>
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-border pt-4">
                <div>
                  <p className="font-mono text-[18px] font-semibold text-ink tabular-nums">
                    {CATEGORIES.length}
                  </p>
                  <p className="text-[11px] text-ink-muted">Kategori</p>
                </div>
                <div>
                  <p className="font-mono text-[18px] font-semibold text-ink tabular-nums">
                    {QUESTIONS.length}
                  </p>
                  <p className="text-[11px] text-ink-muted">Aktif örnek</p>
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between text-[11px] text-ink-muted">
                  <span>Çözümlü içerik</span>
                  <span className="font-mono font-medium text-ink tabular-nums">
                    %100
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
                  <div className="h-full w-full rounded-full bg-ink-btn" />
                </div>
              </div>
            </div>
          </div>

          <Link
            href="/soru-coz?adet=6&baslat=1"
            className="mt-6 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-ink-btn px-4 text-[12.5px] font-medium text-ink-btn-fg transition-colors hover:bg-ink-btn-hover"
          >
            Karma Test Başlat
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
          </Link>
        </aside>
      </section>

      {/* Categories Bento Grid */}
      <section>
        <div className="mb-3.5 flex items-center justify-between px-1">
          <h2 className="text-[13px] font-medium tracking-wide text-ink-muted">
            Kategoriler
          </h2>
          <Link
            href="/kategoriler"
            className="inline-flex items-center gap-1 text-[12px] font-medium text-ink-secondary transition-colors hover:text-ink"
          >
            Tümü
            <ArrowRight className="h-3 w-3" strokeWidth={1.75} />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3">
          {CATEGORIES.map((category) => (
            <Link
              key={category.slug}
              href={`/kategori/${category.slug}`}
              className="bento-card bento-card-hover group flex flex-col justify-between rounded-[24px] p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="card-pill inline-flex h-9 w-9 items-center justify-center rounded-[12px] text-ink">
                    <CategoryIcon icon={category.icon} className="h-4 w-4" />
                  </span>
                  <span className="card-pill flex h-7 w-7 items-center justify-center rounded-full text-ink-muted transition-colors duration-200 group-hover:border-ink-btn group-hover:bg-ink-btn group-hover:text-ink-btn-fg">
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </span>
                </div>

                <h3 className="mt-4 text-[15px] font-semibold tracking-tight text-ink">
                  {category.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed text-ink-secondary">
                  {category.description}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 pt-1">
                <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                  {formatTurkishNumber(category.totalDisplayCount)} soru
                </span>
                <span className="text-[11px] text-ink-muted">
                  {category.accentLabel}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Interactive Question */}
      <section>
        <div className="mb-3.5 flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            <h2 className="text-[13px] font-medium tracking-wide text-ink-muted">
              Günün Sorusu
            </h2>
          </div>
          <Link
            href="/soru-coz"
            className="inline-flex items-center gap-1 text-[12px] font-medium text-ink-secondary transition-colors hover:text-ink"
          >
            Test moduna geç
            <ArrowRight className="h-3 w-3" strokeWidth={1.75} />
          </Link>
        </div>

        <InteractiveQuestionBox
          question={FEATURED_QUESTION}
          categoryName={featuredCategory?.name ?? "TYT & YKS"}
          showDetailLink
          headingLevel="h3"
        />
      </section>

      {/* Mini Test Sets */}
      <section>
        <div className="mb-3.5 flex items-center justify-between px-1">
          <h2 className="text-[13px] font-medium tracking-wide text-ink-muted">
            Hazır Mini Testler
          </h2>
          <Link
            href="/soru-coz"
            className="inline-flex items-center gap-1 text-[12px] font-medium text-ink-secondary transition-colors hover:text-ink"
          >
            Kendi testini kur
            <ArrowRight className="h-3 w-3" strokeWidth={1.75} />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
          {QUIZ_PRESETS.map((preset) => {
            const href = preset.categorySlug
              ? `/soru-coz?kategori=${preset.categorySlug}&adet=${preset.questionCount}&baslat=1`
              : `/soru-coz?adet=${preset.questionCount}&baslat=1`;

            return (
              <Link
                key={preset.id}
                href={href}
                className="bento-card bento-card-hover group flex flex-col justify-between rounded-[24px] p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="card-pill inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-ink-secondary tabular-nums">
                      <Layers className="h-3 w-3" strokeWidth={1.75} />
                      {preset.questionCount} soru
                    </span>
                    <span className="card-pill flex h-7 w-7 items-center justify-center rounded-full text-ink-muted transition-colors duration-200 group-hover:border-ink-btn group-hover:bg-ink-btn group-hover:text-ink-btn-fg">
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </span>
                  </div>

                  <h3 className="mt-4 text-[15px] font-semibold tracking-tight text-ink">
                    {preset.title}
                  </h3>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-ink-secondary">
                    {preset.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between text-[11px] text-ink-muted">
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                    <Clock className="h-3 w-3" strokeWidth={1.75} />
                    ~{preset.estimatedMinutes} dk
                  </span>
                  <span>{preset.difficulty}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Popular Questions */}
      <section>
        <div className="mb-3.5 flex items-center justify-between px-1">
          <h2 className="text-[13px] font-medium tracking-wide text-ink-muted">
            Popüler Sorular & Cevaplar
          </h2>
          <Link
            href="/sorular"
            className="inline-flex items-center gap-1 text-[12px] font-medium text-ink-secondary transition-colors hover:text-ink"
          >
            Tüm sorular ({QUESTIONS.length})
            <ArrowRight className="h-3 w-3" strokeWidth={1.75} />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {POPULAR_QUESTIONS.map((question) => {
            const cat = getCategoryBySlug(question.categorySlug);
            return (
              <QuestionRowCard
                key={question.id}
                question={question}
                categoryName={cat?.shortName ?? "Genel"}
                showQuickAnswer
              />
            );
          })}
        </div>
      </section>

      {/* Minimal FAQ Bento Card */}
      <section>
        <div className="mb-3.5 px-1">
          <h2 className="text-[13px] font-medium tracking-wide text-ink-muted">
            Sık Sorulan Sorular
          </h2>
        </div>
        <FaqAccordion items={HOME_FAQS} />
      </section>
    </div>
  );
}
