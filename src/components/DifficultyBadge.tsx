import type { Difficulty } from "@/lib/types";

interface DifficultyBadgeProps {
  difficulty: Difficulty;
}

const DOT_COLORS: Record<Difficulty, string> = {
  Kolay: "bg-correct",
  Orta: "bg-accent",
  Zor: "bg-wrong",
};

export function DifficultyBadge({ difficulty }: DifficultyBadgeProps) {
  return (
    <span className="card-pill inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10.5px] font-medium text-ink-secondary whitespace-nowrap">
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${DOT_COLORS[difficulty]}`}
      />
      {difficulty}
    </span>
  );
}
