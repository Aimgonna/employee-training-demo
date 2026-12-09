import test from "node:test";
import assert from "node:assert/strict";
import { initialState, saveDraft } from "../lib/onboarding/model.ts";
import {
  courseFromDraft,
  courseProgress,
  restoreWorkspace,
  updateCourseState,
  initialWorkspace,
  visibleCourses,
  completionReadiness,
} from "../lib/onboarding/workspace/state.ts";

test("saving a reviewed draft preserves lesson order, edits, quiz, sources and review notes", () => {
  let draft = {
    ...initialState(),
    order: ["damage", "normal"],
    titles: { damage: "Reviewed damage" },
    note: "Ask the policy owner",
    supplement: { text: "Confirmed detail", source: "Owner email" },
  };
  draft = saveDraft(draft, "damage", {
    body: "A reviewed explanation.",
    quiz: {
      question: "Reviewed question?",
      answers: ["No", "Yes", "Unsure"],
      correct: 1,
      rationale: "Reviewed reason.",
    },
  });
  const course = courseFromDraft(draft, "created");
  assert.equal(course.status, "draft");
  assert.equal(course.modules[0].title, "Reviewed damage");
  assert.equal(
    course.modules[0].lessons[0].blocks[0].text,
    "A reviewed explanation.",
  );
  assert.equal(course.modules[0].quiz[0].answer, 1);
  assert.equal(course.modules[0].quiz[0].explain, "Reviewed reason.");
  assert.deepEqual(
    course.modules[0].lessons[0].sources.map((s) => s.id),
    ["A2", "C1"],
  );
  assert.equal(course.review.note, draft.note);
  assert.deepEqual(course.review.supplement, draft.supplement);
  assert.throws(() =>
    courseFromDraft({ ...draft, sources: [], goals: [], order: [] }, "empty"),
  );
});
test("drafts are hidden from employee assignments until published", () => {
  const c = courseFromDraft(initialState(), "created");
  assert.equal(visibleCourses([c]).length, 0);
  assert.equal(visibleCourses([{ ...c, status: "published" }]).length, 1);
});
test("all lessons and quizzes are required before ready; completion and scores share one course", () => {
  const c = courseFromDraft(initialState(), "created");
  const p = {
    done: Object.fromEntries(
      c.modules.flatMap((m) => m.lessons.map((l) => [l.id, true])),
    ),
    scores: {},
  };
  p.scores[c.modules[0].id] = { correct: 1, total: 1 };
  assert.equal(courseProgress(c, p).finished, false);
  assert.notEqual(completionReadiness(c, p).status, "ready");
  p.scores[c.modules[1].id] = { correct: 1, total: 1 };
  assert.equal(courseProgress(c, p).finished, true);
  assert.equal(completionReadiness(c, p).status, "ready");
});
test("editing lesson or quiz invalidates affected progress, status-only edits preserve it", () => {
  const c = courseFromDraft(initialState(), "created");
  const m = c.modules[0];
  const p = {
    done: { [m.lessons[0].id]: true },
    scores: { [m.id]: { correct: 1, total: 1 } },
  };
  const s = { courses: [c], progress: { [c.id]: p } };
  const published = updateCourseState(s, c.id, (old) => ({
    ...old,
    status: "published",
  }));
  assert.deepEqual(published.progress, s.progress);
  const edited = updateCourseState(s, c.id, (old) => ({
    ...old,
    modules: old.modules.map((module, i) =>
      i
        ? module
        : {
            ...module,
            lessons: module.lessons.map((l) => ({
              ...l,
              blocks: [{ kind: "p", text: "Changed policy" }],
            })),
          },
    ),
  }));
  assert.deepEqual(edited.progress[c.id].done, {});
  assert.deepEqual(edited.progress[c.id].scores, {});
});
test("invalid saved objects cannot crash the workspace and valid edits restore", () => {
  for (const value of [
    null,
    {},
    [],
    { courses: [{}], progress: [] },
    { courses: [{ id: "x", modules: [null] }], progress: {} },
    "bad",
  ]) {
    const s = restoreWorkspace(value);
    assert.ok(s.courses.length);
    assert.ok(Array.isArray(s.courses[0].modules));
  }
  const s = initialWorkspace();
  const restored = restoreWorkspace(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(restored, s);
});

test("reviewer-added guidance and its source remain visible in saved lesson content", () => {
  const c = courseFromDraft(
    {
      ...initialState(),
      supplement: {
        text: "Use the agreed exception process.",
        source: "Operations lead",
      },
    },
    "guidance",
  );
  for (const m of c.modules) {
    assert.ok(
      m.lessons[0].blocks.some(
        (b) => b.kind === "p" && b.text === "Use the agreed exception process.",
      ),
    );
    assert.ok(
      m.lessons[0].blocks.some(
        (b) => b.kind === "p" && b.text.includes("Operations lead"),
      ),
    );
  }
});
test("a long body accepted by the course editor survives a storage round trip", () => {
  const c = courseFromDraft(initialState(), "long");
  c.modules[0].lessons[0].blocks = [{ kind: "p", text: "x".repeat(40001) }];
  const state = { courses: [...initialWorkspace().courses, c], progress: {} };
  assert.deepEqual(restoreWorkspace(JSON.parse(JSON.stringify(state))), state);
});
