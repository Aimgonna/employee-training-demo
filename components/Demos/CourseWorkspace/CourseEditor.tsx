"use client";

import Link from "./Navigation";
import { useParams } from "./Navigation";
import { useState } from "react";
import { newId } from "@/lib/onboarding/workspace/courses";
import { L } from "@/lib/onboarding/workspace/locale";
import type {
  Block,
  Course,
  Lesson,
  Module,
  Question,
} from "@/lib/onboarding/workspace/types";
import { LessonPreview } from "./LessonPreview";
import { useStore } from "./Store";
import { Icon, useToast } from "./ui";

type Sel =
  | { kind: "lesson"; m: string; l: string }
  | { kind: "quiz"; m: string }
  | { kind: "module"; m: string };

const BLOCK_LABEL: Record<Block["kind"], string> = {
  h: L("Heading", "소제목"),
  p: L("Paragraph", "문단"),
  points: L("Key points", "핵심 정리"),
  steps: L("Steps", "순서"),
  tip: L("Tip", "팁"),
};

const newLesson = (): Lesson => ({
  id: newId("l"),
  title: L("New lesson", "새 레슨"),
  minutes: 3,
  blocks: [
    {
      kind: "p",
      text: L("Write the lesson here.", "여기에 레슨 내용을 쓰세요."),
    },
  ],
});

function firstSel(c: Course): Sel | null {
  const m = c.modules[0];
  if (!m) return null;
  const l = m.lessons[0];
  return l ? { kind: "lesson", m: m.id, l: l.id } : { kind: "module", m: m.id };
}

export function CourseEditor() {
  const { courseId } = useParams<{ courseId: string }>();
  const { getCourse, updateCourse, loaded } = useStore();
  const toast = useToast();
  const course = getCourse(courseId);
  const [selection, setSel] = useState<Sel | null>(null);
  const [tab, setTab] = useState<"edit" | "preview">("edit");

  const sel =
    selection &&
    course?.modules.some(
      (m) =>
        m.id === selection.m &&
        (selection.kind !== "lesson" ||
          m.lessons.some((l) => l.id === selection.l)),
    )
      ? selection
      : course
        ? firstSel(course)
        : null;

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
        <Link href="/courses" className="btn btn-line">
          {L("Back to courses", "과정 목록으로")}
        </Link>
      </div>
    );
  }

  const set = (fn: (c: Course) => Course) => updateCourse(course.id, fn);
  const setModule = (mid: string, fn: (m: Module) => Module) =>
    set((c) => ({
      ...c,
      modules: c.modules.map((m) => (m.id === mid ? fn(m) : m)),
    }));
  const setLesson = (mid: string, lid: string, fn: (l: Lesson) => Lesson) =>
    setModule(mid, (m) => ({
      ...m,
      lessons: m.lessons.map((l) => (l.id === lid ? fn(l) : l)),
    }));

  const addModule = () => {
    const m: Module = {
      id: newId("m"),
      title: L(
        `Module ${course.modules.length + 1}`,
        `모듈 ${course.modules.length + 1}`,
      ),
      lessons: [newLesson()],
      quiz: [],
    };
    set((c) => ({ ...c, modules: [...c.modules, m] }));
    setSel({ kind: "lesson", m: m.id, l: m.lessons[0]!.id });
  };
  const addLesson = (mid: string) => {
    const l = newLesson();
    setModule(mid, (m) => ({ ...m, lessons: [...m.lessons, l] }));
    setSel({ kind: "lesson", m: mid, l: l.id });
  };

  const currentModule = course.modules.find((m) => m.id === sel?.m);
  const lesson =
    sel?.kind === "lesson"
      ? currentModule?.lessons.find((l) => l.id === sel.l)
      : undefined;

  return (
    <div className="page page-wide">
      <div className="ed-top">
        <Link href="/courses" className="back">
          <Icon name="arrow" size={16} className="flip" />{" "}
          {L("All courses", "전체 과정")}
        </Link>
        <div className="ed-top-actions">
          <div
            className="seg"
            role="radiogroup"
            aria-label={L("Course status", "과정 상태")}
          >
            {(["draft", "published"] as const).map((s) => (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={course.status === s}
                className={course.status === s ? "is-on" : ""}
                onClick={() => {
                  set((c) => ({ ...c, status: s }));
                  toast(
                    s === "published"
                      ? L(
                          "Published: employees can see it in My training",
                          "게시했어요. 이제 직원의 내 교육에 보여요",
                        )
                      : L("Moved back to draft", "초안으로 되돌렸어요"),
                  );
                }}
              >
                {s === "draft" ? L("Draft", "초안") : L("Published", "게시됨")}
              </button>
            ))}
          </div>
          <Link href={`/learn/${course.id}`} className="btn btn-line btn-sm">
            <Icon name="eye" size={16} />{" "}
            {L("Preview as employee", "직원 화면으로 미리 보기")}
          </Link>
        </div>
      </div>

      <div className="ed-head">
        <label className="sr-only" htmlFor="ctitle">
          {L("Course title", "과정 제목")}
        </label>
        <input
          id="ctitle"
          className="ed-title"
          value={course.title}
          onChange={(e) => set((c) => ({ ...c, title: e.target.value }))}
        />
        <div className="ed-fields">
          <label>
            <span>{L("Who it is for", "대상")}</span>
            <input
              value={course.audience}
              onChange={(e) => set((c) => ({ ...c, audience: e.target.value }))}
            />
          </label>
          <label className="grow">
            <span>{L("Summary", "요약")}</span>
            <input
              value={course.summary}
              onChange={(e) => set((c) => ({ ...c, summary: e.target.value }))}
            />
          </label>
        </div>
        <p className="saved">
          <Icon name="check" size={14} /> {course.updated}.{" "}
          {L("Saved in this browser.", "이 브라우저에 저장됨.")}
        </p>
      </div>

      {course.review && (
        <details className="source-review">
          <summary>Source review & open questions</summary>
          <p>{course.review.note || "No reviewer notes added."}</p>
          {course.review.needsConfirmation.map((item) => (
            <p key={item}>{item}</p>
          ))}
          {course.review.supplement && (
            <p>
              Reviewer supplement: {course.review.supplement.text}
              <br />
              Source: {course.review.supplement.source}
            </p>
          )}
        </details>
      )}
      <div className="ed">
        <nav className="outline" aria-label={L("Course outline", "과정 구성")}>
          {course.modules.map((m, mi) => (
            <div key={m.id} className="ol-module">
              <button
                type="button"
                className={`ol-mod-title ${sel?.kind === "module" && sel.m === m.id ? "is-sel" : ""}`}
                onClick={() => setSel({ kind: "module", m: m.id })}
              >
                <span className="ol-n">{String(mi + 1).padStart(2, "0")}</span>
                {m.title}
              </button>
              {m.lessons.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  className={`ol-item ${sel?.kind === "lesson" && sel.l === l.id ? "is-sel" : ""}`}
                  onClick={() => {
                    setSel({ kind: "lesson", m: m.id, l: l.id });
                    setTab("edit");
                  }}
                >
                  <Icon name="doc" size={15} />
                  <span>{l.title}</span>
                  <span className="ol-min">
                    {L(`${l.minutes}m`, `${l.minutes}분`)}
                  </span>
                </button>
              ))}
              <button
                type="button"
                className={`ol-item ol-quiz ${sel?.kind === "quiz" && sel.m === m.id ? "is-sel" : ""}`}
                onClick={() => setSel({ kind: "quiz", m: m.id })}
              >
                <Icon name="quiz" size={15} />
                <span>{L("Quiz", "퀴즈")}</span>
                <span className="ol-min">
                  {L(`${m.quiz.length} q`, `${m.quiz.length}문항`)}
                </span>
              </button>
              <button
                type="button"
                className="ol-add"
                onClick={() => addLesson(m.id)}
              >
                <Icon name="plus" size={14} /> {L("Lesson", "레슨")}
              </button>
            </div>
          ))}
          <button
            type="button"
            className="btn btn-line btn-sm ol-add-mod"
            onClick={addModule}
          >
            <Icon name="plus" size={16} /> {L("Add module", "모듈 추가")}
          </button>
        </nav>

        <section className="panel" aria-live="polite">
          {currentModule && sel?.kind === "module" && (
            <div className="panel-in">
              <p className="eyebrow">{L("Module", "모듈")}</p>
              <label className="field">
                <span>{L("Module title", "모듈 제목")}</span>
                <input
                  value={currentModule.title}
                  onChange={(e) =>
                    setModule(currentModule.id, (m) => ({
                      ...m,
                      title: e.target.value,
                    }))
                  }
                />
              </label>
              <p className="muted small">
                {L(
                  `${currentModule.lessons.length} lessons and ${currentModule.quiz.length} quiz questions.`,
                  `레슨 ${currentModule.lessons.length}개, 퀴즈 ${currentModule.quiz.length}문항.`,
                )}
              </p>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                disabled={course.modules.length <= 1}
                onClick={() => {
                  set((c) => ({
                    ...c,
                    modules: c.modules.filter((m) => m.id !== currentModule.id),
                  }));
                  setSel(null);
                  toast(L("Module removed", "모듈을 지웠어요"));
                }}
              >
                <Icon name="trash" size={15} />{" "}
                {L("Remove module", "모듈 삭제")}
              </button>
            </div>
          )}

          {currentModule && lesson && (
            <div className="panel-in">
              <div className="panel-head">
                <p className="eyebrow">
                  {L(
                    `Lesson in ${currentModule.title}`,
                    `${currentModule.title} 모듈의 레슨`,
                  )}
                </p>
                <div
                  className="seg seg-sm"
                  role="tablist"
                  aria-label={L("Lesson view", "레슨 보기 방식")}
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === "edit"}
                    className={tab === "edit" ? "is-on" : ""}
                    onClick={() => setTab("edit")}
                  >
                    {L("Edit", "편집")}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === "preview"}
                    className={tab === "preview" ? "is-on" : ""}
                    onClick={() => setTab("preview")}
                  >
                    {L("Employee preview", "직원 화면 미리 보기")}
                  </button>
                </div>
              </div>
              {tab === "preview" ? (
                <LessonPreview
                  course={course}
                  module={currentModule}
                  lesson={lesson}
                />
              ) : (
                <LessonForm
                  lesson={lesson}
                  onChange={(fn) => setLesson(currentModule.id, lesson.id, fn)}
                  onDelete={
                    currentModule.lessons.length > 1
                      ? () => {
                          setModule(currentModule.id, (m) => ({
                            ...m,
                            lessons: m.lessons.filter(
                              (l) => l.id !== lesson.id,
                            ),
                          }));
                          setSel({ kind: "module", m: currentModule.id });
                          toast(L("Lesson removed", "레슨을 지웠어요"));
                        }
                      : undefined
                  }
                />
              )}
            </div>
          )}

          {currentModule && sel?.kind === "quiz" && (
            <div className="panel-in">
              <p className="eyebrow">
                {L(
                  `Quiz for ${currentModule.title}`,
                  `${currentModule.title} 모듈 퀴즈`,
                )}
              </p>
              <QuizForm
                quiz={currentModule.quiz}
                onChange={(quiz) =>
                  setModule(currentModule.id, (m) => ({ ...m, quiz }))
                }
              />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function LessonForm({
  lesson,
  onChange,
  onDelete,
}: {
  lesson: Lesson;
  onChange: (fn: (l: Lesson) => Lesson) => void;
  onDelete?: () => void;
}) {
  const setBlock = (i: number, b: Block) =>
    onChange((l) => ({
      ...l,
      blocks: l.blocks.map((x, j) => (j === i ? b : x)),
    }));
  const add = (kind: Block["kind"]) =>
    onChange((l) => ({
      ...l,
      blocks: [
        ...l.blocks,
        kind === "points" || kind === "steps"
          ? {
              kind,
              items: [
                L("First item", "첫째 항목"),
                L("Second item", "둘째 항목"),
              ],
            }
          : { kind, text: "" },
      ],
    }));
  return (
    <>
      <div className="form-row">
        <label className="field grow">
          <span>{L("Lesson title", "레슨 제목")}</span>
          <input
            value={lesson.title}
            onChange={(e) => onChange((l) => ({ ...l, title: e.target.value }))}
          />
        </label>
        <label className="field">
          <span>{L("Minutes", "분량(분)")}</span>
          <select
            value={lesson.minutes}
            onChange={(e) =>
              onChange((l) => ({ ...l, minutes: Number(e.target.value) }))
            }
          >
            {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="blocks">
        {lesson.blocks.map((b, i) => (
          <div key={i} className={`block-ed block-ed-${b.kind}`}>
            <div className="block-ed-head">
              <span>{BLOCK_LABEL[b.kind]}</span>
              <button
                type="button"
                className="icon-btn"
                aria-label={L(
                  `Remove ${BLOCK_LABEL[b.kind]}`,
                  `${BLOCK_LABEL[b.kind]} 지우기`,
                )}
                onClick={() =>
                  onChange((l) => ({
                    ...l,
                    blocks: l.blocks.filter((_, j) => j !== i),
                  }))
                }
              >
                <Icon name="x" size={15} />
              </button>
            </div>
            {"text" in b ? (
              <textarea
                rows={b.kind === "h" ? 1 : 3}
                value={b.text}
                aria-label={BLOCK_LABEL[b.kind]}
                onChange={(e) => setBlock(i, { ...b, text: e.target.value })}
              />
            ) : (
              <textarea
                rows={Math.max(3, b.items.length)}
                value={b.items.join("\n")}
                aria-label={L(
                  `${BLOCK_LABEL[b.kind]}, one per line`,
                  `${BLOCK_LABEL[b.kind]}, 한 줄에 하나씩`,
                )}
                onChange={(e) =>
                  setBlock(i, { ...b, items: e.target.value.split("\n") })
                }
              />
            )}
            {!("text" in b) && (
              <span className="hint">
                {L("One item per line", "한 줄에 항목 하나")}
              </span>
            )}
          </div>
        ))}
      </div>
      <div className="add-blocks">
        <span className="muted small">{L("Add", "추가")}</span>
        {(["p", "points", "steps", "tip", "h"] as const).map((k) => (
          <button
            key={k}
            type="button"
            className="btn btn-line btn-xs"
            onClick={() => add(k)}
          >
            <Icon name="plus" size={13} /> {BLOCK_LABEL[k]}
          </button>
        ))}
        {onDelete && (
          <button
            type="button"
            className="btn btn-danger btn-xs push"
            onClick={onDelete}
          >
            <Icon name="trash" size={13} /> {L("Remove lesson", "레슨 삭제")}
          </button>
        )}
      </div>
    </>
  );
}

function QuizForm({
  quiz,
  onChange,
}: {
  quiz: Question[];
  onChange: (q: Question[]) => void;
}) {
  const setQ = (i: number, q: Question) =>
    onChange(quiz.map((x, j) => (j === i ? q : x)));
  return (
    <>
      {quiz.length === 0 && (
        <p className="empty">
          {L(
            "No questions yet. Add one, or generate a quiz with AI.",
            "아직 문항이 없어요. 직접 추가하거나 AI로 퀴즈를 만들어 보세요.",
          )}
        </p>
      )}
      <ol className="q-list">
        {quiz.map((q, i) => (
          <li key={q.id} className="q-ed">
            <div className="block-ed-head">
              <span>{L(`Question ${i + 1}`, `문항 ${i + 1}`)}</span>
              <button
                type="button"
                className="icon-btn"
                aria-label={L(
                  `Remove question ${i + 1}`,
                  `문항 ${i + 1} 지우기`,
                )}
                onClick={() => onChange(quiz.filter((_, j) => j !== i))}
              >
                <Icon name="x" size={15} />
              </button>
            </div>
            <textarea
              rows={2}
              value={q.prompt}
              aria-label={L(`Question ${i + 1}`, `문항 ${i + 1}`)}
              onChange={(e) => setQ(i, { ...q, prompt: e.target.value })}
            />
            <fieldset className="opts-ed">
              <legend className="hint">
                {L(
                  "Options. Select the correct answer.",
                  "보기. 정답을 골라 표시하세요.",
                )}
              </legend>
              {q.options.map((o, k) => (
                <div
                  key={k}
                  className={`opt-ed ${q.answer === k ? "is-right" : ""}`}
                >
                  <input
                    type="radio"
                    name={`ans-${q.id}`}
                    checked={q.answer === k}
                    aria-label={L(
                      `Mark option ${k + 1} correct`,
                      `보기 ${k + 1}을 정답으로`,
                    )}
                    onChange={() => setQ(i, { ...q, answer: k })}
                  />
                  <input
                    value={o}
                    aria-label={L(`Option ${k + 1}`, `보기 ${k + 1}`)}
                    onChange={(e) =>
                      setQ(i, {
                        ...q,
                        options: q.options.map((x, j) =>
                          j === k ? e.target.value : x,
                        ),
                      })
                    }
                  />
                  {q.options.length > 2 && (
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={L(
                        `Remove option ${k + 1}`,
                        `보기 ${k + 1} 지우기`,
                      )}
                      onClick={() =>
                        setQ(i, {
                          ...q,
                          options: q.options.filter((_, j) => j !== k),
                          answer:
                            q.answer === k
                              ? 0
                              : q.answer > k
                                ? q.answer - 1
                                : q.answer,
                        })
                      }
                    >
                      <Icon name="x" size={14} />
                    </button>
                  )}
                </div>
              ))}
              {q.options.length < 5 && (
                <button
                  type="button"
                  className="btn btn-line btn-xs"
                  onClick={() =>
                    setQ(i, {
                      ...q,
                      options: [...q.options, L("New option", "새 보기")],
                    })
                  }
                >
                  <Icon name="plus" size={13} /> {L("Option", "보기")}
                </button>
              )}
            </fieldset>
            <label className="field">
              <span>{L("Shown after answering", "답한 뒤 보여 줄 설명")}</span>
              <input
                value={q.explain}
                onChange={(e) => setQ(i, { ...q, explain: e.target.value })}
              />
            </label>
          </li>
        ))}
      </ol>
      <button
        type="button"
        className="btn btn-line btn-sm"
        onClick={() =>
          onChange([
            ...quiz,
            {
              id: newId("q"),
              prompt: L("New question", "새 문항"),
              options: [
                L("Correct answer", "정답"),
                L("Wrong answer", "오답"),
                L("Another wrong answer", "다른 오답"),
              ],
              answer: 0,
              explain: "",
            },
          ])
        }
      >
        <Icon name="plus" size={16} /> {L("Add question", "문항 추가")}
      </button>
    </>
  );
}
