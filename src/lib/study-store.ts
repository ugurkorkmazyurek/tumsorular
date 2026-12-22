"use client";

import type { OptionKey } from "./types";

const BOOKMARKS_KEY = "tumsorular_bookmarks_v1";
const ATTEMPTS_KEY = "tumsorular_attempts_v1";

export interface QuestionAttempt {
  selectedKey: OptionKey;
  isCorrect: boolean;
  answeredAt: number;
}

export type AttemptMap = Record<string, QuestionAttempt>;

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event("tumsorular:storage"));
  } catch {
    // ignore quota/private mode errors
  }
}

export function getBookmarks(): string[] {
  return safeRead<string[]>(BOOKMARKS_KEY, []);
}

export function isBookmarked(questionId: string): boolean {
  return getBookmarks().includes(questionId);
}

export function toggleBookmark(questionId: string): boolean {
  const current = getBookmarks();
  const exists = current.includes(questionId);
  const next = exists
    ? current.filter((id) => id !== questionId)
    : [...current, questionId];
  safeWrite(BOOKMARKS_KEY, next);
  return !exists;
}

export function getAttempts(): AttemptMap {
  return safeRead<AttemptMap>(ATTEMPTS_KEY, {});
}

export function saveAttempt(
  questionId: string,
  selectedKey: OptionKey,
  isCorrect: boolean
): void {
  const current = getAttempts();
  current[questionId] = {
    selectedKey,
    isCorrect,
    answeredAt: Date.now(),
  };
  safeWrite(ATTEMPTS_KEY, current);
}

export function clearAttempts(): void {
  safeWrite<AttemptMap>(ATTEMPTS_KEY, {});
}
