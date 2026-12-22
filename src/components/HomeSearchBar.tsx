"use client";

import { ArrowRight, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function HomeSearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/sorular?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/sorular");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      aria-label="Soru ve konu arama"
      className="flex w-full items-center gap-2 rounded-full border border-border bg-bg p-1 pl-4 transition-colors focus-within:border-border-strong focus-within:bg-surface"
    >
      <Search
        className="h-3.5 w-3.5 shrink-0 text-ink-muted"
        strokeWidth={1.75}
        aria-hidden="true"
      />
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Konu veya soru ara (ör. bağlaç, HTTP 403, TBMM)..."
        aria-label="Konu veya soru ara"
        className="h-9 min-w-0 flex-1 border-0 bg-transparent text-[13px] text-ink outline-none placeholder:text-ink-muted focus:outline-none focus-visible:outline-none"
      />
      <button
        type="submit"
        aria-label="Ara"
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink-btn text-ink-btn-fg transition-colors hover:bg-ink-btn-hover cursor-pointer"
      >
        <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
      </button>
    </form>
  );
}
