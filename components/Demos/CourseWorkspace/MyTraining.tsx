"use client";

import Link from "./Navigation";
import { PageHead } from "./AppShell";
import { courseProgress, useStore } from "./Store";
import { Bar, Icon } from "./ui";
import { COMPANY, courseMinutes } from "@/lib/onboarding/workspace/courses";
import { L } from "@/lib/onboarding/workspace/locale";
import type { Course, CourseProgress } from "@/lib/onboarding/workspace/types";

/**
 * The employee's own training. Pattern from Mobbin references (Uxcel "Continue learning",
 * Coursera "My Learning", Skillshare course rows): one card that resumes the next lesson,
 * then every assigned course as a row with a cover, status and progress.
 */

type Next = { label: string; minutes: number; remaining: number };

/** The first unfinished lesson or quiz, and the minutes left in the course. */
function nextStep(c: Course, p: CourseProgress | undefined): Next | null {
  let next: Next | null = null;
  let remaining = 0;
  for (const m of c.modules) {
    for (const l of m.lessons) {
      if (p?.done[l.id]) continue;
      remaining += l.minutes;
      next ??= { label: l.title, minutes: l.minutes, remaining: 0 };
    }
    if (m.quiz.length && !p?.scores[m.id]) {
      remaining += m.quiz.length;
      next ??= {
        label: L(`${m.title} quiz`, `${m.title} 퀴즈`),
        minutes: m.quiz.length,
        remaining: 0,
      };
    }
  }
  return next ? { ...next, remaining } : null;
}

type Status = "new" | "doing" | "done";
const STATUS: Record<Status, string> = {
  new: L("Not started", "시작 전"),
  doing: L("In progress", "진행 중"),
  done: L("Completed", "완료"),
};
const ACTION: Record<Status, string> = {
  new: L("Start", "시작하기"),
  doing: L("Continue", "이어서 하기"),
  done: L("Review", "다시 보기"),
};

function Cover({
  c,
  value,
  size = "sm",
}: {
  c: Course;
  value: number;
  size?: "sm" | "lg";
}) {
  return (
    <div
      className={`ml-cover ml-cover-${size}`}
      style={{ ["--h" as string]: c.hue }}
      aria-hidden="true"
    >
      <Icon name="learn" size={size === "lg" ? 34 : 22} />
      <span className="ml-cover-bar">
        <span style={{ width: `${Math.round(value * 100)}%` }} />
      </span>
    </div>
  );
}

export default function MyTraining() {
  const { courses, progress } = useStore();
  const published = courses.filter((c) => c.status === "published");
  const drafts = courses.length - published.length;
  const rows = published.map((c) => {
    const p = courseProgress(c, progress[c.id]);
    const status: Status = p.finished ? "done" : p.steps > 0 ? "doing" : "new";
    return { c, p, status, next: nextStep(c, progress[c.id]) };
  });
  const lessonsTotal = rows.reduce((n, r) => n + r.p.lessonsTotal, 0);
  const lessonsDone = rows.reduce((n, r) => n + r.p.lessonsDone, 0);
  const overall = rows.length
    ? rows.reduce((n, r) => n + r.p.steps, 0) / rows.length
    : 0;
  const finished = rows.filter((r) => r.status === "done").length;
  const resume =
    rows.find((r) => r.status === "doing") ??
    rows.find((r) => r.status === "new");
  const pct = (v: number) => `${Math.round(v * 100)}%`;

  return (
    <div className="page">
      <PageHead
        eyebrow={L("Employee view", "직원 화면")}
        title={L("Hi Alex, welcome aboard", "Alex 님, 입사를 환영해요")}
        lede={L(
          "These are the courses available to you in this sample workspace. Read the lessons, practice with quizzes, and track your progress.",
          `${COMPANY}의 신입 바리스타가 되셨어요. 아래는 배정된 교육 과정이에요. 레슨 하나는 몇 분이면 끝나고 휴대폰에서도 볼 수 있어요.`,
        )}
      />

      <section
        className="ml-overview"
        aria-label={L("Onboarding progress", "온보딩 진행률")}
      >
        <div className="ml-overview-main">
          <div className="ml-overview-head">
            <span className="ml-label">
              {L("Onboarding progress", "온보딩 진행률")}
            </span>
            <span className="ml-big">{pct(overall)}</span>
          </div>
          <Bar
            value={overall}
            tone="accent"
            label={L("Overall onboarding progress", "전체 온보딩 진행률")}
          />
          <span className="muted small">
            {L(
              `${lessonsDone} of ${lessonsTotal} lessons done`,
              `레슨 ${lessonsTotal}개 중 ${lessonsDone}개 완료`,
            )}
          </span>
        </div>
        <dl className="ml-stats">
          <div>
            <dt>{L("Assigned", "배정된 과정")}</dt>
            <dd>{rows.length}</dd>
          </div>
          <div>
            <dt>{L("Completed", "완료")}</dt>
            <dd>{finished}</dd>
          </div>
          <div>
            <dt>{L("Target", "목표")}</dt>
            <dd className="ml-target">{L("Within 14 days", "14일 안")}</dd>
          </div>
        </dl>
      </section>

      {resume && resume.next && (
        <section
          className="ml-resume"
          aria-label={L("Continue learning", "이어서 학습하기")}
        >
          <Cover c={resume.c} value={resume.p.steps} size="lg" />
          <div className="ml-resume-body">
            <span className="ml-kicker">
              {resume.status === "doing"
                ? L("Continue learning", "이어서 학습하기")
                : L("Start here", "여기서 시작하세요")}
            </span>
            <h2>{resume.c.title}</h2>
            <p className="ml-next">
              <span className="muted">{L("Next:", "다음:")}</span>{" "}
              {resume.next.label}
              <span className="muted">
                {L(
                  ` · ${resume.next.minutes} min`,
                  `, ${resume.next.minutes}분`,
                )}
              </span>
            </p>
            <div className="ml-progress">
              <Bar
                value={resume.p.steps}
                tone="accent"
                label={L(
                  `${resume.c.title} progress`,
                  `${resume.c.title} 진행률`,
                )}
              />
              <span className="num">{pct(resume.p.steps)}</span>
              <span className="ml-left">
                <Icon name="clock" size={14} />{" "}
                {L(
                  `${resume.next.remaining} min left`,
                  `${resume.next.remaining}분 남음`,
                )}
              </span>
            </div>
          </div>
          <Link
            href={`/learn/${resume.c.id}`}
            className="btn btn-accent ml-resume-btn"
          >
            {ACTION[resume.status]} <Icon name="arrow" size={16} />
          </Link>
        </section>
      )}

      <section aria-labelledby="assigned">
        <h2 id="assigned" className="h-sec">
          {L("Assigned courses", "배정된 과정")}{" "}
          <span className="count">{rows.length}</span>
        </h2>
        <ul className="ml-list">
          {rows.map(({ c, p, status, next }) => (
            <li key={c.id} className="ml-row">
              <Cover c={c} value={p.steps} />
              <div className="ml-row-main">
                <h3>{c.title}</h3>
                <p className="muted small ml-summary">{c.summary}</p>
                <p className="ml-meta">
                  <span>
                    <Icon name="clock" size={14} />{" "}
                    {L(
                      `about ${courseMinutes(c)} min`,
                      `약 ${courseMinutes(c)}분`,
                    )}
                  </span>
                  <span>
                    {L(
                      `${c.modules.length} modules`,
                      `모듈 ${c.modules.length}개`,
                    )}
                  </span>
                  {p.scores.length > 0 && (
                    <span>
                      {L("Quiz average", "퀴즈 평균")}{" "}
                      {Math.round(
                        p.scores.reduce((a, b) => a + b, 0) / p.scores.length,
                      )}
                      %
                    </span>
                  )}
                </p>
              </div>
              <div className="ml-row-status">
                <span className={`ml-status ml-status-${status}`}>
                  {STATUS[status]}
                </span>
                <span className="small muted">
                  {status === "done" || !next
                    ? L(
                        `${p.lessonsTotal} of ${p.lessonsTotal} lessons`,
                        `레슨 ${p.lessonsTotal}개 모두 완료`,
                      )
                    : L(`Next: ${next.label}`, `다음: ${next.label}`)}
                </span>
                <span className="ml-row-bar">
                  <Bar
                    value={p.steps}
                    tone={status === "done" ? "go" : "ink"}
                    label={L(`${c.title} progress`, `${c.title} 진행률`)}
                  />
                  <span className="num">{pct(p.steps)}</span>
                </span>
              </div>
              <Link
                href={`/learn/${c.id}`}
                className={`btn btn-sm ${status === "doing" ? "btn-ink" : "btn-line"}`}
              >
                {ACTION[status]}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {drafts > 0 && (
        <p className="muted small note">
          {L(
            `${drafts} draft ${drafts === 1 ? "course is" : "courses are"} hidden here until an admin publishes ${drafts === 1 ? "it" : "them"}.`,
            `초안 과정 ${drafts}개는 관리자가 게시하기 전까지 여기에 보이지 않아요.`,
          )}
        </p>
      )}
    </div>
  );
}
