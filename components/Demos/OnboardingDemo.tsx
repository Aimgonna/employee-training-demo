"use client";
import { useEffect, useRef, useState } from "react";
import {
  documents,
  initialState,
  lessonFor,
  lessonsFor,
  reconcile,
  sourceIds,
  visitStep,
  type DemoState,
  type GoalId,
  type SourceId,
} from "@/lib/onboarding/model";
import { LessonReview } from "./LessonReview";
import s from "./TrainingStudio.module.scss";
const steps = [
  "Source material",
  "Learning goals",
  "Course outline",
  "Review draft",
];
export function OnboardingDemo({
  state,
  onChange,
  onBusyChange,
  onSave,
  storageWarning = false,
}: {
  state: DemoState;
  onChange: (state: DemoState) => void;
  onBusyChange: (busy: boolean) => void;
  onSave: () => void;
  storageWarning?: boolean;
}) {
  const [source, setSource] = useState<SourceId>("A"),
    [rename, setRename] = useState<GoalId | null>(null),
    [title, setTitle] = useState("");
  const [reviewEditing, setReviewEditing] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const resetNotice = useRef<HTMLDivElement>(null);
  const available = lessonsFor(state.sources);
  const valid =
    !!state.audience.trim() && !!state.topic.trim() && state.goals.length > 0;
  useEffect(() => {
    onBusyChange(reviewEditing || !!rename || resetConfirm);
  }, [onBusyChange, reviewEditing, rename, resetConfirm]);
  function update(next: DemoState) {
    onChange(reconcile(next));
  }
  function go(step: number) {
    if (reviewEditing || rename || resetConfirm) return;
    update(visitStep(state, step));
    setRename(null);
    requestAnimationFrame(() => {
      heading.current?.parentElement?.scrollIntoView({ block: "start", behavior: "instant" });
      heading.current?.focus({ preventScroll: true });
    });
  }
  function move(id: GoalId, delta: number) {
    const order = [...state.order],
      i = order.indexOf(id),
      to = i + delta;
    if (to < 0 || to >= order.length) return;
    [order[i], order[to]] = [order[to], order[i]];
    update({ ...state, order });
  }
  function useSampleLessons() {
    const sample = initialState();
    update({
      ...state,
      sources: sample.sources,
      goals: sample.goals,
      order: sample.order,
    });
  }
  const emptyLessons = (
    <div className={s.selectionSummary}>
      <h3>No lessons selected yet.</h3>
      <p className={s.muted}>
        Explore any step, or load the sample lessons to try this screen.
      </p>
      <button className={s.secondary} onClick={useSampleLessons}>
        Use sample lessons
      </button>
    </div>
  );
  return (
    <div className={s.demoApp}>
      <div className={s.stepHeading}>
        <div className={s.stepMeta}>
          <nav className={s.steps} aria-label="Training creation steps">
            {steps.map((label, i) => (
              <button
                key={label}
                aria-label={`Step ${i + 1}: ${label}`}
                aria-current={state.step === i ? "step" : undefined}
                disabled={reviewEditing || !!rename || resetConfirm}
                onClick={() => go(i)}
              >
                <span>0{i + 1}</span>
                <span className={s.stepLabel}>{["Sources", "Goals", "Outline", "Review"][i]}</span>
              </button>
            ))}
          </nav>
          <button
            className={s.textButton}
            disabled={reviewEditing || !!rename}
            aria-expanded={resetConfirm}
            onClick={() => setResetConfirm(!resetConfirm)}
          >
            Reset draft
          </button>
        </div>
        {resetConfirm && (
          <div
            className={s.resetNotice}
            ref={resetNotice}
            tabIndex={-1}
            role="alert"
          >
            <p>
              Reset this draft’s selections and edits? Saved courses and
              learning progress will stay.
            </p>
            <div className={s.actions}>
              <button
                className={s.secondary}
                onClick={() => {
                  update(initialState());
                  setResetConfirm(false);
                  setRename(null);
                  setReviewEditing(false);
                }}
              >
                Clear and restart
              </button>
              <button
                className={s.textButton}
                onClick={() => setResetConfirm(false)}
              >
                Keep working
              </button>
            </div>
          </div>
        )}
        <h2 id="demo-step-heading" ref={heading} tabIndex={-1}>
          {
            [
              "Start with the materials you already have.",
              "What should the employee be able to do?",
              "Shape the learning sequence.",
              "Check the draft against its sources.",
            ][state.step]
          }
        </h2>
        <p className={s.muted}>
          {
            [
              "Select the documents to include. Open any source to read its original text.",
              "Choose outcomes supported by your selected sources.",
              "Reorder lessons and adjust titles before reviewing the draft.",
              "Edit the explanation and quiz, check source references, then try the employee view.",
            ][state.step]
          }
        </p>
      </div>
      {state.step === 0 && (
        <div className={s.sourceGrid}>
          <div>
            <div className={s.selectionHead}>
              <strong>{state.sources.length} sources selected</strong>
              <label className={s.inlineCheck}>
                <input
                  type="checkbox"
                  checked={state.sources.length === 3}
                  onChange={(e) =>
                    update({
                      ...state,
                      sources: e.target.checked ? [...sourceIds] : [],
                    })
                  }
                />
                Select all
              </label>
            </div>
            {sourceIds.map((id) => (
              <div
                className={s.sourceCard}
                key={id}
                data-active={source === id}
              >
                <button
                  className={s.sourceOpen}
                  aria-pressed={source === id}
                  onClick={() => setSource(id)}
                >
                  <span className={s.fileCode}>{id}</span>
                  <span>
                    <strong>{documents[id].name}</strong>
                    <small>{documents[id].description}</small>
                    <small>
                      {source === id ? "Reading source" : "Read source →"}
                    </small>
                  </span>
                </button>
                <label className={s.sourceCheck}>
                  <input
                    aria-label={`Include ${documents[id].name}`}
                    type="checkbox"
                    checked={state.sources.includes(id)}
                    onChange={(e) =>
                      update({
                        ...state,
                        sources: sourceIds.filter((key) =>
                          key === id
                            ? e.target.checked
                            : state.sources.includes(key),
                        ),
                      })
                    }
                  />
                </label>
              </div>
            ))}
            <p className={s.note}>
              Fictional sample documents. No upload is needed for this demo.
            </p>
          </div>
          <article className={s.sourcePreview}>
            <span className={s.eyebrow}>
              Document {source} ·{" "}
              {state.sources.includes(source) ? "Included" : "Excluded"}
            </span>
            <h3>{documents[source].name}</h3>
            {documents[source].sections.map((section) => (
              <section key={section.id}>
                <span className={s.reference}>{section.id}</span>
                <h4>{section.title}</h4>
                <p>{section.text}</p>
              </section>
            ))}
          </article>
        </div>
      )}
      {state.step === 1 && (
        <div className={s.goalGrid}>
          <div>
            <label htmlFor="demo-audience">Who is this training for?</label>
            <input
              id="demo-audience"
              value={state.audience}
              maxLength={100}
              onChange={(e) => update({ ...state, audience: e.target.value })}
            />
            <label htmlFor="demo-topic">Which task are they learning?</label>
            <input
              id="demo-topic"
              value={state.topic}
              maxLength={100}
              onChange={(e) => update({ ...state, topic: e.target.value })}
            />
            <p className={s.note}>
              These labels describe your course. The sample content stays
              focused on returns.
            </p>
            <fieldset className={s.goalOptions}>
              <legend>After the training, the employee can…</legend>
              {Object.entries(available).map(([id, lesson]) => (
                <label key={id} className={s.goalOption}>
                  <input
                    type="checkbox"
                    checked={state.goals.includes(id as GoalId)}
                    onChange={(e) =>
                      update({
                        ...state,
                        goals: e.target.checked
                          ? [...state.goals, id as GoalId]
                          : state.goals.filter((key) => key !== id),
                      })
                    }
                  />
                  <span>
                    <strong>{lesson.goal}</strong>
                    <small>Sources · {lesson.refs.join(" · ")}</small>
                  </span>
                </label>
              ))}
            </fieldset>
            {!valid && (
              <p className={s.note}>
                Add learners, a task, and goals to describe your own course. You
                can explore the other steps at any time.
              </p>
            )}
          </div>
          <aside className={s.selectionSummary}>
            <span className={s.eyebrow}>Your brief</span>
            <h3>{state.topic || "Task to be added"}</h3>
            <p>{state.audience || "Learners to be added"}</p>
            <hr />
            <strong>{state.goals.length} learning goals</strong>
            <ul>
              {state.goals.map((id) => (
                <li key={id}>{available[id]!.goal}</li>
              ))}
            </ul>
            <span className={s.eyebrow}>Source material</span>
            <p>{state.sources.map((id) => documents[id].name).join(" · ")}</p>
          </aside>
          {!state.sources.length && emptyLessons}
        </div>
      )}
      {state.step === 2 && (
        <div className={s.outlineList}>
          <div className={s.outlineBrief}>
            <span className={s.eyebrow}>Your training brief</span>
            <p>
              <strong>{state.topic}</strong> · {state.audience}
            </p>
            <span>
              {state.goals.length} goals ·{" "}
              {state.sources.map((id) => documents[id].name).join(" · ")}
            </span>
          </div>
          {!state.order.length && emptyLessons}
          {state.order.map((id, i) => {
            const lesson = lessonFor(state, id)!;
            return (
              <article className={s.outlineCard} key={id}>
                <div className={s.outlineNumber}>0{i + 1}</div>
                <div className={s.outlineContent}>
                  {rename === id ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (title.trim()) {
                          update({
                            ...state,
                            titles: { ...state.titles, [id]: title.trim() },
                          });
                          setRename(null);
                        }
                      }}
                    >
                      <label htmlFor="lesson-title">Lesson title</label>
                      <input
                        id="lesson-title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                        maxLength={80}
                      />
                      <div className={s.actions}>
                        <button className={s.primary}>Save title</button>
                        <button
                          className={s.secondary}
                          type="button"
                          onClick={() => setRename(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <h3>{lesson.title}</h3>
                  )}
                  <p className={s.muted}>{lesson.goal}</p>
                  <ul className={s.topics}>
                    {lesson.topics.map((topic) => (
                      <li key={topic}>{topic}</li>
                    ))}
                  </ul>
                  <div className={s.outlineQuestion}>
                    <span className={s.eyebrow}>Scenario question</span>
                    <p>{lesson.quiz.question}</p>
                  </div>
                  <p className={s.note}>
                    1 scenario question · Sources {lesson.refs.join(" · ")}
                  </p>
                  <details>
                    <summary>Read source references</summary>
                    {lesson.refs.map((ref) => {
                      const doc = documents[ref[0] as SourceId];
                      return (
                        <p key={ref}>
                          <strong>{ref}</strong>{" "}
                          {doc.sections.find((x) => x.id === ref)!.text}
                        </p>
                      );
                    })}
                  </details>
                </div>
                <div className={s.outlineActions}>
                  <button
                    className={s.textButton}
                    disabled={!!rename}
                    onClick={() => {
                      setRename(id);
                      setTitle(lesson.title);
                    }}
                  >
                    Edit title
                  </button>
                  <button
                    className={s.secondary}
                    aria-label={`Move ${lesson.title} up`}
                    disabled={i === 0 || !!rename}
                    onClick={() => move(id, -1)}
                  >
                    ↑
                  </button>
                  <button
                    className={s.secondary}
                    aria-label={`Move ${lesson.title} down`}
                    disabled={i === state.order.length - 1 || !!rename}
                    onClick={() => move(id, 1)}
                  >
                    ↓
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
      {state.step === 3 &&
        (state.order.length ? (
          <LessonReview
            state={state}
            update={update}
            onEditingChange={setReviewEditing}
          />
        ) : (
          emptyLessons
        ))}
      <div className={s.stepFooter}>
        <p className={s.note}>
          Prepared sample · no live AI generation
          <br />
          {storageWarning
            ? "Changes stay in this open page. Browser storage is unavailable."
            : "Sample edits are saved in this browser tab for this session."}
        </p>
        <div className={s.actions}>
          {state.step > 0 && (
            <button
              className={s.secondary}
              disabled={reviewEditing || !!rename}
              onClick={() => go(state.step - 1)}
            >
              ← Back
            </button>
          )}
          {state.step === 3 && (
            <button
              className={s.primary}
              disabled={
                !state.order.length || reviewEditing || !!rename || resetConfirm
              }
              onClick={onSave}
            >
              Save as new course →
            </button>
          )}
          {state.step < 3 && (
            <button
              className={s.primary}
              disabled={!!rename}
              onClick={() => go(state.step + 1)}
            >
              {
                ["Set learning goals →", "Build outline →", "Review draft →"][
                  state.step
                ]
              }
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
