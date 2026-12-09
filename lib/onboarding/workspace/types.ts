export type Block =
  | { kind: "h"; text: string }
  | { kind: "p"; text: string }
  | { kind: "points"; title?: string; items: string[] }
  | { kind: "steps"; title?: string; items: string[] }
  | { kind: "tip"; text: string };

export type Lesson = {
  id: string;
  title: string;
  minutes: number;
  sources?: { id: string; title: string; text: string }[];
  blocks: Block[];
};

export type Question = {
  id: string;
  prompt: string;
  options: string[];
  answer: number;
  explain: string;
};

export type Module = {
  id: string;
  title: string;
  lessons: Lesson[];
  quiz: Question[];
};

export type CourseStatus = "draft" | "published";
export type CourseOrigin = "sample" | "template" | "ai" | "materials";

export type Course = {
  id: string;
  title: string;
  summary: string;
  audience: string;
  status: CourseStatus;
  origin: CourseOrigin;
  /** Accent hue for the course cover (0-360). */
  hue: number;
  updated: string;
  review?: {
    note: string;
    supplement: { text: string; source: string } | null;
    needsConfirmation: string[];
  };
  modules: Module[];
};

export type QuizResult = { correct: number; total: number };

export type CourseProgress = {
  done: Record<string, true>;
  scores: Record<string, QuizResult>;
};

/** What the generator (Claude or the built-in sample generator) returns. */
export type Generated = {
  title: string;
  summary: string;
  sections: { heading: string; body: string }[];
  keyPoints: string[];
  quiz: {
    prompt: string;
    options: string[];
    answer: number;
    explain: string;
  }[];
};

export type GenerateResponse =
  | {
      ok: true;
      source: "claude" | "sample";
      model?: string;
      note?: string;
      result: Generated;
    }
  | { ok: false; error: string };
