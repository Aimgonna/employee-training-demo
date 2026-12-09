import { lessonFor, reconcile, references, type DemoState } from "../model.ts";
import { SEED_COURSES } from "./courses.ts";
import { readiness } from "./readiness.ts";
import type { Block, Course, CourseProgress, QuizResult } from "./types.ts";
export type WorkspaceState = {
  courses: Course[];
  progress: Record<string, CourseProgress>;
};
export const initialWorkspace = (): WorkspaceState => ({
  courses: structuredClone(SEED_COURSES),
  progress: {},
});
export const emptyProgress = (): CourseProgress => ({ done: {}, scores: {} });
export const visibleCourses = (courses: Course[]) =>
  courses.filter((c) => c.status === "published");
export function courseFromDraft(draft: DemoState, id: string): Course {
  const state = reconcile(draft);
  if (!state.order.length)
    throw new Error("Select at least one lesson to save a course.");
  return {
    id,
    title: state.topic.trim() || "Employee training",
    audience: state.audience.trim() || "Team members",
    summary: "Training created from your selected source materials.",
    status: "draft",
    origin: "materials",
    hue: 160,
    updated: "Created just now",
    review: {
      note: state.note,
      supplement: state.supplement ? { ...state.supplement } : null,
      needsConfirmation: [
        "Review the return shipping rule and any reviewer supplement before sharing.",
      ],
    },
    modules: state.order.map((goal) => {
      const l = lessonFor(state, goal);
      if (!l) throw new Error("The selected lesson has no source material.");
      return {
        id: `${id}-${goal}`,
        title: l.title,
        lessons: [
          {
            id: `${id}-${goal}-lesson`,
            title: l.title,
            minutes: 3,
            blocks: [
              { kind: "p", text: l.body },
              ...(state.supplement
                ? [
                    { kind: "h" as const, text: "Additional guidance" },
                    { kind: "p" as const, text: state.supplement.text },
                    {
                      kind: "p" as const,
                      text: `Source: ${state.supplement.source}`,
                    },
                  ]
                : []),
            ],
            sources: l.refs.map((ref) => ({
              id: ref,
              title: references[ref].document + " / " + references[ref].title,
              text: references[ref].text,
            })),
          },
        ],
        quiz: [
          {
            id: `${id}-${goal}-quiz`,
            prompt: l.quiz.question,
            options: [...l.quiz.answers],
            answer: l.quiz.correct,
            explain: l.quiz.rationale,
          },
        ],
      };
    }),
  };
}
export function courseProgress(course: Course, p?: CourseProgress) {
  const lessons = course.modules.flatMap((m) => m.lessons);
  const done = lessons.filter((l) => p?.done[l.id]).length;
  const quizModules = course.modules.filter((m) => m.quiz.length > 0);
  const scores = quizModules
    .map((m) => p?.scores[m.id])
    .filter((r): r is QuizResult => !!r && r.total > 0)
    .map((r) => Math.round((r.correct / r.total) * 100));
  const total = lessons.length + quizModules.length;
  return {
    lessonsDone: done,
    lessonsTotal: lessons.length,
    completion: lessons.length ? done / lessons.length : 0,
    steps: total ? (done + scores.length) / total : 0,
    scores,
    finished:
      lessons.length > 0 &&
      done === lessons.length &&
      scores.length === quizModules.length,
  };
}
export function completionReadiness(course: Course, p?: CourseProgress) {
  const progress = courseProgress(course, p);
  const result = readiness({
    completion: progress.completion,
    scores: progress.scores,
    startedDaysAgo: 2,
    lastActiveDaysAgo: progress.steps ? 0 : 2,
  });
  if (result.status === "ready" && !progress.finished)
    return {
      ...result,
      status: "on-track" as const,
      reasons: ["Finish every course quiz before completing training."],
    };
  return result;
}
export function updateCourseState(
  state: WorkspaceState,
  id: string,
  fn: (course: Course) => Course,
): WorkspaceState {
  const previous = state.courses.find((c) => c.id === id);
  if (!previous) return state;
  const next = fn(previous);
  const oldProgress = state.progress[id];
  const progress = oldProgress ? structuredClone(oldProgress) : undefined;
  if (progress) {
    const currentLessons = next.modules.flatMap((m) => m.lessons);
    for (const lessonId of Object.keys(progress.done)) {
      const before = previous.modules
        .flatMap((m) => m.lessons)
        .find((l) => l.id === lessonId);
      const after = currentLessons.find((l) => l.id === lessonId);
      if (
        !after ||
        JSON.stringify(before?.blocks) !== JSON.stringify(after.blocks)
      )
        delete progress.done[lessonId];
    }
    for (const moduleId of Object.keys(progress.scores)) {
      const before = previous.modules.find((m) => m.id === moduleId);
      const after = next.modules.find((m) => m.id === moduleId);
      if (
        !after ||
        JSON.stringify(before?.quiz) !== JSON.stringify(after.quiz) ||
        JSON.stringify(
          before?.lessons.map((l) => ({ id: l.id, blocks: l.blocks })),
        ) !==
          JSON.stringify(
            after.lessons.map((l) => ({ id: l.id, blocks: l.blocks })),
          )
      )
        delete progress.scores[moduleId];
    }
  }
  return {
    courses: state.courses.map((c) =>
      c.id === id ? { ...next, updated: "Edited just now" } : c,
    ),
    progress: progress ? { ...state.progress, [id]: progress } : state.progress,
  };
}
const record = (x: unknown): x is Record<string, unknown> =>
  !!x && typeof x === "object" && !Array.isArray(x);
const str = (x: unknown): x is string => typeof x === "string";
const list = (x: unknown): x is unknown[] => Array.isArray(x);
function block(x: unknown): x is Block {
  return (
    record(x) &&
    ((["h", "p", "tip"].includes(String(x.kind)) && str(x.text)) ||
      (["points", "steps"].includes(String(x.kind)) &&
        list(x.items) &&
        x.items.every(str) &&
        (x.title === undefined || str(x.title))))
  );
}
function validCourse(x: unknown): x is Course {
  if (
    !record(x) ||
    !["id", "title", "summary", "audience", "updated"].every((k) =>
      str(x[k]),
    ) ||
    !["draft", "published"].includes(String(x.status)) ||
    !["sample", "template", "ai", "materials"].includes(String(x.origin)) ||
    !Number.isFinite(x.hue) ||
    !list(x.modules)
  )
    return false;
  if (
    x.review !== undefined &&
    (!record(x.review) ||
      !str(x.review.note) ||
      !list(x.review.needsConfirmation) ||
      !x.review.needsConfirmation.every(str) ||
      (x.review.supplement !== null &&
        (!record(x.review.supplement) ||
          !str(x.review.supplement.text) ||
          !str(x.review.supplement.source))))
  )
    return false;
  const ids = new Set<string>();
  const unique = (id: unknown) =>
    str(id) && id.length > 0 && !ids.has(id) && (ids.add(id), true);
  return x.modules.every(
    (m) =>
      record(m) &&
      unique(m.id) &&
      str(m.title) &&
      list(m.lessons) &&
      list(m.quiz) &&
      m.lessons.every(
        (l) =>
          record(l) &&
          unique(l.id) &&
          str(l.title) &&
          typeof l.minutes === "number" &&
          Number.isFinite(l.minutes) &&
          list(l.blocks) &&
          l.blocks.every(block) &&
          (l.sources === undefined ||
            (list(l.sources) &&
              l.sources.every(
                (s) => record(s) && str(s.id) && str(s.title) && str(s.text),
              ))),
      ) &&
      m.quiz.every(
        (q) =>
          record(q) &&
          unique(q.id) &&
          str(q.prompt) &&
          list(q.options) &&
          q.options.length >= 2 &&
          q.options.every(str) &&
          typeof q.answer === "number" &&
          Number.isInteger(q.answer) &&
          q.answer >= 0 &&
          q.answer < q.options.length &&
          str(q.explain),
      ),
  );
}
export function restoreWorkspace(value: unknown): WorkspaceState {
  if (!record(value) || !list(value.courses) || !record(value.progress))
    return initialWorkspace();
  const seen = new Set<string>();
  const courses = value.courses
    .filter(validCourse)
    .filter((c) => !seen.has(c.id) && (seen.add(c.id), true));
  if (!courses.length) return initialWorkspace();
  const progress: Record<string, CourseProgress> = {};
  for (const course of courses) {
    const p = value.progress[course.id];
    if (!record(p)) continue;
    const clean = emptyProgress();
    for (const m of course.modules) {
      for (const l of m.lessons)
        if (record(p.done) && p.done[l.id] === true) clean.done[l.id] = true;
      const score = record(p.scores) ? p.scores[m.id] : null;
      if (
        record(score) &&
        Number.isInteger(score.correct) &&
        score.total === m.quiz.length &&
        m.quiz.length > 0 &&
        Number(score.correct) >= 0 &&
        Number(score.correct) <= m.quiz.length
      )
        clean.scores[m.id] = {
          correct: Number(score.correct),
          total: m.quiz.length,
        };
    }
    progress[course.id] = clean;
  }
  return { courses, progress };
}
