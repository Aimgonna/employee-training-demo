"use client";

import Link from "./Navigation";
import { useParams, useRouter, useSearchParams } from "./Navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { L } from "@/lib/onboarding/workspace/locale";
import {
  completionReadiness,
  emptyProgress,
} from "@/lib/onboarding/workspace/state";
import { LessonSources } from "./LessonSources";
import type { Course, CourseProgress } from "@/lib/onboarding/workspace/types";
import { LessonBody } from "./LessonBody";
import { Quiz } from "./Quiz";
import { courseProgress, useStore } from "./Store";
import { Bar, Icon, ReadinessChip } from "./ui";
import type { LearningView } from "@/lib/onboarding/walkthrough";

type Step =
  | { kind: "lesson"; moduleIndex: number; lessonIndex: number; id: string }
  | { kind: "quiz"; moduleIndex: number; id: string };

function stepsOf(c: Course): Step[] {
  const out: Step[] = [];
  c.modules.forEach((m, mi) => {
    m.lessons.forEach((l, li) =>
      out.push({ kind: "lesson", moduleIndex: mi, lessonIndex: li, id: l.id }),
    );
    if (m.quiz.length) out.push({ kind: "quiz", moduleIndex: mi, id: m.id });
  });
  return out;
}

function isDone(s: Step, p: CourseProgress | undefined) {
  return s.kind === "lesson" ? !!p?.done[s.id] : !!p?.scores[s.id];
}

/** Every lesson done and every quiz answered correctly, for the completion screen preview. Never saved. */
function sampleFinished(c: Course): CourseProgress {
  const out: CourseProgress = { done: {}, scores: {} };
  for (const m of c.modules) {
    for (const l of m.lessons) out.done[l.id] = true;
    if (m.quiz.length)
      out.scores[m.id] = { correct: m.quiz.length, total: m.quiz.length };
  }
  return out;
}

export function Player({
  onViewChange,
}: {
  onViewChange?: (view: LearningView) => void;
}) {
  const { courseId } = useParams<{ courseId: string }>();
  const router = useRouter();
  // ?preview=done shows the completion screen with sample answers, without touching saved progress.
  const params = useSearchParams();
  const preview = params.get("preview") === "done";
  const fromFirstLesson = params.get("view") === "lesson";
  const {
    getCourse,
    progress: savedProgress,
    markLesson: recordLesson,
    setScore: recordScore,
    resetProgress: clearProgress,
    loaded,
  } = useStore();
  const course = getCourse(courseId);
  const draftPreview = course?.status === "draft";
  const [previewProgress, setPreviewProgress] =
    useState<CourseProgress>(emptyProgress);
  const progress = draftPreview
    ? { [courseId]: previewProgress }
    : savedProgress;
  const markLesson = (id: string, lesson: string) =>
    draftPreview
      ? setPreviewProgress((p) => ({
          ...p,
          done: { ...p.done, [lesson]: true },
        }))
      : recordLesson(id, lesson);
  const setScore = (
    id: string,
    module: string,
    r: { correct: number; total: number },
  ) =>
    draftPreview
      ? setPreviewProgress((p) => ({
          ...p,
          scores: { ...p.scores, [module]: r },
        }))
      : recordScore(id, module, r);
  const resetProgress = (id: string) =>
    draftPreview ? setPreviewProgress(emptyProgress()) : clearProgress(id);
  const sample = useMemo(
    () => (course ? sampleFinished(course) : undefined),
    [course],
  );
  const p = preview ? sample : progress[courseId];
  const steps = useMemo(() => (course ? stepsOf(course) : []), [course]);
  const [at, setAt] = useState<number | "done" | null>(() => {
    if (!course) return null;
    if (fromFirstLesson && steps.length) return 0;
    const next = steps.findIndex((s) => !isDone(s, progress[courseId]));
    return next === -1 ? "done" : next;
  });
  const mainRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    onViewChange?.(preview || at === "done" ? "completion" : "lesson");
  }, [at, preview, onViewChange]);

  useEffect(() => {
    mainRef.current?.scrollTo?.({ top: 0 });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [at, preview]);

  if (!course) {
    return (
      <div className="page">
        <p className="empty">
          {loaded
            ? L(
                "This course does not exist in this browser.",
                "이 브라우저에는 없는 과정이에요.",
              )
            : L("Loading…", "불러오는 중…")}
        </p>
        <Link href="/learn" className="btn btn-line">
          {L("Back to my training", "내 교육으로")}
        </Link>
      </div>
    );
  }

  if (!steps.length)
    return (
      <div className="page">
        <h1>No lessons yet</h1>
        <p>Add lessons to this course before learning.</p>
        <Link href={"/courses/" + course.id}>Edit course</Link>
      </div>
    );
  const prog = courseProgress(course, p);
  const goNext = (from: number) => {
    const after = steps.findIndex(
      (s, i) => i > from && !isDone(s, progress[courseId]),
    );
    const anyLeft = steps.findIndex(
      (s, i) => i !== from && !isDone(s, progress[courseId]),
    );
    setAt(after !== -1 ? after : anyLeft !== -1 ? anyLeft : "done");
  };

  const open = (i: number) => {
    if (preview) router.replace(`/learn/${courseId}?view=lesson`);
    setAt(i);
  };

  const step = !preview && typeof at === "number" ? steps[at] : undefined;
  const currentModule = step ? course.modules[step.moduleIndex] : undefined;
  const lesson =
    step?.kind === "lesson" && currentModule
      ? currentModule.lessons[step.lessonIndex]
      : undefined;

  return (
    <div className="player">
      {preview && (
        <div className="draft-banner preview-banner">
          <Icon name="eye" size={16} />{" "}
          {L(
            "Preview of the end screen with sample answers. Your own progress is not changed.",
            "샘플 답안으로 채운 완료 화면 미리 보기예요. 내 진행 기록은 바뀌지 않아요.",
          )}{" "}
          <Link href={`/learn/${courseId}`}>
            {L("Take the course yourself", "직접 과정 들어 보기")}
          </Link>
        </div>
      )}
      {course.status === "draft" && (
        <div className="draft-banner">
          <Icon name="eye" size={16} />{" "}
          {L(
            "Draft preview. Progress is not recorded. Publish this course to make it available in My training.",
            "초안 과정 미리 보기예요. 게시하기 전에는 직원에게 보이지 않아요.",
          )}
        </div>
      )}
      <div className="player-top">
        <Link href="/learn" className="back">
          <Icon name="arrow" size={16} className="flip" />{" "}
          {L("My training", "내 교육")}
        </Link>
        <span className="player-title">{course.title}</span>
        <span className="player-pct">{Math.round(prog.steps * 100)}%</span>
      </div>
      <Bar
        value={prog.steps}
        tone="accent"
        label={L("Course progress", "과정 진행률")}
      />

      <div className="player-grid">
        <nav className="toc" aria-label={L("Course contents", "과정 목차")}>
          {course.modules.map((m, mi) => {
            const mSteps = steps
              .map((s, i) => ({ s, i }))
              .filter(({ s }) => s.moduleIndex === mi);
            const doneCount = mSteps.filter(({ s }) => isDone(s, p)).length;
            return (
              <div key={m.id} className="toc-mod">
                <p className="toc-mod-title">
                  <span>{m.title}</span>
                  <span className="muted small">
                    {doneCount}/{mSteps.length}
                  </span>
                </p>
                {mSteps.map(({ s, i }) => {
                  const done = isDone(s, p);
                  const label =
                    s.kind === "lesson"
                      ? m.lessons[s.lessonIndex]!.title
                      : L("Check your knowledge", "이해도 확인");
                  return (
                    <button
                      key={s.id}
                      type="button"
                      className={`toc-item ${!preview && at === i ? "is-now" : ""} ${done ? "is-done" : ""}`}
                      onClick={() => open(i)}
                    >
                      <span className="toc-mark" aria-hidden="true">
                        {done && <Icon name="check" size={13} />}
                      </span>
                      <span>{label}</span>
                      {done && <span className="sr-only">(done)</span>}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <div className="player-main" ref={mainRef}>
          {preview && sample && (
            <Completion
              course={course}
              sample={sample}
              onRestart={() => open(0)}
            />
          )}
          {!preview && at === "done" && (
            <Completion
              course={course}
              sample={draftPreview ? previewProgress : undefined}
              draftPreview={draftPreview}
              onRestart={() => (resetProgress(course.id), setAt(0))}
            />
          )}

          {lesson && currentModule && typeof at === "number" && (
            <article className="lesson" key={lesson.id}>
              <p className="eyebrow">
                {L(
                  `${currentModule.title} · ${lesson.minutes} min read`,
                  `${currentModule.title}, ${lesson.minutes}분 분량`,
                )}
              </p>
              <h1 className="lesson-h">{lesson.title}</h1>
              <LessonBody blocks={lesson.blocks} />
              <LessonSources lesson={lesson} />
              <div className="lesson-foot">
                {at > 0 ? (
                  <button
                    type="button"
                    className="btn btn-line"
                    onClick={() => setAt(at - 1)}
                  >
                    {L("Back", "이전")}
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  className="btn btn-ink"
                  onClick={() => {
                    markLesson(course.id, lesson.id);
                    goNext(at);
                  }}
                >
                  {p?.done[lesson.id]
                    ? L("Next", "다음")
                    : L("Mark complete and continue", "완료하고 다음으로")}{" "}
                  <Icon name="arrow" size={16} />
                </button>
              </div>
            </article>
          )}

          {step?.kind === "quiz" && currentModule && typeof at === "number" && (
            <div className="lesson">
              {p?.scores[currentModule.id] && (
                <p className="muted small retake">
                  {L(
                    `Last score ${p.scores[currentModule.id]!.correct} of ${p.scores[currentModule.id]!.total}. Taking it again replaces the score.`,
                    `지난 점수 ${p.scores[currentModule.id]!.total}문항 중 ${p.scores[currentModule.id]!.correct}개 정답. 다시 풀면 점수가 바뀌어요.`,
                  )}
                </p>
              )}
              <Quiz
                key={
                  currentModule.id +
                  (p?.scores[currentModule.id] ? "-retake" : "")
                }
                title={L(
                  `Check your knowledge · ${currentModule.title}`,
                  `이해도 확인: ${currentModule.title}`,
                )}
                questions={currentModule.quiz}
                doneLabel={L("Save and continue", "저장하고 다음으로")}
                onDone={(r) => {
                  setScore(course.id, currentModule.id, r);
                  goNext(at);
                }}
              />
            </div>
          )}

          {!preview && at === null && (
            <p className="empty">{L("Loading…", "불러오는 중…")}</p>
          )}
        </div>
      </div>
    </div>
  );
}

function Completion({
  course,
  onRestart,
  sample,
  draftPreview = false,
}: {
  course: Course;
  onRestart: () => void;
  sample?: CourseProgress;
  draftPreview?: boolean;
}) {
  const { progress } = useStore();
  const p = sample ?? progress[course.id];
  const prog = courseProgress(course, p);
  const r = completionReadiness(course, p);
  const avg = r.average;

  return (
    <div className="done">
      <span
        className={`stamp stamp-big ${r.status === "ready" ? "" : "stamp-soft"}`}
      >
        {r.status === "ready"
          ? L("Ready", "준비 완료")
          : L("Almost", "거의 다 왔어요")}
      </span>
      <p className="eyebrow">{L("Course complete", "과정 완료")}</p>
      <h1 className="lesson-h">
        {L(`You finished ${course.title}`, `${course.title} 과정을 마쳤어요`)}
      </h1>
      <p className="lede">
        {draftPreview
          ? "Preview complete. Publish this course to record employee progress."
          : r.status === "ready"
            ? L(
                "Nice work. Your manager can now see you as ready for this part of the job.",
                "잘했어요. 이제 매니저 화면에 이 업무를 할 준비가 됐다고 표시돼요.",
              )
            : L(
                "You finished every lesson. Retake the quizzes under 80% to be marked ready.",
                "레슨은 모두 마쳤어요. 80% 미만인 퀴즈를 다시 풀면 준비 완료로 표시돼요.",
              )}
      </p>
      <div className="done-grid">
        <div className="done-stat">
          <span>{L("Lessons", "레슨")}</span>
          <b>
            {prog.lessonsDone}/{prog.lessonsTotal}
          </b>
        </div>
        <div className="done-stat">
          <span>{L("Quiz average", "퀴즈 평균")}</span>
          <b>{avg === null ? L("n/a", "없음") : `${avg}%`}</b>
        </div>
        <div className="done-stat">
          <span>
            {draftPreview
              ? "Preview status"
              : L("Status for your manager", "매니저에게 보이는 상태")}
          </span>
          <ReadinessChip status={r.status} />
        </div>
      </div>
      <ul className="done-mods">
        {course.modules
          .filter((m) => m.quiz.length)
          .map((m) => {
            const s = p?.scores[m.id];
            const pct = s ? Math.round((s.correct / s.total) * 100) : null;
            return (
              <li key={m.id}>
                <span>{m.title}</span>
                <span className={pct !== null && pct < 80 ? "warn" : ""}>
                  {s
                    ? L(
                        `${s.correct} of ${s.total} correct`,
                        `${s.total}문항 중 ${s.correct}개 정답`,
                      )
                    : L("Not taken", "안 봄")}
                </span>
              </li>
            );
          })}
      </ul>
      {sample ? (
        <div className="done-actions">
          <button type="button" className="btn btn-accent" onClick={onRestart}>
            {L("Take the course yourself", "직접 과정 들어 보기")}{" "}
            <Icon name="arrow" size={16} />
          </button>
          <Link href="/learn" className="btn btn-line">
            {L("Back to my training", "내 교육으로")}
          </Link>
        </div>
      ) : (
        <div className="done-actions">
          <Link href="/team" className="btn btn-accent">
            {L("See it in the manager view", "매니저 화면에서 보기")}{" "}
            <Icon name="arrow" size={16} />
          </Link>
          <Link href="/learn" className="btn btn-line">
            {L("Back to my training", "내 교육으로")}
          </Link>
          <button type="button" className="link-btn" onClick={onRestart}>
            <Icon name="reset" size={14} /> {L("Start over", "처음부터 다시")}
          </button>
        </div>
      )}
    </div>
  );
}
