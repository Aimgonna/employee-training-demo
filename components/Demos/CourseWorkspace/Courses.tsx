"use client";

import Link from "./Navigation";
import { useRouter } from "./Navigation";
import { PageHead } from "./AppShell";
import { useStore } from "./Store";
import { Icon, useToast } from "./ui";
import {
  countLessons,
  countQuestions,
  courseFromTemplate,
  courseMinutes,
  TEMPLATES,
} from "@/lib/onboarding/workspace/courses";
import { L } from "@/lib/onboarding/workspace/locale";
import type { Course } from "@/lib/onboarding/workspace/types";

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;

const ORIGIN: Record<Course["origin"], string> = {
  sample: L("Sample", "샘플"),
  template: L("From template", "템플릿에서"),
  ai: L("AI draft", "AI 초안"),
  materials: "From materials",
};

function Cover({ hue, title }: { hue: number; title: string }) {
  return (
    <div
      className="cover"
      style={{ ["--h" as string]: hue }}
      aria-hidden="true"
    >
      <span className="cover-tabs">
        <i />
        <i />
        <i />
      </span>
      <span className="cover-title">{title}</span>
    </div>
  );
}

export default function CoursesPage() {
  const { courses, addCourse } = useStore();
  const router = useRouter();
  const toast = useToast();

  return (
    <div className="page">
      <PageHead
        eyebrow={L("Admin", "관리자")}
        title={L("Courses", "교육 과정")}
        lede={L(
          "Every course is a set of short modules. Each module has lessons and a quiz at the end.",
          "과정은 짧은 모듈 몇 개로 이루어져요. 모듈마다 레슨이 있고 끝에 퀴즈가 있어요.",
        )}
        actions={
          <Link href="/create" className="btn btn-accent">
            <Icon name="spark" /> {L("Create from materials", "AI로 만들기")}
          </Link>
        }
      />

      <section aria-labelledby="yours">
        <h2 id="yours" className="h-sec">
          {L("Your courses", "내 과정")}{" "}
          <span className="count">{courses.length}</span>
        </h2>
        <div className="course-grid">
          {courses.map((c) => (
            <article key={c.id} className="course-card">
              <Cover hue={c.hue} title={c.title} />
              <div className="course-body">
                <div className="course-meta">
                  <span
                    className={`pill ${c.status === "published" ? "pill-go" : "pill-draft"}`}
                  >
                    {c.status === "published"
                      ? L("Published", "게시됨")
                      : L("Draft", "초안")}
                  </span>
                  <span className="muted">{ORIGIN[c.origin]}</span>
                </div>
                <p className="course-aud">{c.audience}</p>
                <p className="course-stats">
                  {L(
                    `${plural(c.modules.length, "module")} · ${plural(countLessons(c), "lesson")} · ${plural(countQuestions(c), "question")} · about ${courseMinutes(c)} min`,
                    `모듈 ${c.modules.length}개, 레슨 ${countLessons(c)}개, 문항 ${countQuestions(c)}개, 약 ${courseMinutes(c)}분`,
                  )}
                </p>
                <div className="course-actions">
                  <Link
                    href={`/courses/${c.id}`}
                    className="btn btn-ink btn-sm"
                  >
                    {L("Edit", "편집")}
                  </Link>
                  <Link href={`/learn/${c.id}`} className="btn btn-line btn-sm">
                    <Icon name="eye" size={16} /> {L("Preview", "미리 보기")}
                  </Link>
                  <span className="muted small push">{c.updated}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="templates" className="templates">
        <h2 id="templates" className="h-sec">
          {L("Start from a template", "템플릿으로 시작하기")}
        </h2>
        <div className="template-row">
          {TEMPLATES.map((t) => (
            <button
              key={t.id}
              type="button"
              className="template"
              onClick={() => {
                const c = courseFromTemplate(t);
                addCourse(c);
                toast(
                  L(
                    `Draft "${t.title}" created`,
                    `"${t.title}" 초안을 만들었어요`,
                  ),
                );
                router.push(`/courses/${c.id}`);
              }}
            >
              <span
                className="template-swatch"
                style={{ ["--h" as string]: t.hue }}
              />
              <span className="template-title">{t.title}</span>
              <span className="template-blurb">{t.blurb}</span>
              <span className="template-foot">
                {L(`${t.modules.length} modules`, `모듈 ${t.modules.length}개`)}{" "}
                <Icon name="plus" size={16} />
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
