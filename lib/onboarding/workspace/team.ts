/** Fictional team for the manager dashboard. Days are relative so the demo never goes stale. */

import { L } from "./locale.ts";

const BARISTA = L("Barista", "바리스타");
const BAKER = L("Baker", "베이커");
const LEAD = L("Shift lead", "시프트 리더");

export type Member = {
  id: string;
  name: string;
  role: string;
  location: string;
  courseId: string;
  startedDaysAgo: number;
  lastActiveDaysAgo: number;
  /** Lessons finished, 0 to 1. */
  completion: number;
  /** Module quiz scores taken so far (0-100). */
  scores: number[];
  hue: number;
};

export const LOCATIONS = [
  "Ferry Dock",
  "Pike Street",
  "Airport Kiosk",
] as const;

export const TEAM: Member[] = [
  {
    id: "m1",
    name: "Maya Okafor",
    role: BARISTA,
    location: "Ferry Dock",
    courseId: "welcome",
    startedDaysAgo: 12,
    lastActiveDaysAgo: 0,
    completion: 1,
    scores: [100, 100, 100],
    hue: 18,
  },
  {
    id: "m2",
    name: "Diego Ramirez",
    role: BARISTA,
    location: "Pike Street",
    courseId: "welcome",
    startedDaysAgo: 9,
    lastActiveDaysAgo: 1,
    completion: 0.8,
    scores: [100, 75],
    hue: 200,
  },
  {
    id: "m3",
    name: "Priya Natarajan",
    role: BAKER,
    location: "Ferry Dock",
    courseId: "food-safety",
    startedDaysAgo: 15,
    lastActiveDaysAgo: 2,
    completion: 1,
    scores: [100, 100, 83],
    hue: 150,
  },
  {
    id: "m4",
    name: "Sam Whitfield",
    role: BARISTA,
    location: "Airport Kiosk",
    courseId: "welcome",
    startedDaysAgo: 11,
    lastActiveDaysAgo: 8,
    completion: 0.4,
    scores: [50],
    hue: 330,
  },
  {
    id: "m5",
    name: "Lena Fischer",
    role: LEAD,
    location: "Pike Street",
    courseId: "opening-shift",
    startedDaysAgo: 4,
    lastActiveDaysAgo: 0,
    completion: 0.4,
    scores: [100],
    hue: 260,
  },
  {
    id: "m6",
    name: "Marcus Bell",
    role: BARISTA,
    location: "Ferry Dock",
    courseId: "food-safety",
    startedDaysAgo: 6,
    lastActiveDaysAgo: 1,
    completion: 0.6,
    scores: [67, 60],
    hue: 40,
  },
  {
    id: "m7",
    name: "Aiko Tanaka",
    role: BARISTA,
    location: "Airport Kiosk",
    courseId: "welcome",
    startedDaysAgo: 2,
    lastActiveDaysAgo: 0,
    completion: 0.2,
    scores: [],
    hue: 100,
  },
  {
    id: "m8",
    name: "Noah Greene",
    role: BAKER,
    location: "Pike Street",
    courseId: "food-safety",
    startedDaysAgo: 5,
    lastActiveDaysAgo: 5,
    completion: 0,
    scores: [],
    hue: 280,
  },
  {
    id: "m9",
    name: "Fatima Haddad",
    role: BARISTA,
    location: "Ferry Dock",
    courseId: "welcome",
    startedDaysAgo: 14,
    lastActiveDaysAgo: 1,
    completion: 1,
    scores: [100, 75, 100],
    hue: 0,
  },
  {
    id: "m10",
    name: "Owen Clarke",
    role: BARISTA,
    location: "Pike Street",
    courseId: "welcome",
    startedDaysAgo: 1,
    lastActiveDaysAgo: 1,
    completion: 0,
    scores: [],
    hue: 60,
  },
];

export function initials(name: string): string {
  return name
    .replace(/\(.*?\)/g, "")
    .replace(/[^A-Za-z\s]/g, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

export function daysLabel(days: number): string {
  if (days <= 0) return L("Today", "오늘");
  if (days === 1) return L("Yesterday", "어제");
  return L(`${days} days ago`, `${days}일 전`);
}
