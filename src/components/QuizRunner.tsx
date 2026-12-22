"use client";

import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Flag,
  Lightbulb,
  Play,
  RotateCcw,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { DifficultyBadge } from "@/components/DifficultyBadge";
import { getBookmarks, saveAttempt, toggleBookmark } from "@/lib/study-store";
import type { Category, Difficulty, OptionKey, Question } from "@/lib/types";

interface QuizRunnerProps {
  questions: Question[];
  categories: Category[];
}

type QuizMode = "instant" | "exam";
type QuizPhase = "setup" | "active" | "summary";

function subscribeStorage(callback: () => void) {
  window.addEventListener("tumsorular:storage", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("tumsorular:storage", callback);
    window.removeEventListener("storage", callback);
  };
}

function formatTimer(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function QuizRunner({ questions, categories }: QuizRunnerProps) {
  const searchParams = useSearchParams();
  const paramCategory = searchParams.get("kategori") ?? "tumu";
  const paramCount = Number(searchParams.get("adet") ?? "6");
  const autoStart = searchParams.get("baslat") === "1";

  const [selectedCategory, setSelectedCategory] = useState(
    categories.some((c) => c.slug === paramCategory) ? paramCategory : "tumu"
  );
  const [selectedDifficulty, setSelectedDifficulty] = useState<
    "Tümü" | Difficulty
  >("Tümü");
  const [questionCount, setQuestionCount] = useState<number>(
    [3, 6, 10, 18].includes(paramCount) ? paramCount : 6
  );
  const [mode, setMode] = useState<QuizMode>("instant");

  const [phase, setPhase] = useState<QuizPhase>(() =>
    autoStart ? "active" : "setup"
  );
  const [quizQuestions, setQuizQuestions] = useState<Question[]>(() => {
    const pool = questions.filter(
      (q) =>
        paramCategory === "tumu" ||
        !categories.some((c) => c.slug === paramCategory) ||
        q.categorySlug === paramCategory
    );
    const limit = Number.isFinite(paramCount) && paramCount > 0 ? paramCount : 6;
    return pool.slice(0, Math.min(limit, pool.length));
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, OptionKey>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showTimer, setShowTimer] = useState(true);

  const bookmarks = useSyncExternalStore(
    subscribeStorage,
    () => getBookmarks().join(","),
    () => ""
  );
  const bookmarkSet = useMemo(
    () => new Set(bookmarks ? bookmarks.split(",") : []),
    [bookmarks]
  );

  const categoryMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of categories) {
      map[c.slug] = c.shortName;
    }
    return map;
  }, [categories]);

  const matchingPool = useMemo(() => {
    return questions.filter((q) => {
      const catOk =
        selectedCategory === "tumu" || q.categorySlug === selectedCategory;
      const diffOk =
        selectedDifficulty === "Tümü" || q.difficulty === selectedDifficulty;
      return catOk && diffOk;
    });
  }, [questions, selectedCategory, selectedDifficulty]);

  useEffect(() => {
    if (phase !== "active") return;
    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  const currentQuestion = quizQuestions[currentIndex];
  const currentAnswer = currentQuestion
    ? answers[currentQuestion.id] ?? null
    : null;
  const showFeedback = mode === "instant" && currentAnswer !== null;

  const startQuiz = (customPool?: Question[]) => {
    const pool =
      customPool ??
      matchingPool.slice(0, Math.min(questionCount, matchingPool.length));
    if (pool.length === 0) return;
    setQuizQuestions(pool);
    setCurrentIndex(0);
    setAnswers({});
    setFlagged({});
    setElapsedSeconds(0);
    setPhase("active");
  };

  const handleSelectOption = (key: OptionKey) => {
    if (!currentQuestion) return;
    if (mode === "instant" && answers[currentQuestion.id]) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: key }));
    saveAttempt(currentQuestion.id, key, key === currentQuestion.correctKey);
  };

  const handleFinish = () => {
    setPhase("summary");
  };

  useEffect(() => {
    if (phase !== "active" || !currentQuestion) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT")
      ) {
        return;
      }

      if (event.key === "ArrowRight") {
        setCurrentIndex((i) => Math.min(quizQuestions.length - 1, i + 1));
        return;
      }
      if (event.key === "ArrowLeft") {
        setCurrentIndex((i) => Math.max(0, i - 1));
        return;
      }

      const upper = event.key.toUpperCase();
      const mapDigit: Record<string, OptionKey> = {
        "1": "A",
        "2": "B",
        "3": "C",
        "4": "D",
        "5": "E",
      };
      const key = (["A", "B", "C", "D", "E"].includes(upper)
        ? upper
        : mapDigit[upper]) as OptionKey | undefined;

      if (key && currentQuestion.options.some((o) => o.key === key)) {
        event.preventDefault();
        if (mode === "instant" && answers[currentQuestion.id]) return;
        setAnswers((prev) => ({ ...prev, [currentQuestion.id]: key }));
        saveAttempt(currentQuestion.id, key, key === currentQuestion.correctKey);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, currentQuestion, quizQuestions.length, mode, answers]);

  // --- SETUP ---
  if (phase === "setup") {
    return (
      <div className="mx-auto max-w-[920px] px-4 py-6 sm:px-6 sm:py-8">
        <header className="mb-4 px-1">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            <p className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
              Odaklı çalışma modu
            </p>
          </div>
          <h1 className="mt-2 text-[26px] font-semibold tracking-tight text-ink sm:text-[32px]">
            Kendi testini oluştur
          </h1>
          <p className="mt-1.5 text-[14px] text-ink-secondary">
            Kategori, zorluk ve kontrol modunu seç. Sakin ve dikkat dağıtmayan
            bir ekran açılır.
          </p>
        </header>

        <div className="bento-card space-y-6 rounded-[24px] p-6 sm:p-7">
          <div>
            <label className="block text-[11px] font-medium uppercase tracking-wider text-ink-muted">
              Kategori
            </label>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedCategory("tumu")}
                className={`rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
                  selectedCategory === "tumu"
                    ? "border-ink-btn bg-ink-btn text-ink-btn-fg"
                    : "border-border bg-bg text-ink-secondary hover:border-border-strong hover:text-ink"
                }`}
              >
                Karma
              </button>
              {categories.map((cat) => {
                const active = selectedCategory === cat.slug;
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => setSelectedCategory(cat.slug)}
                    className={`rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
                      active
                        ? "border-ink-btn bg-ink-btn text-ink-btn-fg"
                        : "border-border bg-bg text-ink-secondary hover:border-border-strong hover:text-ink"
                    }`}
                  >
                    {cat.shortName}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-5 border-t border-border pt-5 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                Zorluk
              </label>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {(["Tümü", "Kolay", "Orta", "Zor"] as const).map((diff) => {
                  const active = selectedDifficulty === diff;
                  return (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => setSelectedDifficulty(diff)}
                      className={`rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
                        active
                          ? "border-ink-btn bg-ink-btn text-ink-btn-fg"
                          : "border-border bg-bg text-ink-secondary hover:border-border-strong"
                      }`}
                    >
                      {diff}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                Soru Sayısı
              </label>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {[3, 6, 10, 18].map((count) => {
                  const active = questionCount === count;
                  return (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setQuestionCount(count)}
                      className={`rounded-full border px-3.5 py-1.5 font-mono text-[12px] font-medium tabular-nums transition-colors cursor-pointer ${
                        active
                          ? "border-ink-btn bg-ink-btn text-ink-btn-fg"
                          : "border-border bg-bg text-ink-secondary hover:border-border-strong"
                      }`}
                    >
                      {count}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="border-t border-border pt-5">
            <label className="block text-[11px] font-medium uppercase tracking-wider text-ink-muted">
              Mod
            </label>
            <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setMode("instant")}
                className={`rounded-[16px] border p-4 text-left transition-colors cursor-pointer ${
                  mode === "instant"
                    ? "border-ink-btn bg-bg"
                    : "border-border bg-surface hover:border-border-strong"
                }`}
              >
                <p className="flex items-center gap-2 text-[13.5px] font-semibold text-ink">
                  {mode === "instant" && (
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                  )}
                  Anında Kontrol
                </p>
                <p className="mt-1 text-[12px] leading-relaxed text-ink-secondary">
                  Seçim yaptığınızda doğru cevap ve açıklama hemen gösterilir.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMode("exam")}
                className={`rounded-[16px] border p-4 text-left transition-colors cursor-pointer ${
                  mode === "exam"
                    ? "border-ink-btn bg-bg"
                    : "border-border bg-surface hover:border-border-strong"
                }`}
              >
                <p className="flex items-center gap-2 text-[13.5px] font-semibold text-ink">
                  {mode === "exam" && (
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                  )}
                  Sınav Modu
                </p>
                <p className="mt-1 text-[12px] leading-relaxed text-ink-secondary">
                  Tüm sonuçlar ve çözümler testi bitirdiğinizde topluca açılır.
                </p>
              </button>
            </div>
          </div>

          <div className="flex flex-col items-start justify-between gap-4 border-t border-border pt-5 sm:flex-row sm:items-center">
            <p className="text-[12.5px] text-ink-secondary">
              Uygun havuz:{" "}
              <span className="font-mono font-semibold text-ink tabular-nums">
                {matchingPool.length} soru
              </span>
            </p>

            <button
              type="button"
              disabled={matchingPool.length === 0}
              onClick={() => startQuiz()}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-ink-btn px-6 text-[13px] font-medium text-ink-btn-fg transition-colors hover:bg-ink-btn-hover disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" strokeWidth={2} />
              Testi Başlat
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- SUMMARY ---
  if (phase === "summary") {
    const total = quizQuestions.length;
    let correctCount = 0;
    let wrongCount = 0;
    let blankCount = 0;
    const wrongQuestions: Question[] = [];
    const byCategory: Record<string, { total: number; correct: number }> = {};

    for (const q of quizQuestions) {
      const catName = categoryMap[q.categorySlug] ?? "Genel";
      if (!byCategory[catName]) byCategory[catName] = { total: 0, correct: 0 };
      byCategory[catName].total += 1;

      const userAnswer = answers[q.id];
      if (!userAnswer) {
        blankCount += 1;
        wrongQuestions.push(q);
      } else if (userAnswer === q.correctKey) {
        correctCount += 1;
        byCategory[catName].correct += 1;
      } else {
        wrongCount += 1;
        wrongQuestions.push(q);
      }
    }

    const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0;

    return (
      <div className="mx-auto max-w-[920px] px-4 py-6 sm:px-6 sm:py-8">
        <div className="bento-card rounded-[24px] p-6 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                Test tamamlandı
              </p>
              <h1 className="mt-1 text-[24px] font-semibold tracking-tight text-ink sm:text-[28px]">
                Sonuç Özeti
              </h1>
            </div>
            <div className="flex flex-wrap gap-2">
              {wrongQuestions.length > 0 && (
                <button
                  type="button"
                  onClick={() => startQuiz(wrongQuestions)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-ink-btn px-4 text-[12px] font-medium text-ink-btn-fg transition-colors hover:bg-ink-btn-hover cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Yanlışları Tekrar Çöz ({wrongQuestions.length})
                </button>
              )}
              <button
                type="button"
                onClick={() => setPhase("setup")}
                className="card-pill inline-flex h-9 items-center rounded-full px-4 text-[12px] font-medium text-ink transition-colors hover:border-border-strong cursor-pointer"
              >
                Yeni Test
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            <div className="rounded-[16px] border border-border bg-bg p-3.5">
              <p className="text-[11px] text-ink-muted">Başarı</p>
              <p className="mt-1 font-mono text-[22px] font-semibold text-ink tabular-nums">
                %{accuracy}
              </p>
            </div>
            <div className="rounded-[16px] border border-correct-border bg-correct-soft p-3.5">
              <p className="text-[11px] text-correct">Doğru</p>
              <p className="mt-1 font-mono text-[22px] font-semibold text-correct tabular-nums">
                {correctCount}
              </p>
            </div>
            <div className="rounded-[16px] border border-wrong-border bg-wrong-soft p-3.5">
              <p className="text-[11px] text-wrong">Yanlış</p>
              <p className="mt-1 font-mono text-[22px] font-semibold text-wrong tabular-nums">
                {wrongCount}
              </p>
            </div>
            <div className="rounded-[16px] border border-border bg-bg p-3.5">
              <p className="text-[11px] text-ink-muted">Boş</p>
              <p className="mt-1 font-mono text-[22px] font-semibold text-ink-secondary tabular-nums">
                {blankCount}
              </p>
            </div>
            <div className="col-span-2 rounded-[16px] border border-border bg-bg p-3.5 sm:col-span-1">
              <p className="text-[11px] text-ink-muted">Süre</p>
              <p className="mt-1 font-mono text-[22px] font-semibold text-ink tabular-nums">
                {formatTimer(elapsedSeconds)}
              </p>
            </div>
          </div>

          <div className="mt-6 border-t border-border pt-5">
            <h2 className="text-[12px] font-medium uppercase tracking-wider text-ink-muted">
              Kategori Dağılımı
            </h2>
            <div className="mt-3 space-y-2.5">
              {Object.entries(byCategory).map(([name, stat]) => {
                const pct = Math.round((stat.correct / stat.total) * 100);
                return (
                  <div key={name}>
                    <div className="mb-1 flex items-center justify-between text-[12px]">
                      <span className="font-medium text-ink">{name}</span>
                      <span className="font-mono text-ink-muted tabular-nums">
                        {stat.correct}/{stat.total} (%{pct})
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
                      <div
                        className="h-full rounded-full bg-ink-btn transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <section className="mt-6 space-y-3">
          <h2 className="px-1 text-[13px] font-medium tracking-wide text-ink-muted">
            Cevap Anahtarı
          </h2>
          {quizQuestions.map((q, idx) => {
            const userKey = answers[q.id];
            const isCorrect = userKey === q.correctKey;
            const correctOpt = q.options.find((o) => o.key === q.correctKey);

            return (
              <article
                key={q.id}
                className="bento-card rounded-[20px] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-ink-muted tabular-nums">
                      #{idx + 1}
                    </span>
                    <span className="card-pill rounded-full px-2.5 py-0.5 text-ink-secondary">
                      {categoryMap[q.categorySlug] ?? "Genel"}
                    </span>
                  </div>
                  <span
                    className={`font-medium ${
                      !userKey
                        ? "text-ink-muted"
                        : isCorrect
                          ? "text-correct"
                          : "text-wrong"
                    }`}
                  >
                    {!userKey
                      ? "Boş"
                      : isCorrect
                        ? "Doğru"
                        : `Yanlış (${userKey})`}
                  </span>
                </div>

                <h3 className="mt-2.5 text-[14.5px] font-medium leading-relaxed text-ink">
                  <Link
                    href={`/soru/${q.slug}`}
                    className="hover:text-accent transition-colors"
                  >
                    {q.prompt}
                  </Link>
                </h3>

                <p className="mt-2 text-[13px] text-ink">
                  <span className="font-mono font-semibold text-correct">
                    {q.correctKey})
                  </span>{" "}
                  {correctOpt?.text}
                </p>

                <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-secondary">
                  {q.explanation}
                </p>
              </article>
            );
          })}
        </section>
      </div>
    );
  }

  // --- ACTIVE ---
  if (!currentQuestion) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <p className="text-[13.5px] text-ink-secondary">
          Seçilen filtrede soru bulunamadı.
        </p>
        <button
          type="button"
          onClick={() => setPhase("setup")}
          className="mt-4 inline-flex h-9 items-center rounded-full bg-ink-btn px-5 text-[12px] font-medium text-ink-btn-fg cursor-pointer"
        >
          Ayarlara dön
        </button>
      </div>
    );
  }

  const answeredCount = Object.keys(answers).length;
  const progressPct = Math.round(
    ((currentIndex + 1) / quizQuestions.length) * 100
  );
  const isCurrentBookmarked = bookmarkSet.has(currentQuestion.id);
  const isCurrentFlagged = Boolean(flagged[currentQuestion.id]);

  return (
    <div className="mx-auto max-w-[920px] px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={() => setPhase("setup")}
          className="card-pill inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[12px] font-medium text-ink-secondary transition-colors hover:text-ink cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
          Ayarlar
        </button>

        <div className="flex items-center gap-2">
          <span className="font-mono text-[12px] text-ink-secondary tabular-nums">
            <strong className="text-ink">{currentIndex + 1}</strong> /{" "}
            {quizQuestions.length}
          </span>

          <button
            type="button"
            onClick={() => setShowTimer((t) => !t)}
            aria-label={showTimer ? "Sayacı gizle" : "Sayacı göster"}
            className="card-pill inline-flex h-8 items-center gap-1.5 rounded-full px-3 font-mono text-[11.5px] text-ink-secondary tabular-nums cursor-pointer"
          >
            <Clock className="h-3 w-3" strokeWidth={1.75} />
            {showTimer ? formatTimer(elapsedSeconds) : "Gizli"}
            {showTimer ? (
              <EyeOff className="h-3 w-3 text-ink-muted" />
            ) : (
              <Eye className="h-3 w-3 text-ink-muted" />
            )}
          </button>

          <button
            type="button"
            onClick={handleFinish}
            className="inline-flex h-8 items-center rounded-full bg-ink-btn px-3.5 text-[11.5px] font-medium text-ink-btn-fg transition-colors hover:bg-ink-btn-hover cursor-pointer"
          >
            Bitir
          </button>
        </div>
      </div>

      {/* Minimal Flat Progress Track */}
      <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
        <div
          className="h-full rounded-full bg-ink-btn transition-all duration-200"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <article className="bento-card rounded-[24px] p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="card-pill rounded-full px-2.5 py-0.5 text-[11px] font-medium text-ink">
              {categoryMap[currentQuestion.categorySlug] ?? "Genel"}
            </span>
            <DifficultyBadge difficulty={currentQuestion.difficulty} />
            <span className="text-[11px] text-ink-muted">
              {currentQuestion.topic}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                setFlagged((prev) => ({
                  ...prev,
                  [currentQuestion.id]: !prev[currentQuestion.id],
                }))
              }
              aria-label="Sonra bakmak için işaretle"
              className={`card-pill inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-[11px] transition-colors cursor-pointer ${
                isCurrentFlagged
                  ? "border-warn-border bg-warn-soft text-warn"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              <Flag className="h-3 w-3" strokeWidth={1.75} />
              <span className="hidden sm:inline">
                {isCurrentFlagged ? "İşaretli" : "İşaretle"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => toggleBookmark(currentQuestion.id)}
              aria-label={isCurrentBookmarked ? "Kaydı kaldır" : "Kaydet"}
              className={`card-pill inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors cursor-pointer ${
                isCurrentBookmarked
                  ? "border-accent-border bg-accent-soft text-accent"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              <Bookmark
                className="h-3.5 w-3.5"
                strokeWidth={1.75}
                fill={isCurrentBookmarked ? "currentColor" : "none"}
              />
            </button>
          </div>
        </div>

        {currentQuestion.passage && (
          <div className="mt-5 rounded-[16px] border border-border bg-bg p-4 text-[14px] leading-relaxed text-ink-secondary whitespace-pre-line">
            {currentQuestion.passage}
          </div>
        )}

        <h1 className="mt-5 text-[18px] font-medium leading-relaxed tracking-tight text-ink sm:text-[20px]">
          {currentQuestion.prompt}
        </h1>

        <div className="mt-5 space-y-2">
          {currentQuestion.options.map((option) => {
            const isSelected = currentAnswer === option.key;
            const isCorrect = option.key === currentQuestion.correctKey;

            let cardStyle =
              "border-border bg-bg text-ink hover:border-border-strong hover:bg-surface";
            let keyStyle = "border-border bg-surface text-ink-secondary";

            if (showFeedback) {
              if (isCorrect) {
                cardStyle = "border-correct-border bg-correct-soft text-ink";
                keyStyle =
                  "border-correct bg-correct text-white dark:text-[#111111]";
              } else if (isSelected && !isCorrect) {
                cardStyle = "border-wrong-border bg-wrong-soft text-ink";
                keyStyle =
                  "border-wrong bg-wrong text-white dark:text-[#111111]";
              } else {
                cardStyle = "border-border bg-bg text-ink-muted opacity-65";
              }
            } else if (isSelected) {
              cardStyle = "border-ink-btn bg-surface text-ink";
              keyStyle = "border-ink-btn bg-ink-btn text-ink-btn-fg";
            }

            return (
              <button
                key={option.key}
                type="button"
                onClick={() => handleSelectOption(option.key)}
                className={`flex w-full items-center gap-3 rounded-[16px] border px-3.5 py-3 text-left transition-colors cursor-pointer ${cardStyle}`}
              >
                <span
                  className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-[11px] font-semibold ${keyStyle}`}
                >
                  {option.key}
                </span>
                <span className="flex-1 text-[14px] leading-snug">
                  {option.text}
                </span>
                {showFeedback && isCorrect && (
                  <CheckCircle2
                    className="h-4.5 w-4.5 shrink-0 text-correct"
                    strokeWidth={2}
                  />
                )}
                {showFeedback && isSelected && !isCorrect && (
                  <XCircle
                    className="h-4.5 w-4.5 shrink-0 text-wrong"
                    strokeWidth={2}
                  />
                )}
              </button>
            );
          })}
        </div>

        {showFeedback && (
          <div
            aria-live="polite"
            className={`mt-5 rounded-[18px] border p-5 ${
              currentAnswer === currentQuestion.correctKey
                ? "border-correct-border bg-correct-soft"
                : "border-wrong-border bg-wrong-soft"
            }`}
          >
            <p
              className={`text-[13px] font-semibold ${
                currentAnswer === currentQuestion.correctKey
                  ? "text-correct"
                  : "text-wrong"
              }`}
            >
              {currentAnswer === currentQuestion.correctKey
                ? `Doğru (${currentQuestion.correctKey})`
                : `Yanlış. Doğru seçenek: ${currentQuestion.correctKey}`}
            </p>
            <p className="mt-2 text-[14px] leading-relaxed text-ink whitespace-pre-line">
              {currentQuestion.explanation}
            </p>
            <div className="mt-3 flex items-start gap-2 rounded-[12px] border border-border bg-surface p-3 text-[12.5px] text-ink-secondary">
              <Lightbulb
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent"
                strokeWidth={2}
              />
              <span>
                <strong className="font-semibold text-ink">Kısa not:</strong>{" "}
                {currentQuestion.keyTakeaway}
              </span>
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-border pt-4">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            className="card-pill inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[12px] font-medium text-ink disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
            Önceki
          </button>

          <p className="hidden font-mono text-[11px] text-ink-muted tabular-nums sm:block">
            {answeredCount}/{quizQuestions.length} · A–E · ← →
          </p>

          {currentIndex < quizQuestions.length - 1 ? (
            <button
              type="button"
              onClick={() =>
                setCurrentIndex((i) =>
                  Math.min(quizQuestions.length - 1, i + 1)
                )
              }
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-ink-btn px-5 text-[12px] font-medium text-ink-btn-fg transition-colors hover:bg-ink-btn-hover cursor-pointer"
            >
              Sonraki
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-ink-btn px-5 text-[12px] font-medium text-ink-btn-fg transition-colors hover:bg-ink-btn-hover cursor-pointer"
            >
              Sonucu Gör
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          )}
        </div>
      </article>

      <div className="bento-card mt-3.5 flex flex-wrap items-center gap-1.5 rounded-[20px] p-3.5">
        {quizQuestions.map((q, idx) => {
          const ans = answers[q.id];
          const isCurrent = idx === currentIndex;
          const isFlag = Boolean(flagged[q.id]);

          let pillClass = "border-border bg-bg text-ink-secondary";
          if (isCurrent) {
            pillClass = "border-ink-btn bg-ink-btn text-ink-btn-fg";
          } else if (isFlag) {
            pillClass = "border-warn-border bg-warn-soft text-warn";
          } else if (ans) {
            if (mode === "instant") {
              pillClass =
                ans === q.correctKey
                  ? "border-correct-border bg-correct-soft text-correct"
                  : "border-wrong-border bg-wrong-soft text-wrong";
            } else {
              pillClass = "border-accent-border bg-accent-soft text-accent";
            }
          }

          return (
            <button
              key={q.id}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              aria-label={`${idx + 1}. soruya git`}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full border font-mono text-[11px] font-medium tabular-nums transition-colors cursor-pointer ${pillClass}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}
