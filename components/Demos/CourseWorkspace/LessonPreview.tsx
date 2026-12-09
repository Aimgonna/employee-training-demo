"use client";

import { L } from "@/lib/onboarding/workspace/locale";
import type { Course, Lesson, Module } from "@/lib/onboarding/workspace/types";
import { LessonSources } from "./LessonSources";
import { LessonBody } from "./LessonBody";
import { Bar, Icon } from "./ui";

/**
 * The lesson as an employee sees it on the web, built from the same parts as the real lesson
 * screen (top bar, progress, lesson, footer) inside a thin browser bar. Edits show up live.
 */
export function LessonPreview({
  course,
  module,
  lesson,
}: {
  course: Course;
  module: Module;
  lesson: Lesson;
}) {
  // Position of this lesson among every lesson and quiz in the course, for the progress bar.
  const steps = course.modules.flatMap((m) => [
    ...m.lessons.map((l) => l.id),
    ...(m.quiz.length ? [m.id] : []),
  ]);
  const at = Math.max(0, steps.indexOf(lesson.id));
  const pct = steps.length ? Math.round((at / steps.length) * 100) : 0;

  return (
    <div
      className="web-preview"
      aria-label={L("Employee view on the web", "직원이 웹에서 보는 화면")}
    >
      <div className="web-preview-bar" aria-hidden="true">
        <span className="web-preview-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="web-preview-url">/learn/{course.id}</span>
      </div>
      <div className="player web-preview-body">
        <div className="player-top">
          <span className="back">
            <Icon name="arrow" size={16} className="flip" />{" "}
            {L("My training", "내 교육")}
          </span>
          <span className="player-title">{course.title}</span>
          <span className="player-pct">{pct}%</span>
        </div>
        <Bar
          value={pct / 100}
          tone="accent"
          label={L("Course progress", "과정 진행률")}
        />
        <article className="lesson">
          <p className="eyebrow">
            {L(
              `${module.title} · ${lesson.minutes} min read`,
              `${module.title}, ${lesson.minutes}분 분량`,
            )}
          </p>
          <h1 className="lesson-h">{lesson.title}</h1>
          <LessonBody blocks={lesson.blocks} />
          <LessonSources lesson={lesson} />
          <div className="lesson-foot">
            {at > 0 ? (
              <span className="btn btn-line">{L("Back", "이전")}</span>
            ) : (
              <span />
            )}
            <span className="btn btn-ink">
              {L("Mark complete and continue", "완료하고 다음으로")}{" "}
              <Icon name="arrow" size={16} />
            </span>
          </div>
        </article>
      </div>
    </div>
  );
}
