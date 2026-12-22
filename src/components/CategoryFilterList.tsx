"use client";

import { useMemo, useState } from "react";
import type { Difficulty, Question } from "@/lib/types";
import { QuestionRowCard } from "./QuestionRowCard";
import { Select } from "./ui/select";

interface CategoryFilterListProps {
  questions: Question[];
  categoryName: string;
  topics: string[];
}

const DIFFICULTIES: Array<"Tümü" | Difficulty> = ["Tümü", "Kolay", "Orta", "Zor"];

export function CategoryFilterList({
  questions,
  categoryName,
  topics,
}: CategoryFilterListProps) {
  const [selectedTopic, setSelectedTopic] = useState<string>("Tümü");
  const [selectedDifficulty, setSelectedDifficulty] = useState<"Tümü" | Difficulty>("Tümü");
  const [sortBy, setSortBy] = useState<"popular" | "newest">("popular");

  const filtered = useMemo(() => {
    const list = questions.filter((q) => {
      const topicMatch = selectedTopic === "Tümü" || q.topic === selectedTopic;
      const diffMatch =
        selectedDifficulty === "Tümü" || q.difficulty === selectedDifficulty;
      return topicMatch && diffMatch;
    });

    if (sortBy === "popular") {
      return [...list].sort((a, b) => b.views - a.views);
    }
    return [...list].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [questions, selectedTopic, selectedDifficulty, sortBy]);

  return (
    <div>
      <div className="bento-card flex flex-col gap-3 rounded-[20px] p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {["Tümü", ...topics].map((topic) => {
            const active = selectedTopic === topic;
            return (
              <button
                key={topic}
                type="button"
                onClick={() => setSelectedTopic(topic)}
                className={`rounded-full border px-3 py-1 text-[11.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? "border-ink-btn bg-ink-btn text-ink-btn-fg"
                    : "border-border bg-bg text-ink-secondary hover:border-border-strong hover:text-ink"
                }`}
              >
                {topic}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            ariaLabel="Zorluk filtresi"
            size="sm"
            value={selectedDifficulty}
            onValueChange={(value) =>
              setSelectedDifficulty(value as "Tümü" | Difficulty)
            }
            options={DIFFICULTIES.map((diff) => ({
              value: diff,
              label: diff,
            }))}
          />

          <Select
            ariaLabel="Sıralama"
            size="sm"
            value={sortBy}
            onValueChange={(value) => setSortBy(value as "popular" | "newest")}
            options={[
              { value: "popular", label: "Popüler" },
              { value: "newest", label: "En yeni" },
            ]}
          />
        </div>
      </div>

      <p className="mt-4 px-1 font-mono text-[11px] text-ink-muted tabular-nums">
        {filtered.length} soru listeleniyor
      </p>

      {filtered.length === 0 ? (
        <div className="bento-card mt-3 rounded-[24px] p-10 text-center">
          <p className="text-[14px] font-medium text-ink">
            Bu filtrelerle eşleşen soru bulunamadı.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedTopic("Tümü");
              setSelectedDifficulty("Tümü");
            }}
            className="card-pill mt-3 inline-flex h-8 items-center rounded-full px-4 text-[11.5px] font-medium text-ink cursor-pointer"
          >
            Filtreleri temizle
          </button>
        </div>
      ) : (
        <div className="mt-3 grid gap-3.5 md:grid-cols-2">
          {filtered.map((question) => (
            <QuestionRowCard
              key={question.id}
              question={question}
              categoryName={categoryName}
              showQuickAnswer
            />
          ))}
        </div>
      )}
    </div>
  );
}
