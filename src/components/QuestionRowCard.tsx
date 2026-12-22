"use client";

import { ArrowUpRight, Bookmark, CheckCircle2, XCircle } from "lucide-react";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { formatTurkishNumber } from "@/lib/seo";
import { getAttempts, getBookmarks } from "@/lib/study-store";
import type { Question } from "@/lib/types";
import { DifficultyBadge } from "./DifficultyBadge";

interface QuestionRowCardProps {
  question: Question;
  categoryName: string;
  showQuickAnswer?: boolean;
}

function subscribeStorage(callback: () => void) {
  window.addEventListener("tumsorular:storage", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("tumsorular:storage", callback);
    window.removeEventListener("storage", callback);
  };
}

export function QuestionRowCard({
  question,
  categoryName,
  showQuickAnswer = false,
}: QuestionRowCardProps) {
  const statusKey = useSyncExternalStore(
    subscribeStorage,
    () => {
      const bookmarked = getBookmarks().includes(question.id);
      const attempt = getAttempts()[question.id];
      const attemptState = attempt
        ? attempt.isCorrect
          ? "correct"
          : "wrong"
        : "none";
      return `${bookmarked ? "1" : "0"}-${attemptState}`;
    },
    () => "0-none"
  );

  const [isSavedFlag, attemptState] = statusKey.split("-");
  const isSaved = isSavedFlag === "1";

  return (
    <article className="bento-card bento-card-hover group flex flex-col justify-between rounded-[24px] p-5">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <Link
              href={`/kategori/${question.categorySlug}`}
              className="card-pill rounded-full px-2.5 py-0.5 text-[10.5px] font-medium text-ink transition-colors hover:border-border-strong"
            >
              {categoryName}
            </Link>
            <DifficultyBadge difficulty={question.difficulty} />
            <span className="text-[11px] text-ink-muted">{question.topic}</span>
          </div>

          <Link
            href={`/soru/${question.slug}`}
            aria-label={`${question.title} sorusuna git`}
            className="card-pill flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ink-muted transition-colors duration-200 group-hover:border-ink-btn group-hover:bg-ink-btn group-hover:text-ink-btn-fg"
          >
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Link>
        </div>

        <h3 className="mt-3.5 text-[15px] font-medium leading-snug text-ink">
          <Link
            href={`/soru/${question.slug}`}
            className="transition-colors hover:text-accent"
          >
            {question.title}
          </Link>
        </h3>

        <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-ink-secondary">
          {question.prompt}
        </p>

        {showQuickAnswer && (
          <details className="mt-3.5 rounded-[14px] border border-border bg-bg px-3.5 py-2.5">
            <summary className="cursor-pointer select-none text-[11.5px] font-medium text-ink-secondary hover:text-ink">
              Kısa cevabı gör
            </summary>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink">
              <span className="font-mono font-semibold text-correct">
                {question.correctKey})
              </span>{" "}
              {question.shortAnswer}
            </p>
          </details>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 pt-1 text-[11px] text-ink-muted">
        <div className="flex items-center gap-2 font-mono tabular-nums">
          <span>{formatTurkishNumber(question.views)}</span>
          <span aria-hidden="true">·</span>
          <span>%{question.solveRate}</span>
          <span aria-hidden="true" className="hidden sm:inline">·</span>
          <span className="hidden sm:inline">{question.code}</span>
        </div>

        <div className="flex items-center gap-1.5">
          {attemptState === "correct" && (
            <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-correct">
              <CheckCircle2 className="h-3 w-3" strokeWidth={2} />
              Doğru
            </span>
          )}
          {attemptState === "wrong" && (
            <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-wrong">
              <XCircle className="h-3 w-3" strokeWidth={2} />
              Yanlış
            </span>
          )}
          {isSaved && (
            <Bookmark
              className="h-3.5 w-3.5 text-accent"
              strokeWidth={1.75}
              fill="currentColor"
              aria-label="Kaydedilmiş soru"
            />
          )}
        </div>
      </div>
    </article>
  );
}
