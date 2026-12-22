"use client";

import {
  ArrowUpRight,
  Bookmark,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  Lightbulb,
  RotateCcw,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { getBookmarks, saveAttempt, toggleBookmark } from "@/lib/study-store";
import type { OptionKey, Question } from "@/lib/types";
import { DifficultyBadge } from "./DifficultyBadge";

interface InteractiveQuestionBoxProps {
  question: Question;
  categoryName: string;
  showDetailLink?: boolean;
  enableKeyboard?: boolean;
  headingLevel?: "h1" | "h2" | "h3";
}

function subscribeStorage(callback: () => void) {
  window.addEventListener("tumsorular:storage", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("tumsorular:storage", callback);
    window.removeEventListener("storage", callback);
  };
}

export function InteractiveQuestionBox({
  question,
  categoryName,
  showDetailLink = false,
  enableKeyboard = false,
  headingLevel = "h2",
}: InteractiveQuestionBoxProps) {
  const [selected, setSelected] = useState<OptionKey | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);

  const bookmarked = useSyncExternalStore(
    subscribeStorage,
    () => getBookmarks().includes(question.id),
    () => false
  );

  const isAnswered = selected !== null || revealed;
  const isCorrect = selected === question.correctKey;

  const handleSelect = (key: OptionKey) => {
    if (revealed && selected === null) return;
    setSelected(key);
    setRevealed(true);
    saveAttempt(question.id, key, key === question.correctKey);
  };

  const handleReset = () => {
    setSelected(null);
    setRevealed(false);
  };

  const handleCopyLink = async () => {
    try {
      const url = `${window.location.origin}/soru/${question.slug}`;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  useEffect(() => {
    if (!enableKeyboard) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      const key = event.key.toUpperCase();
      const optionKeys: OptionKey[] = ["A", "B", "C", "D", "E"];
      const digitMap: Record<string, OptionKey> = {
        "1": "A",
        "2": "B",
        "3": "C",
        "4": "D",
        "5": "E",
      };
      const matchedKey = optionKeys.includes(key as OptionKey)
        ? (key as OptionKey)
        : digitMap[key];

      if (matchedKey && question.options.some((o) => o.key === matchedKey)) {
        event.preventDefault();
        setSelected(matchedKey);
        setRevealed(true);
        saveAttempt(question.id, matchedKey, matchedKey === question.correctKey);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enableKeyboard, question]);

  const HeadingTag = headingLevel;

  return (
    <article className="bento-card rounded-[24px] p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <Link
            href={`/kategori/${question.categorySlug}`}
            className="card-pill rounded-full px-3 py-1 text-[11px] font-medium text-ink transition-colors hover:border-border-strong"
          >
            {categoryName}
          </Link>
          <DifficultyBadge difficulty={question.difficulty} />
          <span className="px-1.5 text-[11.5px] text-ink-muted">
            {question.topic}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="mr-1 hidden font-mono text-[11px] text-ink-muted tabular-nums sm:inline">
            {question.code}
          </span>
          <button
            type="button"
            onClick={() => toggleBookmark(question.id)}
            aria-label={bookmarked ? "Kaydı kaldır" : "Soruyu kaydet"}
            title={bookmarked ? "Kaydedilenlerden çıkar" : "Soruyu kaydet"}
            className={`card-pill inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors cursor-pointer ${
              bookmarked
                ? "border-accent-border bg-accent-soft text-accent"
                : "text-ink-muted hover:border-border-strong hover:text-ink"
            }`}
          >
            <Bookmark
              className="h-3.5 w-3.5"
              strokeWidth={1.75}
              fill={bookmarked ? "currentColor" : "none"}
            />
          </button>
          <button
            type="button"
            onClick={handleCopyLink}
            aria-label="Soru bağlantısını kopyala"
            title="Bağlantıyı kopyala"
            className="card-pill inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[11px] font-medium text-ink-secondary transition-colors hover:border-border-strong hover:text-ink cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-correct" strokeWidth={2.2} />
                <span className="text-correct">Kopyalandı</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" strokeWidth={1.75} />
                <span className="hidden sm:inline">Paylaş</span>
              </>
            )}
          </button>
        </div>
      </div>

      {question.passage && (
        <div className="mt-5 rounded-[16px] border border-border bg-bg p-4 text-[14px] leading-relaxed text-ink-secondary whitespace-pre-line">
          {question.passage}
        </div>
      )}

      <HeadingTag className="mt-5 text-[18px] font-medium leading-relaxed tracking-tight text-ink sm:text-[20px]">
        {question.prompt}
      </HeadingTag>

      <div
        role="group"
        aria-label="Cevap seçenekleri"
        className="mt-5 space-y-2"
      >
        {question.options.map((option) => {
          const isOptionSelected = selected === option.key;
          const isOptionCorrect = option.key === question.correctKey;

          let optionClass =
            "border-border bg-bg text-ink hover:border-border-strong hover:bg-surface";
          let keyBadgeClass = "border-border bg-surface text-ink-secondary";

          if (revealed) {
            if (isOptionCorrect) {
              optionClass = "border-correct-border bg-correct-soft text-ink";
              keyBadgeClass =
                "border-correct bg-correct text-white dark:text-[#111111]";
            } else if (isOptionSelected && !isOptionCorrect) {
              optionClass = "border-wrong-border bg-wrong-soft text-ink";
              keyBadgeClass =
                "border-wrong bg-wrong text-white dark:text-[#111111]";
            } else {
              optionClass = "border-border bg-bg text-ink-muted opacity-65";
            }
          }

          return (
            <button
              key={option.key}
              type="button"
              onClick={() => handleSelect(option.key)}
              className={`flex w-full items-center gap-3 rounded-[16px] border px-3.5 py-3 text-left transition-colors cursor-pointer ${optionClass}`}
            >
              <span
                className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-[11px] font-semibold ${keyBadgeClass}`}
              >
                {option.key}
              </span>
              <span className="flex-1 text-[14px] leading-snug">
                {option.text}
              </span>
              {revealed && isOptionCorrect && (
                <CheckCircle2
                  className="h-4.5 w-4.5 shrink-0 text-correct"
                  strokeWidth={2}
                  aria-label="Doğru cevap"
                />
              )}
              {revealed && isOptionSelected && !isOptionCorrect && (
                <XCircle
                  className="h-4.5 w-4.5 shrink-0 text-wrong"
                  strokeWidth={2}
                  aria-label="Seçtiğiniz yanlış cevap"
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {!revealed ? (
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="card-pill inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[12px] font-medium text-ink transition-colors hover:border-border-strong cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5 text-ink-secondary" strokeWidth={1.75} />
              Çözümü göster
            </button>
          ) : (
            <button
              type="button"
              onClick={handleReset}
              className="card-pill inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[12px] font-medium text-ink transition-colors hover:border-border-strong cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
              Tekrar dene
            </button>
          )}

          {showDetailLink && (
            <Link
              href={`/soru/${question.slug}`}
              className="inline-flex h-9 items-center gap-1 rounded-full px-3 text-[12px] font-medium text-ink-secondary transition-colors hover:text-ink"
            >
              Soru sayfası
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Link>
          )}
        </div>

        {enableKeyboard && (
          <p className="hidden text-[11px] text-ink-muted sm:block">
            Kısayol:{" "}
            <kbd className="card-pill rounded-full px-1.5 py-0.5 font-mono text-[10px]">
              A–E
            </kbd>
          </p>
        )}
      </div>

      {isAnswered && (
        <section
          id="cozum"
          aria-live="polite"
          className={`mt-5 rounded-[18px] border p-5 ${
            selected === null
              ? "border-border bg-bg"
              : isCorrect
                ? "border-correct-border bg-correct-soft"
                : "border-wrong-border bg-wrong-soft"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p
              className={`text-[13px] font-semibold ${
                selected === null
                  ? "text-ink"
                  : isCorrect
                    ? "text-correct"
                    : "text-wrong"
              }`}
            >
              {selected === null
                ? `Doğru cevap: ${question.correctKey} seçeneği`
                : isCorrect
                  ? `Doğru cevapladınız (${question.correctKey})`
                  : `Yanlış. Doğru seçenek: ${question.correctKey}`}
            </p>
            <span className="font-mono text-[11px] text-ink-muted tabular-nums">
              %{question.solveRate} başarı
            </span>
          </div>

          <p className="mt-2.5 text-[14px] leading-relaxed text-ink whitespace-pre-line">
            {question.explanation}
          </p>

          <div className="mt-3.5 flex items-start gap-2 rounded-[12px] border border-border bg-surface p-3 text-[12.5px] leading-relaxed text-ink-secondary">
            <Lightbulb
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent"
              strokeWidth={2}
            />
            <div>
              <span className="font-semibold text-ink">Kısa not: </span>
              {question.keyTakeaway}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}
