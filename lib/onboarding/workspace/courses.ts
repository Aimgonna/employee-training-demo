import { SEED_COURSES_KO, TEMPLATES_KO } from "./courses-ko.ts";
import { L } from "./locale.ts";
import type { Course, Module } from "./types.ts";

/**
 * Sample courses for the fictional employer "Harbor & Pine Coffee Co.".
 * Everything here is made-up demonstration content.
 */
export const COMPANY = "Harbor & Pine Coffee Co.";

const welcome: Course = {
  id: "welcome",
  title: "Welcome to Harbor & Pine",
  summary:
    "Your first week: who we are, how we treat guests, and what your shifts look like.",
  audience: "All new hires",
  status: "published",
  origin: "sample",
  hue: 18,
  updated: "Edited 3 days ago",
  modules: [
    {
      id: "w1",
      title: "Our story and values",
      lessons: [
        {
          id: "w1l1",
          title: "Where we came from",
          minutes: 3,
          blocks: [
            {
              kind: "p",
              text: "Harbor & Pine started as one cart by the ferry dock. Today we run three cafes, but the idea is the same: good coffee, served quickly, by people who remember your name.",
            },
            {
              kind: "points",
              title: "Three things we care about",
              items: [
                "Guests first: a warm hello within 10 seconds of someone walking in.",
                "Clean as you go: every station is guest-ready at all times.",
                "Ask early: nobody expects you to know everything in week one.",
              ],
            },
            {
              kind: "tip",
              text: 'You will hear "pine time" for the 2 PM reset. That is when we restock and wipe down before the afternoon rush.',
            },
          ],
        },
        {
          id: "w1l2",
          title: "How we treat guests",
          minutes: 4,
          blocks: [
            {
              kind: "p",
              text: "Most guests visit us on the way somewhere else. A friendly, quick visit matters more than a perfect latte art heart.",
            },
            {
              kind: "steps",
              title: "Every order, every time",
              items: [
                "Greet and make eye contact.",
                "Repeat the order back.",
                "Call the name clearly at hand-off.",
                "Thank them and invite them back.",
              ],
            },
            {
              kind: "tip",
              text: "If something goes wrong, remake it first and explain second. You can remake any drink without asking.",
            },
          ],
        },
      ],
      quiz: [
        {
          id: "w1q1",
          prompt:
            "A guest walks in while you are steaming milk. What should happen within about 10 seconds?",
          options: [
            "Finish the drink, then look up",
            "A warm hello, even if you are busy",
            "Wait for the guest to reach the register",
            "Ask a teammate to greet them later",
          ],
          answer: 1,
          explain:
            "Guests first: we greet everyone within about 10 seconds, even mid-drink. A quick hello is enough.",
        },
        {
          id: "w1q2",
          prompt: "A guest says their drink is wrong. What do you do first?",
          options: [
            "Ask the shift lead for permission",
            "Explain what happened",
            "Remake the drink",
            "Offer a discount code",
          ],
          answer: 2,
          explain:
            "Remake first, explain second. Any team member can remake a drink without asking.",
        },
      ],
    },
    {
      id: "w2",
      title: "Your first week",
      lessons: [
        {
          id: "w2l1",
          title: "Shifts, breaks and clocking in",
          minutes: 3,
          blocks: [
            {
              kind: "p",
              text: "Your schedule is posted every Thursday for the following week. Clock in on the tablet by the back door, never on the register.",
            },
            {
              kind: "points",
              items: [
                "Shifts over 5 hours include a paid 10-minute break and a 30-minute meal break.",
                "Swap shifts only through the scheduling app so your shift lead can approve it.",
                "Running late? Text your shift lead before your start time.",
              ],
            },
          ],
        },
        {
          id: "w2l2",
          title: "Who to ask",
          minutes: 2,
          blocks: [
            {
              kind: "p",
              text: "Your shift lead is your first stop for anything during a shift. Your store manager handles pay, scheduling problems and time off.",
            },
            {
              kind: "tip",
              text: "Your trainer for week one is listed at the top of your schedule. Shadow them for your first three shifts.",
            },
          ],
        },
      ],
      quiz: [
        {
          id: "w2q1",
          prompt: "Where do you clock in?",
          options: [
            "On any register",
            "On the tablet by the back door",
            "In the scheduling app",
            "With your shift lead on paper",
          ],
          answer: 1,
          explain:
            "Always clock in on the tablet by the back door, never on the register.",
        },
        {
          id: "w2q2",
          prompt: "You want to swap Saturday with a teammate. How?",
          options: [
            "Agree on it and just switch",
            "Tell the store manager by email",
            "Request it in the scheduling app",
            "Write it on the posted schedule",
          ],
          answer: 2,
          explain:
            "Swaps go through the scheduling app so your shift lead can approve them.",
        },
      ],
    },
    {
      id: "w3",
      title: "On the floor",
      lessons: [
        {
          id: "w3l1",
          title: "Your station checklist",
          minutes: 3,
          blocks: [
            {
              kind: "p",
              text: "Before you take your first order, run through the station checklist. It takes two minutes and saves twenty during a rush.",
            },
            {
              kind: "steps",
              items: [
                "Milk pitchers rinsed and on the drip tray.",
                "Cups, lids and sleeves stocked for one hour.",
                "Sanitizer bucket fresh and under 4 hours old.",
                "Pastry tongs and gloves within reach.",
              ],
            },
          ],
        },
      ],
      quiz: [
        {
          id: "w3q1",
          prompt: "How old can the sanitizer bucket be before you replace it?",
          options: [
            "1 hour",
            "4 hours",
            "One full shift",
            "It does not expire",
          ],
          answer: 1,
          explain: "Sanitizer buckets are changed at least every 4 hours.",
        },
      ],
    },
  ],
};

const safety: Course = {
  id: "food-safety",
  title: "Food Safety Basics",
  summary:
    "Handwashing, temperatures and allergens: what every team member must know before working the bar.",
  audience: "Baristas and bakers",
  status: "published",
  origin: "sample",
  hue: 152,
  updated: "Edited last week",
  modules: [
    {
      id: "s1",
      title: "Clean hands, clean station",
      lessons: [
        {
          id: "s1l1",
          title: "Handwashing that counts",
          minutes: 3,
          blocks: [
            {
              kind: "p",
              text: "Wash for at least 20 seconds with warm water and soap, then dry with a paper towel. Hand sanitizer is not a replacement for washing.",
            },
            {
              kind: "points",
              title: "Always wash after",
              items: [
                "Starting a shift or coming back from a break",
                "Touching your face, phone or hair",
                "Taking out trash or handling raw eggs",
              ],
            },
          ],
        },
      ],
      quiz: [
        {
          id: "s1q1",
          prompt: "How long should you wash your hands?",
          options: [
            "5 seconds",
            "10 seconds",
            "At least 20 seconds",
            "Until they feel clean",
          ],
          answer: 2,
          explain: "At least 20 seconds with warm water and soap.",
        },
      ],
    },
    {
      id: "s2",
      title: "Temperatures",
      lessons: [
        {
          id: "s2l1",
          title: "Keep cold food cold",
          minutes: 3,
          blocks: [
            {
              kind: "p",
              text: "The walk-in cooler and the milk fridge must read 41°F or below. Check and log both temperatures when you open and at pine time.",
            },
            {
              kind: "tip",
              text: "If a reading is above 41°F, tell your shift lead right away and move milk to the backup fridge.",
            },
          ],
        },
      ],
      quiz: [
        {
          id: "s2q1",
          prompt: "What is the highest safe reading for the milk fridge?",
          options: ["35°F", "41°F", "45°F", "50°F"],
          answer: 1,
          explain: "Cold storage must be 41°F or below.",
        },
      ],
    },
    {
      id: "s3",
      title: "Allergens",
      lessons: [
        {
          id: "s3l1",
          title: "Allergy orders",
          minutes: 4,
          blocks: [
            {
              kind: "p",
              text: "When a guest mentions an allergy, tell your shift lead and write ALLERGY on the ticket.",
            },
            {
              kind: "steps",
              items: [
                "Wash hands and change gloves.",
                "Use the purple board and the separate knife.",
                "Check the ingredient binder; never guess.",
              ],
            },
          ],
        },
      ],
      quiz: [
        {
          id: "s3q1",
          prompt:
            "A guest asks if the banana bread has nuts and you are not sure. What do you do?",
          options: [
            "Say it probably does not",
            "Check the ingredient binder or ask the shift lead",
            "Suggest they pick it out",
            "Offer a discount",
          ],
          answer: 1,
          explain:
            "Never guess about ingredients. Check the binder or ask your shift lead.",
        },
      ],
    },
  ],
};

const opening: Course = {
  id: "opening-shift",
  title: "Opening Shift Checklist",
  summary:
    "Everything that happens between unlocking the back door and the first guest.",
  audience: "Shift leads in training",
  status: "draft",
  origin: "template",
  hue: 212,
  updated: "Edited yesterday",
  modules: [
    {
      id: "o1",
      title: "Before doors open",
      lessons: [
        {
          id: "o1l1",
          title: "Machines and coolers",
          minutes: 3,
          blocks: [
            {
              kind: "p",
              text: "Turn on both espresso machines first; they need about 20 minutes to heat. Then check and log the cooler temperatures.",
            },
          ],
        },
      ],
      quiz: [
        {
          id: "o1q1",
          prompt: "What do you turn on first when opening?",
          options: [
            "The music",
            "Both espresso machines",
            "The pastry case lights",
            "The register",
          ],
          answer: 1,
          explain:
            "Espresso machines need about 20 minutes to heat, so they go first.",
        },
      ],
    },
  ],
};

export const SEED_COURSES: Course[] = L(
  [welcome, safety, opening],
  SEED_COURSES_KO,
);

export type Template = {
  id: string;
  title: string;
  blurb: string;
  audience: string;
  hue: number;
  modules: { title: string; lessons: string[] }[];
};

const TEMPLATES_EN: Template[] = [
  {
    id: "t-welcome",
    title: "New hire welcome week",
    blurb: "Company story, values, schedules and who to ask.",
    audience: "All new hires",
    hue: 18,
    modules: [
      {
        title: "Our story and values",
        lessons: ["Where we came from", "What we expect from each other"],
      },
      {
        title: "Your first week",
        lessons: ["Schedules and breaks", "Who to ask"],
      },
    ],
  },
  {
    id: "t-safety",
    title: "Safety and compliance",
    blurb: "Policies people must acknowledge, with a short check.",
    audience: "Everyone",
    hue: 152,
    modules: [
      {
        title: "The rules that matter",
        lessons: ["Why this policy exists", "What to do, step by step"],
      },
      {
        title: "When something goes wrong",
        lessons: ["Who to tell", "What to write down"],
      },
    ],
  },
  {
    id: "t-role",
    title: "Role skills checklist",
    blurb: "Walk a new hire through one role, task by task.",
    audience: "One role",
    hue: 212,
    modules: [
      { title: "Before you start", lessons: ["Tools and setup"] },
      { title: "Core tasks", lessons: ["Task one", "Task two"] },
      { title: "Wrapping up", lessons: ["Closing checklist"] },
    ],
  },
  {
    id: "t-service",
    title: "Customer service standards",
    blurb: "Greetings, hand-offs and fixing mistakes.",
    audience: "Front of house",
    hue: 280,
    modules: [
      {
        title: "The basics",
        lessons: ["First impressions", "Every order, every time"],
      },
      {
        title: "Hard moments",
        lessons: ["Fixing a mistake", "A difficult guest"],
      },
    ],
  },
  {
    id: "t-manager",
    title: "Manager in training",
    blurb: "Opening, closing, cash and people basics.",
    audience: "Shift leads",
    hue: 40,
    modules: [
      { title: "Running a shift", lessons: ["Opening", "Closing"] },
      {
        title: "Cash and inventory",
        lessons: ["Counting the drawer", "Weekly order"],
      },
      { title: "Your team", lessons: ["Coaching on the floor"] },
    ],
  },
];

export const TEMPLATES: Template[] = L(TEMPLATES_EN, TEMPLATES_KO);

let counter = 0;
export function newId(prefix: string): string {
  counter += 1;
  return `${prefix}-${Date.now().toString(36)}-${counter.toString(36)}`;
}

export function courseFromTemplate(t: Template): Course {
  const modules: Module[] = t.modules.map((m) => {
    const mid = newId("m");
    return {
      id: mid,
      title: m.title,
      lessons: m.lessons.map((title) => ({
        id: newId("l"),
        title,
        minutes: 3,
        blocks: [
          {
            kind: "p",
            text: L(
              `Write or paste the content for "${title}" here. Keep it short: one idea per lesson works best on a phone.`,
              `"${title}" 내용을 여기에 쓰거나 붙여 넣으세요. 짧게 쓰는 게 좋아요. 레슨 하나에 내용 하나가 휴대폰에서 가장 잘 읽혀요.`,
            ),
          },
          {
            kind: "tip",
            text: L(
              "Tip: use Create course to turn the sample materials into a reviewed training draft.",
              "핸드북 한 페이지를 AI 생성기에 붙여 넣으면 이 레슨 초안을 대신 써 줘요.",
            ),
          },
        ],
      })),
      quiz: [
        {
          id: newId("q"),
          prompt: L(
            `Sample question about "${m.title}". Edit me.`,
            `"${m.title}" 샘플 문항이에요. 고쳐 쓰세요.`,
          ),
          options: [
            L("Correct answer", "정답"),
            L("Wrong answer", "오답"),
            L("Another wrong answer", "다른 오답"),
          ],
          answer: 0,
          explain: L(
            "Explain why the correct answer is right. Employees see this after they answer.",
            "정답인 이유를 적어 주세요. 직원은 답한 뒤에 이 설명을 봐요.",
          ),
        },
      ],
    };
  });
  return {
    id: newId("c"),
    title: t.title,
    summary: t.blurb,
    audience: t.audience,
    status: "draft",
    origin: "template",
    hue: t.hue,
    updated: L("Created just now", "방금 만듦"),
    modules,
  };
}

export function countLessons(c: Course): number {
  return c.modules.reduce((n, m) => n + m.lessons.length, 0);
}

export function countQuestions(c: Course): number {
  return c.modules.reduce((n, m) => n + m.quiz.length, 0);
}

export function courseMinutes(c: Course): number {
  return c.modules.reduce(
    (n, m) => n + m.lessons.reduce((k, l) => k + l.minutes, 0) + m.quiz.length,
    0,
  );
}
