export type SourceId = "A" | "B" | "C";
export type GoalId = "normal" | "damage" | "intake" | "unclear";
export type Quiz = {
  question: string;
  answers: string[];
  correct: number;
  rationale: string;
};
export type Lesson = {
  title: string;
  goal: string;
  refs: string[];
  topics: string[];
  body: string;
  quiz: Quiz;
};
export type Draft = { body?: string; quiz?: Quiz };
export type DemoState = {
  version: 1;
  step: number;
  sources: SourceId[];
  audience: string;
  topic: string;
  goals: GoalId[];
  order: GoalId[];
  titles: Partial<Record<GoalId, string>>;
  drafts: Record<string, Draft>;
  note: string;
  supplement: { text: string; source: string } | null;
};
export const sourceIds: SourceId[] = ["A", "B", "C"];
export const goalIds: GoalId[] = ["normal", "damage", "intake", "unclear"];
export const documents: Record<
  SourceId,
  {
    name: string;
    description: string;
    sections: { id: string; title: string; text: string }[];
  }
> = {
  A: {
    name: "Return policy",
    description: "Eligibility and damaged items",
    sections: [
      {
        id: "A1",
        title: "Standard returns",
        text: "Accept standard return requests for unused items within 14 days of receipt.",
      },
      {
        id: "A2",
        title: "Damaged items",
        text: "Do not approve or reject damage claims using standard return conditions alone. Collect order details and photos of the damage, then ask the support lead to review.",
      },
    ],
  },
  B: {
    name: "Support intake manual",
    description: "Required details and next steps",
    sections: [
      {
        id: "B1",
        title: "Required information",
        text: "For a return request, confirm the order number, date received, whether the item has been used, and the reason for the return.",
      },
      {
        id: "B2",
        title: "Eligible standard returns",
        text: "Accept requests that meet the standard return conditions and explain the next steps.",
      },
      {
        id: "B3",
        title: "Unclear conditions and exceptions",
        text: "When conditions are unclear or an exception applies, check with the support lead before giving a final answer.",
      },
    ],
  },
  C: {
    name: "Approved FAQ",
    description: "Damage claims and unclear usage",
    sections: [
      {
        id: "C1",
        title: "A customer reports damage",
        text: "Collect order details and photos of the damage, then ask the support lead to review.",
      },
      {
        id: "C2",
        title: "Usage is unclear",
        text: "Ask for more information about whether the item has been used. If you still cannot determine this, check with the support lead.",
      },
    ],
  },
};
export const references = Object.fromEntries(
  sourceIds.flatMap((id) =>
    documents[id].sections.map((s) => [
      s.id,
      { ...s, document: documents[id].name },
    ]),
  ),
);
export function lessonsFor(
  selected: SourceId[],
): Partial<Record<GoalId, Lesson>> {
  const has = (id: SourceId) => selected.includes(id);
  const out: Partial<Record<GoalId, Lesson>> = {};
  if (has("A"))
    out.normal = {
      title: "Check standard return eligibility",
      goal: "Decide whether a standard return meets the policy.",
      refs: ["A1"],
      topics: ["Check the 14-day window.", "Confirm the item is unused."],
      body: "Accept standard returns for unused items within 14 days of receipt. Check both the time since receipt and whether the item has been used before deciding if the request meets the policy.",
      quiz: {
        question:
          "A customer wants to return an unused item received 7 days ago. What does the provided policy say?",
        answers: [
          "It meets the standard return conditions.",
          "Any item within 14 days qualifies, even if used.",
          "Unused items qualify regardless of the receipt date.",
        ],
        correct: 0,
        rationale:
          "The item meets both A1 conditions: unused and within 14 days of receipt.",
      },
    };
  if (has("A") || has("C"))
    out.damage = {
      title: "Respond to a damage claim",
      goal: "Explain the next step when an item arrives damaged.",
      refs: [...(has("A") ? ["A2"] : []), ...(has("C") ? ["C1"] : [])],
      topics: [
        ...(has("A")
          ? ["Do not decide using standard return conditions alone."]
          : []),
        "Collect order details and photos for the support lead.",
      ],
      body:
        (has("A")
          ? "Do not approve or reject damage claims using standard return conditions alone. "
          : "") +
        "Collect order details and photos showing the damage. Send this information to the support lead for review.",
      quiz: {
        question:
          "A customer says their item arrived damaged. What should you do next?",
        answers: [
          "Approve the return immediately.",
          "Collect order details and damage photos, then ask the support lead to review.",
          "Reject the return without further checks.",
        ],
        correct: 1,
        rationale:
          "The selected source instructs you to collect order details and damage photos before requesting a review from the support lead.",
      },
    };
  if (has("B"))
    out.intake = {
      title: "Collect the required information",
      goal: "Identify the information needed for a return request.",
      refs: ["B1"],
      topics: [
        "Confirm the order number and receipt date.",
        "Check usage and the reason for the return.",
      ],
      body: "Confirm the order number, date received, whether the item has been used, and the reason for the return. Record all four details before proceeding.",
      quiz: {
        question:
          "A customer writes, “I want to return my item.” What information do you need?",
        answers: [
          "Order number, date received, usage, and reason for return.",
          "Only the order number before approving.",
          "Only a photo, with no other details.",
        ],
        correct: 0,
        rationale:
          "B1 lists all four required details: order number, date received, usage, and reason for return.",
      },
    };
  if (has("C"))
    out.unclear = {
      title: "Clarify whether an item was used",
      goal: "Respond when the customer’s description of usage is unclear.",
      refs: [...(has("B") ? ["B3"] : []), "C2"],
      topics: [
        "Clarify the item’s usage with the customer.",
        "Ask the support lead if it is still unclear.",
      ],
      body:
        "Ask the customer for more information about whether the item has been used. If this is still unclear, check with the support lead." +
        (has("B")
          ? " Do not give a final answer while the conditions remain unclear."
          : ""),
      quiz: {
        question:
          "The customer has not clearly stated whether they used the item. How should you respond?",
        answers: [
          "Assume it is unused and finalize the return.",
          "Reject the request without asking.",
          "Clarify usage and check with the support lead if it remains unclear.",
        ],
        correct: 2,
        rationale:
          "C2 says to clarify usage first, then ask the support lead if you still cannot determine it.",
      },
    };
  return out;
}
export function initialState(): DemoState {
  return {
    version: 1,
    step: 0,
    sources: ["A", "C"],
    audience: "New support team members",
    topic: "Standard returns and damage claims",
    goals: ["normal", "damage"],
    order: ["normal", "damage"],
    titles: {},
    drafts: {},
    note: "Confirm who pays return shipping for standard returns and damaged items.",
    supplement: null,
  };
}
export function reconcile(state: DemoState): DemoState {
  const lessons = lessonsFor(state.sources);
  const goals = [...new Set(state.goals.filter((id) => lessons[id]))];
  const order = [
    ...new Set([...state.order.filter((id) => goals.includes(id)), ...goals]),
  ];
  const step = Number.isInteger(state.step)
    ? Math.min(Math.max(state.step, 0), 3)
    : 0;
  return {
    ...state,
    goals,
    order,
    step,
  };
}
export function visitStep(state: DemoState, step: number): DemoState {
  if (!Number.isInteger(step) || step < 0 || step > 3) return state;
  return reconcile({ ...state, step });
}
export function draftKey(id: GoalId, lesson: Lesson) {
  return `${id}|${lesson.refs.join(",")}`;
}
export function lessonFor(state: DemoState, id: GoalId): Lesson | undefined {
  const base = lessonsFor(state.sources)[id];
  return base
    ? {
        ...base,
        ...state.drafts[draftKey(id, base)],
        title: state.titles[id] || base.title,
      }
    : undefined;
}
export function saveDraft(
  state: DemoState,
  id: GoalId,
  patch: Draft,
): DemoState {
  const lesson = lessonsFor(state.sources)[id];
  if (!lesson) return state;
  const key = draftKey(id, lesson);
  return {
    ...state,
    drafts: { ...state.drafts, [key]: { ...state.drafts[key], ...patch } },
  };
}
const clean = (v: unknown, max: number) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";
function isObject(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === "object" && !Array.isArray(v);
}
export function cleanQuiz(q: unknown): Quiz | undefined {
  if (
    !isObject(q) ||
    !Array.isArray(q.answers) ||
    q.answers.length !== 3 ||
    !Number.isInteger(q.correct) ||
    ![0, 1, 2].includes(q.correct as number)
  )
    return;
  const answers = q.answers.map((a) => clean(a, 300));
  const question = clean(q.question, 600),
    rationale = clean(q.rationale, 900);
  if (question && rationale && answers.every(Boolean))
    return { question, answers, correct: q.correct as number, rationale };
}
export function restoreState(value: unknown): DemoState {
  const state = initialState();
  if (!isObject(value) || value.version !== 1) return state;
  if (Array.isArray(value.sources))
    state.sources = sourceIds.filter(
      (id) => value.sources instanceof Array && value.sources.includes(id),
    );
  if (Array.isArray(value.goals))
    state.goals = goalIds.filter(
      (id) => value.goals instanceof Array && value.goals.includes(id),
    );
  if (Array.isArray(value.order))
    state.order = value.order.filter((id): id is GoalId =>
      goalIds.includes(id as GoalId),
    );
  state.step =
    typeof value.step === "number" && Number.isFinite(value.step)
      ? Math.floor(value.step)
      : 0;
  for (const field of ["audience", "topic", "note"] as const)
    if (typeof value[field] === "string")
      state[field] = value[field].slice(0, field === "note" ? 800 : 100);
  if (isObject(value.titles))
    for (const id of goalIds)
      if (clean(value.titles[id], 80))
        state.titles[id] = clean(value.titles[id], 80);
  // Only accept keys that can arise from one of the seven source combinations.
  const allowedKeys = new Set<string>();
  for (let mask = 1; mask < 8; mask++)
    for (const [id, lesson] of Object.entries(
      lessonsFor(sourceIds.filter((_, i) => mask & (1 << i))),
    ))
      allowedKeys.add(draftKey(id as GoalId, lesson));
  if (isObject(value.drafts))
    for (const [key, draft] of Object.entries(value.drafts)) {
      if (!allowedKeys.has(key) || !isObject(draft)) continue;
      const body = clean(draft.body, 2400),
        quiz = cleanQuiz(draft.quiz);
      if (body || quiz)
        state.drafts[key] = {
          ...(body ? { body } : {}),
          ...(quiz ? { quiz } : {}),
        };
    }
  if (isObject(value.supplement)) {
    const text = clean(value.supplement.text, 800),
      source = clean(value.supplement.source, 200);
    if (text && source) state.supplement = { text, source };
  }
  return reconcile(state);
}
