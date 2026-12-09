/**
 * Job-readiness indicator used on the manager dashboard.
 *
 * Completion alone says who clicked through. Readiness combines how far someone is,
 * how well they did on the checks, whether they are keeping pace with their start date,
 * and whether they are still active. The rules are deliberately simple so a manager can
 * read the reasons and agree or disagree with them.
 */

import { L } from "./locale.ts";

export type Readiness = "ready" | "on-track" | "needs-support" | "not-started";

export type ReadinessInput = {
  /** Share of lessons finished, 0 to 1. */
  completion: number;
  /** Quiz scores taken so far, each 0 to 100. */
  scores: number[];
  /** Days since the person started. */
  startedDaysAgo: number;
  /** Days since their last activity. */
  lastActiveDaysAgo: number;
  /** Days the course is meant to take. */
  targetDays?: number;
};

export type ReadinessResult = {
  status: Readiness;
  /** 0 to 100, for sorting and the small meter. */
  score: number;
  average: number | null;
  expected: number;
  reasons: string[];
};

export const PASS_MARK = 80;
export const SUPPORT_MARK = 70;

export const READINESS_LABEL: Record<Readiness, string> = {
  ready: L("Ready", "준비 완료"),
  "on-track": L("On track", "순조로움"),
  "needs-support": L("Needs support", "지원 필요"),
  "not-started": L("Not started", "시작 전"),
};

const pct = (n: number) => `${Math.round(n * 100)}%`;

export function averageScore(scores: number[]): number | null {
  if (scores.length === 0) return null;
  return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
}

export function readiness(input: ReadinessInput): ReadinessResult {
  const target = input.targetDays ?? 14;
  const completion = Math.min(1, Math.max(0, input.completion));
  const average = averageScore(input.scores);
  const expected = Math.min(1, Math.max(0, input.startedDaysAgo / target));
  const activity =
    input.lastActiveDaysAgo <= 3 ? 100 : input.lastActiveDaysAgo <= 7 ? 50 : 0;
  const score = Math.round(
    completion * 50 + (average ?? 0) * 0.4 + activity * 0.1,
  );
  const reasons: string[] = [];

  if (completion === 0 && input.scores.length === 0) {
    reasons.push(
      input.startedDaysAgo > 2
        ? L(
            `No lessons opened ${input.startedDaysAgo} days after starting`,
            `시작 후 ${input.startedDaysAgo}일째 레슨을 하나도 열지 않음`,
          )
        : L("Assigned, not opened yet", "배정됨, 아직 열어 보지 않음"),
    );
    return {
      status: input.startedDaysAgo > 2 ? "needs-support" : "not-started",
      score,
      average,
      expected,
      reasons,
    };
  }

  if (completion >= 1 && average !== null && average >= PASS_MARK) {
    reasons.push(
      L("Finished every lesson", "모든 레슨 완료"),
      L(
        `Quiz average ${average}% (pass mark ${PASS_MARK}%)`,
        `퀴즈 평균 ${average}% (합격선 ${PASS_MARK}%)`,
      ),
    );
    return { status: "ready", score, average, expected, reasons };
  }

  let support = false;
  if (average !== null && average < SUPPORT_MARK) {
    support = true;
    reasons.push(
      L(
        `Quiz average ${average}% is under ${SUPPORT_MARK}%`,
        `퀴즈 평균 ${average}%로 ${SUPPORT_MARK}% 미만`,
      ),
    );
  }
  if (completion + 0.15 < expected) {
    support = true;
    reasons.push(
      L(
        `${pct(completion)} done, ${pct(expected)} expected by day ${input.startedDaysAgo}`,
        `${input.startedDaysAgo}일차 예상 진도 ${pct(expected)}, 현재 ${pct(completion)}`,
      ),
    );
  }
  if (input.lastActiveDaysAgo > 5) {
    support = true;
    reasons.push(
      L(
        `No activity for ${input.lastActiveDaysAgo} days`,
        `${input.lastActiveDaysAgo}일째 활동 없음`,
      ),
    );
  }

  if (!support) {
    reasons.push(
      L(
        `${pct(completion)} done, on pace for day ${input.startedDaysAgo}`,
        `${pct(completion)} 진행, ${input.startedDaysAgo}일차 진도에 맞음`,
      ),
    );
    if (average !== null)
      reasons.push(L(`Quiz average ${average}%`, `퀴즈 평균 ${average}%`));
    if (completion >= 1 && average !== null)
      reasons.push(
        L(
          `Retake checks to reach ${PASS_MARK}%`,
          `${PASS_MARK}%를 넘기려면 퀴즈 재응시`,
        ),
      );
  }

  return {
    status: support ? "needs-support" : "on-track",
    score,
    average,
    expected,
    reasons,
  };
}
