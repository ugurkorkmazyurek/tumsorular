"use client";

import { RotateCcw, Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useMemo, useState, useSyncExternalStore } from "react";
import { getAttempts, getBookmarks } from "@/lib/study-store";
import type { Category, Difficulty, Question } from "@/lib/types";
import { QuestionRowCard } from "./QuestionRowCard";
import { Select } from "./ui/select";

interface QuestionBankBrowserProps {
  questions: Question[];
  categories: Category[];
}

type StatusFilter = "tumu" | "kaydedilen" | "cozulen" | "yanlis";

function subscribeStorage(callback: () => void) {
  window.addEventListener("tumsorular:storage", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("tumsorular:storage", callback);
    window.removeEventListener("storage", callback);
  };
}

export function QuestionBankBrowser({
  questions,
  categories,
}: QuestionBankBrowserProps) {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";
  const initialCategory = searchParams.get("kategori") ?? "tumu";
  const initialStatus = (searchParams.get("durum") as StatusFilter | null) ?? "tumu";

  const [query, setQuery] = useState(initialQuery);
  const [categorySlug, setCategorySlug] = useState(initialCategory);
  const [difficulty, setDifficulty] = useState<"Tümü" | Difficulty>("Tümü");
  const [status, setStatus] = useState<StatusFilter>(
    ["tumu", "kaydedilen", "cozulen", "yanlis"].includes(initialStatus)
      ? initialStatus
      : "tumu"
  );

  const storageSignature = useSyncExternalStore(
    subscribeStorage,
    () =>
      JSON.stringify({
        bookmarks: getBookmarks(),
        attempts: getAttempts(),
      }),
    () => JSON.stringify({ bookmarks: [], attempts: {} })
  );

  const { bookmarks, attempts } = useMemo(() => {
    const parsed = JSON.parse(storageSignature) as {
      bookmarks: string[];
      attempts: Record<string, { isCorrect: boolean }>;
    };
    return parsed;
  }, [storageSignature]);

  const categoryMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of categories) {
      map[c.slug] = c.shortName;
    }
    return map;
  }, [categories]);

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("tr-TR");
    return questions.filter((q) => {
      if (categorySlug !== "tumu" && q.categorySlug !== categorySlug) {
        return false;
      }
      if (difficulty !== "Tümü" && q.difficulty !== difficulty) {
        return false;
      }
      if (status === "kaydedilen" && !bookmarks.includes(q.id)) {
        return false;
      }
      if (status === "cozulen" && !attempts[q.id]) {
        return false;
      }
      if (
        status === "yanlis" &&
        (!attempts[q.id] || attempts[q.id].isCorrect)
      ) {
        return false;
      }
      if (normalizedQuery) {
        const haystack = [
          q.title,
          q.prompt,
          q.topic,
          q.code,
          categoryMap[q.categorySlug] ?? "",
          ...q.tags,
        ]
          .join(" ")
          .toLocaleLowerCase("tr-TR");
        if (!haystack.includes(normalizedQuery)) return false;
      }
      return true;
    });
  }, [questions, query, categorySlug, difficulty, status, bookmarks, attempts, categoryMap]);

  const hasFilters =
    query.trim() !== "" ||
    categorySlug !== "tumu" ||
    difficulty !== "Tümü" ||
    status !== "tumu";

  const resetAll = () => {
    setQuery("");
    setCategorySlug("tumu");
    setDifficulty("Tümü");
    setStatus("tumu");
  };

  return (
    <div>
      <div className="bento-card space-y-3 rounded-[24px] p-4">
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Soru, konu, etiket veya kod ara..."
              aria-label="Sorularda ara"
              className="h-10 w-full rounded-full border border-border bg-bg pl-9 pr-4 text-[13px] text-ink outline-none placeholder:text-ink-muted focus:border-border-strong focus:bg-surface focus:outline-none focus-visible:outline-none"
            />
          </div>

          <div className="flex gap-2">
            <Select
              ariaLabel="Kategori filtresi"
              value={categorySlug}
              onValueChange={setCategorySlug}
              options={[
                { value: "tumu", label: "Tüm Kategoriler" },
                ...categories.map((cat) => ({
                  value: cat.slug,
                  label: cat.name,
                })),
              ]}
            />

            <Select
              ariaLabel="Zorluk filtresi"
              value={difficulty}
              onValueChange={(value) =>
                setDifficulty(value as "Tümü" | Difficulty)
              }
              options={[
                { value: "Tümü", label: "Seviye" },
                { value: "Kolay", label: "Kolay" },
                { value: "Orta", label: "Orta" },
                { value: "Zor", label: "Zor" },
              ]}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "tumu", label: "Tümü" },
                { id: "kaydedilen", label: `Kaydedilenler (${bookmarks.length})` },
                { id: "cozulen", label: `Çözdüklerim (${Object.keys(attempts).length})` },
                {
                  id: "yanlis",
                  label: `Yanlışlarım (${
                    Object.values(attempts).filter((a) => !a.isCorrect).length
                  })`,
                },
              ] as const
            ).map((tab) => {
              const active = status === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatus(tab.id)}
                  className={`rounded-full border px-3 py-1 text-[11.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? "border-ink-btn bg-ink-btn text-ink-btn-fg"
                      : "border-border bg-bg text-ink-secondary hover:border-border-strong hover:text-ink"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-medium text-ink-muted hover:text-ink cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
              Temizle
            </button>
          )}
        </div>
      </div>

      <p className="mt-4 px-1 font-mono text-[11px] text-ink-muted tabular-nums">
        {filtered.length} soru listeleniyor
      </p>

      {filtered.length === 0 ? (
        <div className="bento-card mt-3 rounded-[24px] p-12 text-center">
          <p className="text-[14px] font-medium text-ink">
            Arama kriterlerinize uygun soru bulunamadı.
          </p>
          <p className="mt-1 text-[13px] text-ink-secondary">
            Farklı bir anahtar kelime deneyebilir veya filtreleri sıfırlayabilirsiniz.
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={resetAll}
              className="card-pill mt-4 inline-flex h-9 items-center rounded-full px-4 text-[12px] font-medium text-ink cursor-pointer"
            >
              Tüm soruları göster
            </button>
          )}
        </div>
      ) : (
        <div className="mt-3 grid gap-3.5 md:grid-cols-2">
          {filtered.map((question) => (
            <QuestionRowCard
              key={question.id}
              question={question}
              categoryName={categoryMap[question.categorySlug] ?? "Genel"}
              showQuickAnswer
            />
          ))}
        </div>
      )}
    </div>
  );
}
