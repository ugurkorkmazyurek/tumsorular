"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";

function subscribe(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

function getSnapshot() {
  return document.documentElement.classList.contains("dark");
}

function getServerSnapshot() {
  return false;
}

export function ThemeToggle() {
  const isDark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const handleToggle = () => {
    const nextDark = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", nextDark);
    try {
      window.localStorage.setItem("tumsorular_theme", nextDark ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isDark ? "Açık temaya geç" : "Koyu temaya geç"}
      title={isDark ? "Açık okuma modu" : "Koyu okuma modu"}
      className="card-pill inline-flex h-9 w-9 items-center justify-center rounded-full text-ink transition-colors hover:border-border-strong cursor-pointer"
    >
      {isDark ? (
        <Sun className="h-[15px] w-[15px]" strokeWidth={1.75} />
      ) : (
        <Moon className="h-[15px] w-[15px]" strokeWidth={1.75} />
      )}
    </button>
  );
}
