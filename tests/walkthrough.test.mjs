import test from "node:test";
import assert from "node:assert/strict";
import {
  isWalkthroughCommand,
  readWalkthroughStatus,
  walkthroughChannel as channel,
  walkthroughSteps,
  walkthroughStepForRoute,
  walkthroughDestination,
} from "../lib/onboarding/walkthrough.ts";

test("walkthrough commands reject unrelated messages and invalid steps", () => {
  for (const value of [
    null,
    {},
    { channel: "other", type: "reset" },
    { channel, type: "navigate", step: walkthroughSteps.length },
    { channel, type: "navigate", step: -1 },
    { channel, type: "navigate", step: 1.5 },
    { channel, type: "navigate", step: "2" },
  ])
    assert.equal(isWalkthroughCommand(value), false);
  for (const type of ["reset", "sync"])
    assert.equal(isWalkthroughCommand({ channel, type }), true);
  assert.equal(
    isWalkthroughCommand({ channel, type: "navigate", step: walkthroughSteps.length - 1 }),
    true,
  );
});

test("walkthrough status accepts only valid navigation state and excludes edits", () => {
  const value = {
    channel,
    type: "status",
    step: 1,
    busy: false,
  };
  assert.deepEqual(
    readWalkthroughStatus({ ...value, audience: "private edit" }),
    { step: 1, busy: false },
  );
  for (const patch of [
    { channel: "other" },
    { step: NaN },
    { step: walkthroughSteps.length },
    { busy: "yes" },
    { type: "navigate" },
  ])
    assert.equal(readWalkthroughStatus({ ...value, ...patch }), null);
});

const screenIndex = (id) => walkthroughSteps.findIndex((screen) => screen.id === id);
const screenFor = (...args) => walkthroughSteps[walkthroughStepForRoute(...args)].id;

test("app navigation identifies list, editor, lesson and actual completion separately", () => {
  assert.equal(screenFor("/create", 2), "outline");
  assert.equal(screenFor("/courses", 2), "courses");
  assert.equal(screenFor("/courses/my-course", 2), "editor");
  assert.equal(screenFor("/learn", 2), "training");
  assert.equal(screenFor("/learn/my-course", 2), "lesson");
  assert.equal(screenFor("/learn/my-course", 2, "completion"), "completion");
  assert.equal(screenFor("/learn/my-course?preview=done", 2), "completion");
  assert.equal(screenFor("/team", 2), "team");
});

test("screen shortcuts keep the current or last published course in context", () => {
  const courses = [
    { id: "custom", status: "published" },
    { id: "welcome", status: "published" },
  ];
  assert.deepEqual(walkthroughDestination(screenIndex("editor"), "/learn/custom", courses), {
    route: "/courses/custom",
  });
  assert.deepEqual(walkthroughDestination(screenIndex("completion"), "/courses/custom", courses), {
    route: "/learn/custom?preview=done",
  });
  assert.deepEqual(walkthroughDestination(screenIndex("lesson"), "/team", courses, "custom"), {
    route: "/learn/custom?view=lesson",
  });
});

test("shortcuts recover from deleted courses and prefer published employee content", () => {
  const courses = [
    { id: "draft", status: "draft" },
    { id: "welcome", status: "published" },
  ];
  assert.deepEqual(walkthroughDestination(screenIndex("lesson"), "/courses/draft", courses, "deleted"), {
    route: "/learn/welcome?view=lesson",
  });
  assert.deepEqual(walkthroughDestination(screenIndex("editor"), "/courses/draft", courses), {
    route: "/courses/draft",
  });
  assert.deepEqual(walkthroughDestination(screenIndex("completion"), "/learn/deleted", []), {
    route: "/learn",
  });
  assert.equal(walkthroughDestination(999, "/create", courses), null);
});
