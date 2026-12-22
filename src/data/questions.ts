import fs from "node:fs";
import path from "node:path";
import type { Category, FaqItem, Question, QuizPreset } from "@/lib/types";

const CONTENT_DIR = path.join(process.cwd(), "content");
const QUESTIONS_DIR = path.join(CONTENT_DIR, "questions");

function readJsonFile<T>(filePath: string): T {
  const raw = fs.readFileSync(filePath, "utf8");
  return JSON.parse(raw) as T;
}

function loadCategories(): Category[] {
  return readJsonFile<Category[]>(path.join(CONTENT_DIR, "categories.json"));
}

function loadQuestions(): Question[] {
  if (!fs.existsSync(QUESTIONS_DIR)) return [];

  const files = fs
    .readdirSync(QUESTIONS_DIR)
    .filter((file) => file.endsWith(".json") && !file.startsWith("_"))
    .sort((a, b) => a.localeCompare(b, "en"));

  const all: Question[] = [];
  const seenSlugs = new Set<string>();
  const seenIds = new Set<string>();

  for (const file of files) {
    const filePath = path.join(QUESTIONS_DIR, file);
    const parsed = readJsonFile<Question | Question[]>(filePath);
    const items = Array.isArray(parsed) ? parsed : [parsed];

    for (const item of items) {
      if (!item || !item.slug || !item.id) {
        throw new Error(`Geçersiz soru kaydı: ${filePath}`);
      }
      if (seenSlugs.has(item.slug)) {
        throw new Error(`Tekrarlanan soru slug değeri (${item.slug}): ${file}`);
      }
      if (seenIds.has(item.id)) {
        throw new Error(`Tekrarlanan soru id değeri (${item.id}): ${file}`);
      }
      seenSlugs.add(item.slug);
      seenIds.add(item.id);
      all.push(item);
    }
  }

  // Deterministic order: newest first, then code
  return all.sort(
    (a, b) =>
      b.updatedAt.localeCompare(a.updatedAt) || a.code.localeCompare(b.code)
  );
}

function loadPresets(): QuizPreset[] {
  return readJsonFile<QuizPreset[]>(path.join(CONTENT_DIR, "presets.json"));
}

function loadFaqs(): FaqItem[] {
  return readJsonFile<FaqItem[]>(path.join(CONTENT_DIR, "faqs.json"));
}

export const CATEGORIES: Category[] = loadCategories();
export const QUESTIONS: Question[] = loadQuestions();
export const QUIZ_PRESETS: QuizPreset[] = loadPresets();
export const HOME_FAQS: FaqItem[] = loadFaqs();

export function getCategoryBySlug(slug: string): Category | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function getQuestionBySlug(slug: string): Question | undefined {
  return QUESTIONS.find((q) => q.slug === slug);
}

export function getQuestionsByCategory(slug: string): Question[] {
  return QUESTIONS.filter((q) => q.categorySlug === slug);
}

export function getRelatedQuestions(question: Question, limit = 3): Question[] {
  const sameCategory = QUESTIONS.filter(
    (q) => q.categorySlug === question.categorySlug && q.id !== question.id
  );
  const others = QUESTIONS.filter(
    (q) => q.categorySlug !== question.categorySlug && q.id !== question.id
  );
  return [...sameCategory, ...others].slice(0, limit);
}

export function getAdjacentQuestions(question: Question): {
  prev: Question | null;
  next: Question | null;
} {
  const idx = QUESTIONS.findIndex((q) => q.id === question.id);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? QUESTIONS[idx - 1] : null,
    next: idx < QUESTIONS.length - 1 ? QUESTIONS[idx + 1] : null,
  };
}
