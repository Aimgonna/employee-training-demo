import test from "node:test";
import assert from "node:assert/strict";
import {
  initialState,
  lessonsFor,
  reconcile,
  lessonFor,
  saveDraft,
  restoreState,
  visitStep,
} from "../lib/onboarding/model.ts";

test("removing the return policy drops its goal and its damage-only rule", () => {
  const state = reconcile({ ...initialState(), sources: ["C"] });
  assert.deepEqual(state.goals, ["damage"]);
  assert.deepEqual(state.order, ["damage"]);
  assert.deepEqual(lessonFor(state, "damage").refs, ["C1"]);
  assert.doesNotMatch(
    lessonFor(state, "damage").body,
    /standard return conditions/,
  );
  assert.equal(lessonsFor(["C"]).normal, undefined);
});
test("each source combination only offers supported goals", () => {
  const cases = [
    [[], []],
    [["A"], ["normal", "damage"]],
    [["B"], ["intake"]],
    [["C"], ["damage", "unclear"]],
    [
      ["B", "C"],
      ["damage", "intake", "unclear"],
    ],
  ];
  for (const [sources, expected] of cases)
    assert.deepEqual(Object.keys(lessonsFor(sources)), expected);
});
test("empty sources clear unsupported goals without changing the current step", () => {
  const empty = reconcile({ ...initialState(), step: 3, sources: [] });
  assert.equal(empty.step, 3);
  assert.deepEqual(empty.goals, []);
  const added = reconcile({ ...empty, sources: ["A", "B", "C"] });
  assert.deepEqual(added.goals, []);
});
test("edits are isolated by source combination and return with their sources", () => {
  let state = saveDraft(initialState(), "damage", {
    body: "Reviewed instructions.",
  });
  assert.equal(lessonFor(state, "damage").body, "Reviewed instructions.");
  state = reconcile({ ...state, sources: ["C"] });
  assert.notEqual(lessonFor(state, "damage").body, "Reviewed instructions.");
  state = reconcile({ ...state, sources: ["A", "C"] });
  assert.equal(lessonFor(state, "damage").body, "Reviewed instructions.");
});
test("goal selection respects custom order and keeps a previously edited title", () => {
  const state = reconcile({
    ...initialState(),
    sources: ["A", "B", "C"],
    goals: ["normal", "damage", "intake"],
    order: ["damage", "normal"],
    titles: { damage: "Check damage" },
  });
  assert.deepEqual(state.order, ["damage", "normal", "intake"]);
  assert.equal(lessonFor(state, "damage").title, "Check damage");
});
test("corrupt saved state never escapes validation", () => {
  for (const value of [
    null,
    "bad",
    {},
    { version: 1, sources: null },
    { version: 99 },
  ])
    assert.doesNotThrow(() => restoreState(value));
  const state = restoreState({
    ...initialState(),
    step: 99,
    goals: ["unknown", "normal"],
    sources: ["A"],
    order: ["unknown", "normal", "normal"],
    drafts: { "normal|A1": { quiz: { answers: ["bad"], correct: 9 } } },
  });
  assert.deepEqual(state.order, ["normal"]);
  assert.equal(lessonFor(state, "normal").quiz.answers.length, 3);
  assert.ok(state.step >= 0 && state.step <= 3);
});
test("saved edits and supplement survive a valid round trip", () => {
  const state = saveDraft(
    {
      ...initialState(),
      supplement: {
        text: "Owner confirmed policy.",
        source: "Policy owner email",
      },
    },
    "normal",
    { body: "Changed body." },
  );
  const restored = restoreState(JSON.parse(JSON.stringify(state)));
  assert.equal(lessonFor(restored, "normal").body, "Changed body.");
  assert.equal(restored.supplement.source, "Policy owner email");
});

test("a fresh session can jump directly to review and back without unlocking steps", () => {
  const review = visitStep(initialState(), 3);
  assert.equal(review.step, 3);
  assert.deepEqual(review.order, ["normal", "damage"]);
  assert.equal(visitStep(review, 1).step, 1);
  assert.equal(restoreState({ ...review, furthest: 0 }).step, 3);
});
test("step navigation does not require sources, goals, or filled brief fields", () => {
  const empty = {
    ...initialState(),
    sources: [],
    goals: [],
    audience: "",
    topic: "",
  };
  for (const step of [3, 1, 2, 0]) {
    const next = visitStep(empty, step);
    assert.equal(next.step, step);
    assert.deepEqual(next.order, []);
    assert.equal(restoreState(JSON.parse(JSON.stringify(next))).step, step);
  }
  for (const step of [-1, 4, 1.5, NaN])
    assert.equal(visitStep(empty, step), empty);
});
