export type Difficulty = "Kolay" | "Orta" | "Zor";

export type OptionKey = "A" | "B" | "C" | "D" | "E";

export interface QuestionOption {
  key: OptionKey;
  text: string;
}

export interface Category {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  seoDescription: string;
  icon: "book" | "landmark" | "car" | "graduation" | "globe" | "code";
  totalDisplayCount: number;
  topics: string[];
  avgMinutes: number;
  accentLabel: string;
}

export interface Question {
  id: string;
  slug: string;
  code: string;
  categorySlug: string;
  topic: string;
  difficulty: Difficulty;
  title: string;
  passage?: string;
  prompt: string;
  options: QuestionOption[];
  correctKey: OptionKey;
  shortAnswer: string;
  explanation: string;
  keyTakeaway: string;
  sourceLabel: string;
  estimatedSeconds: number;
  views: number;
  solveRate: number;
  updatedAt: string;
  tags: string[];
}

export interface QuizPreset {
  id: string;
  slug: string;
  title: string;
  description: string;
  categorySlug?: string;
  questionCount: number;
  estimatedMinutes: number;
  difficulty: "Karma" | Difficulty;
}

export interface FaqItem {
  question: string;
  answer: string;
}
