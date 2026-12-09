export const walkthroughChannel = "aimgonna.onboarding.walkthrough.v1";
export type WalkthroughStatus = {
  step: number;
  busy: boolean;
};
export type WalkthroughCommand =
  | { channel: typeof walkthroughChannel; type: "sync" | "reset" }
  | { channel: typeof walkthroughChannel; type: "navigate"; step: number };

const object = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);
const step = (value: unknown): value is number =>
  typeof value === "number" &&
  Number.isInteger(value) &&
  value >= 0 &&
  value < walkthroughSteps.length;

export function isWalkthroughCommand(
  value: unknown,
): value is WalkthroughCommand {
  return (
    object(value) &&
    value.channel === walkthroughChannel &&
    (value.type === "sync" ||
      value.type === "reset" ||
      (value.type === "navigate" && step(value.step)))
  );
}

export function readWalkthroughStatus(
  value: unknown,
): WalkthroughStatus | null {
  if (
    !object(value) ||
    value.channel !== walkthroughChannel ||
    value.type !== "status" ||
    !step(value.step) ||
    typeof value.busy !== "boolean"
  )
    return null;
  return {
    step: value.step,
    busy: value.busy,
  };
}

export const walkthroughGroups = [
  {
    name: "Course creation",
    features: [
      "Turn existing documents into training",
      "Set goals and organize the lessons",
      "Review the draft against its sources",
    ],
  },
  {
    name: "Course management",
    features: [
      "Keep courses in one library",
      "Edit modules, lessons and quizzes",
      "Publish courses for employees",
    ],
  },
  {
    name: "Employee learning",
    features: [
      "Read short, focused lessons",
      "Practice with quizzes and feedback",
      "See completion and quiz results",
    ],
  },
  {
    name: "Manager dashboard",
    features: [
      "See employee learning progress",
      "Compare quiz scores and completion",
      "Find people who need support",
    ],
  },
] as const;

export const walkthroughSteps = [
  {
    id: "sources",
    group: 0,
    short: "Sources",
    actions: [
      "Open a document to read its source sections.",
      "Include the intake manual to expand the available material.",
      "Keep only the sources relevant to this training.",
    ],
  },
  {
    id: "goals",
    group: 0,
    short: "Goals",
    actions: [
      "Describe who is learning and what they need to do.",
      "Select the outcomes this course should teach.",
      "Open a source reference behind a goal.",
    ],
  },
  {
    id: "outline",
    group: 0,
    short: "Outline",
    actions: [
      "Read a lesson’s topics and scenario question.",
      "Move a lesson to change the sequence.",
      "Edit a title to match your team’s language.",
    ],
  },
  {
    id: "review",
    group: 0,
    short: "Review draft",
    actions: [
      "Edit a lesson or question, then save it.",
      "Open a source link and review the flagged information gap.",
      "Switch to Employee preview and answer a question.",
    ],
  },
  {
    id: "courses",
    group: 1,
    short: "Courses",
    actions: [
      "Browse the courses already in the library.",
      "Open a saved course or start from a template.",
      "Choose Create from materials to prepare a new course.",
    ],
  },
  {
    id: "editor",
    group: 1,
    short: "Course editor",
    actions: [
      "Choose a lesson or quiz from the course outline.",
      "Edit its content and preview the employee view.",
      "Publish the course to make it available in My training.",
    ],
  },
  {
    id: "training",
    group: 2,
    short: "My training",
    actions: [
      "Check your assigned courses and overall progress.",
      "Start a course or continue where you left off.",
      "Open a completed course to revisit your results.",
    ],
  },
  {
    id: "lesson",
    group: 2,
    short: "Lesson and quiz",
    actions: [
      "Read a lesson, then mark it complete.",
      "Answer the quiz and read the feedback.",
      "Continue through the course to record your own results.",
    ],
  },
  {
    id: "completion",
    group: 2,
    short: "Completion screen",
    actions: [
      "Review lesson completion, quiz scores and readiness.",
      "Opening this screen from the guide uses sample answers without changing your progress.",
      "Choose Lesson and quiz to complete the course yourself and earn your own result.",
    ],
  },
  {
    id: "team",
    group: 3,
    short: "Team readiness",
    actions: [
      "Filter by course, readiness or location, or search a name.",
      "Open a person to see the reasons behind their status.",
      "Find Alex (you): your lessons and quiz results appear here.",
    ],
  },
] as const;

export type LearningView = "lesson" | "completion";

/** Match the actual app screen, including completion reached by finishing a course. */
export function walkthroughStepForRoute(
  route: string,
  creatorStep: number,
  learningView: LearningView = "lesson",
) {
  const [path, query] = route.split("?");
  let id: (typeof walkthroughSteps)[number]["id"];
  if (path.startsWith("/courses/")) id = "editor";
  else if (path === "/courses") id = "courses";
  else if (path.startsWith("/learn/")) {
    id = new URLSearchParams(query).get("preview") === "done" || learningView === "completion"
      ? "completion"
      : "lesson";
  } else if (path === "/learn") id = "training";
  else if (path === "/team") id = "team";
  else return Math.max(0, Math.min(3, creatorStep));
  return walkthroughSteps.findIndex((screen) => screen.id === id);
}

/** Resolve screen shortcuts without creating courses or changing learning records. */
export function walkthroughDestination(
  index: number,
  route: string,
  courses: readonly { id: string; status: string }[],
  lastCourseId?: string | null,
): { route: string; creatorStep?: number } | null {
  const screen = walkthroughSteps[index];
  if (!screen) return null;
  if (screen.group === 0) return { route: "/create", creatorStep: index };
  if (screen.id === "courses") return { route: "/courses" };
  if (screen.id === "training") return { route: "/learn" };
  if (screen.id === "team") return { route: "/team" };
  const currentId = route.split("?")[0].split("/")[2];
  const current = courses.find((course) => course.id === currentId);
  const last = courses.find((course) => course.id === lastCourseId);
  if (screen.id === "editor") {
    const course = current ?? last
      ?? courses.find((c) => c.id === "welcome") ?? courses[0];
    return { route: course ? "/courses/" + course.id : "/courses" };
  }
  const course = [current, last].find((c) => c?.status === "published")
    ?? courses.find((c) => c.id === "welcome" && c.status === "published")
    ?? courses.find((c) => c.status === "published")
    ?? current ?? last ?? courses[0];
  if (!course) return { route: "/learn" };
  return {
    route: `/learn/${course.id}?${screen.id === "completion" ? "preview=done" : "view=lesson"}`,
  };
}
