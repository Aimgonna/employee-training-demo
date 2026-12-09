"use client";
import { useState } from "react";
import {
  cleanQuiz,
  draftKey,
  lessonFor,
  references,
  saveDraft,
  type DemoState,
  type GoalId,
  type Quiz,
} from "@/lib/onboarding/model";
import s from "./TrainingStudio.module.scss";
type Props = {
  state: DemoState;
  update: (next: DemoState) => void;
  onEditingChange: (editing: boolean) => void;
};
export function LessonReview({ state, update, onEditingChange }: Props) {
  const [active, setActive] = useState<GoalId>(state.order[0]);
  const id = state.order.includes(active) ? active : state.order[0];
  const lesson = lessonFor(state, id)!;
  const [preview, setPreview] = useState(false),
    [panel, setPanel] = useState<"sources" | "issues">("sources");
  const [source, setSource] = useState(lesson.refs[0]);
  const selectedRef = lesson.refs.includes(source) ? source : lesson.refs[0];
  const [editing, setEditingState] = useState<"body" | "quiz" | null>(null);
  function setEditing(value: "body" | "quiz" | null) {
    setEditingState(value);
    onEditingChange(!!value);
  }
  const [body, setBody] = useState(""),
    [quiz, setQuiz] = useState<Quiz>(lesson.quiz);
  const [error, setError] = useState(""),
    [answer, setAnswer] = useState<number | null>(null),
    [checked, setChecked] = useState(false);
  const [policy, setPolicy] = useState(state.supplement?.text ?? ""),
    [policySource, setPolicySource] = useState(state.supplement?.source ?? "");
  const [noteStatus, setNoteStatus] = useState("");
  function select(next: GoalId) {
    setActive(next);
    setAnswer(null);
    setChecked(false);
    setSource(lessonFor(state, next)!.refs[0]);
  }
  function changeView(value: boolean) {
    setPreview(value);
    setAnswer(null);
    setChecked(false);
  }
  return (
    <>
      <div className={s.reviewTop}>
        <div>
          <span className={s.eyebrow}>Review before sharing</span>
          <h3>Your training draft</h3>
        </div>
        <div className={s.actions} role="group" aria-label="Draft view">
          <button
            className={s.tab}
            aria-pressed={!preview}
            disabled={!!editing}
            onClick={() => changeView(false)}
          >
            Editor
          </button>
          <button
            className={s.tab}
            aria-pressed={preview}
            disabled={!!editing}
            onClick={() => changeView(true)}
          >
            Employee preview
          </button>
        </div>
      </div>
      <div className={s.reviewGrid} data-preview={preview}>
        <aside className={s.outlineNav} aria-label="Lessons">
          <span className={s.eyebrow}>{state.order.length} lessons</span>
          {state.order.map((key, i) => (
            <button
              key={key}
              className={s.lessonNav}
              aria-pressed={key === id}
              disabled={!!editing}
              onClick={() => select(key)}
            >
              <span>0{i + 1}</span>
              {lessonFor(state, key)!.title}
            </button>
          ))}
          <p className={s.note}>
            {state.audience}
            <br />
            {state.topic}
          </p>
        </aside>
        <article className={s.lesson}>
          <span className={s.eyebrow}>
            Lesson 0{state.order.indexOf(id) + 1}
          </span>
          <h3>{lesson.title}</h3>
          <p className={s.muted}>{lesson.goal}</p>
          {editing === "body" ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!body.trim()) {
                  setError("Enter the lesson text.");
                  return;
                }
                update(saveDraft(state, id, { body: body.trim() }));
                setEditing(null);
                setError("");
              }}
            >
              <label htmlFor="lesson-body">Lesson text</label>
              <textarea
                id="lesson-body"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                maxLength={2400}
                rows={9}
                required
              />
              <div className={s.actions}>
                <button className={s.primary}>Save text</button>
                <button
                  className={s.secondary}
                  type="button"
                  onClick={() => setEditing(null)}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <>
              <p className={s.lessonBody}>{lesson.body}</p>
              {!preview && (
                <button
                  className={s.textButton}
                  disabled={!!editing}
                  onClick={() => {
                    setBody(lesson.body);
                    setEditing("body");
                    setError("");
                  }}
                >
                  Edit lesson text ↗
                </button>
              )}
            </>
          )}
          {!preview && (
            <>
              <div className={s.citations}>
                <span>Sources</span>
                {lesson.refs.map((ref) => (
                  <button
                    key={ref}
                    onClick={() => {
                      setSource(ref);
                      setPanel("sources");
                    }}
                  >
                    {ref} ↗
                  </button>
                ))}
              </div>
              {state.drafts[draftKey(id, lesson)] && (
                <p className={s.note}>
                  Edited draft. Check the changes against the source material.
                </p>
              )}
            </>
          )}
          <section className={s.quiz} aria-label="Scenario question">
            <div className={s.reviewTop}>
              <span className={s.eyebrow}>Put it into practice</span>
              {!preview && editing !== "quiz" && (
                <button
                  className={s.textButton}
                  disabled={!!editing}
                  onClick={() => {
                    setQuiz({
                      ...lesson.quiz,
                      answers: [...lesson.quiz.answers],
                    });
                    setEditing("quiz");
                    setError("");
                  }}
                >
                  Edit question ↗
                </button>
              )}
            </div>
            {editing === "quiz" ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const result = cleanQuiz(quiz);
                  if (!result) {
                    setError(
                      "Complete the question, three answers, and explanation.",
                    );
                    return;
                  }
                  update(saveDraft(state, id, { quiz: result }));
                  setEditing(null);
                  setAnswer(null);
                  setChecked(false);
                  setError("");
                }}
              >
                <label htmlFor="quiz-question">Question</label>
                <textarea
                  id="quiz-question"
                  value={quiz.question}
                  onChange={(e) =>
                    setQuiz({ ...quiz, question: e.target.value })
                  }
                  maxLength={600}
                  required
                  rows={3}
                />
                {quiz.answers.map((a, i) => (
                  <div key={i}>
                    <label htmlFor={`quiz-option-${i}`}>
                      Answer {String.fromCharCode(65 + i)}
                    </label>
                    <input
                      id={`quiz-option-${i}`}
                      value={a}
                      maxLength={300}
                      required
                      onChange={(e) =>
                        setQuiz({
                          ...quiz,
                          answers: quiz.answers.map((v, n) =>
                            n === i ? e.target.value : v,
                          ),
                        })
                      }
                    />
                  </div>
                ))}
                <label htmlFor="quiz-correct">Correct answer</label>
                <select
                  id="quiz-correct"
                  value={quiz.correct}
                  onChange={(e) =>
                    setQuiz({ ...quiz, correct: Number(e.target.value) })
                  }
                >
                  {quiz.answers.map((_, i) => (
                    <option key={i} value={i}>
                      {String.fromCharCode(65 + i)}
                    </option>
                  ))}
                </select>
                <label htmlFor="quiz-rationale">Answer explanation</label>
                <textarea
                  id="quiz-rationale"
                  value={quiz.rationale}
                  onChange={(e) =>
                    setQuiz({ ...quiz, rationale: e.target.value })
                  }
                  maxLength={900}
                  required
                  rows={4}
                />
                <div className={s.actions}>
                  <button className={s.primary}>Save question</button>
                  <button
                    className={s.secondary}
                    type="button"
                    onClick={() => setEditing(null)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <>
                <h4>{lesson.quiz.question}</h4>
                <fieldset className={s.answers}>
                  <legend className={s.srOnly}>Choose an answer</legend>
                  {lesson.quiz.answers.map((a, i) =>
                    preview ? (
                      <label key={i} className={s.answer}>
                        <input
                          type="radio"
                          name="demo-answer"
                          checked={answer === i}
                          onChange={() => {
                            setAnswer(i);
                            setChecked(false);
                          }}
                        />
                        <span>{a}</span>
                      </label>
                    ) : (
                      <div
                        key={i}
                        className={s.answer}
                        data-correct={i === lesson.quiz.correct}
                      >
                        <span className={s.mono}>
                          {String.fromCharCode(65 + i)}
                        </span>
                        <span>{a}</span>
                        {i === lesson.quiz.correct && <small>Correct</small>}
                      </div>
                    ),
                  )}
                </fieldset>
                {preview ? (
                  <>
                    <button
                      className={s.primary}
                      disabled={answer === null}
                      onClick={() => setChecked(true)}
                    >
                      Check answer
                    </button>
                    {checked && (
                      <p className={s.feedback} role="status">
                        <strong>
                          {answer === lesson.quiz.correct
                            ? "Correct."
                            : "Take another look."}
                        </strong>{" "}
                        {lesson.quiz.rationale}
                      </p>
                    )}
                  </>
                ) : (
                  <p className={s.rationale}>{lesson.quiz.rationale}</p>
                )}
              </>
            )}
          </section>
          {state.supplement && (
            <section className={s.supplement}>
              <span className={s.eyebrow}>
                {preview
                  ? "Additional guidance"
                  : "Owner-supplied guidance · needs review"}
              </span>
              <p>{state.supplement.text}</p>
              {!preview && (
                <p className={s.note}>
                  Confirmation source: {state.supplement.source}
                </p>
              )}
            </section>
          )}
          {!preview && (
            <button className={s.warning} onClick={() => setPanel("issues")}>
              {state.supplement
                ? "Review added guidance"
                : "Needs confirmation"}{" "}
              · Return shipping →
            </button>
          )}
          {error && (
            <p className={s.error} role="alert">
              {error}
            </p>
          )}
        </article>
        {!preview && (
          <aside className={s.inspector} aria-label="Source and review panel">
            <div className={s.actions} role="group" aria-label="Review panel">
              <button
                className={s.tab}
                aria-pressed={panel === "sources"}
                onClick={() => setPanel("sources")}
              >
                Sources
              </button>
              <button
                className={s.tab}
                aria-pressed={panel === "issues"}
                onClick={() => setPanel("issues")}
              >
                Needs review · 1
              </button>
            </div>
            {panel === "sources" ? (
              <>
                <div className={s.citations}>
                  {lesson.refs.map((ref) => (
                    <button
                      key={ref}
                      aria-pressed={selectedRef === ref}
                      onClick={() => setSource(ref)}
                    >
                      {ref}
                    </button>
                  ))}
                </div>
                <span className={s.eyebrow}>
                  {references[selectedRef].document}
                </span>
                <h4>{references[selectedRef].title}</h4>
                <blockquote>{references[selectedRef].text}</blockquote>
              </>
            ) : (
              <>
                <h4>Who pays return shipping?</h4>
                <p className={s.muted}>
                  The selected sources do not say. The draft leaves this rule
                  open for the policy owner to confirm.
                </p>
                <label htmlFor="review-note">Reviewer note</label>
                <textarea
                  id="review-note"
                  value={state.note}
                  onChange={(e) => {
                    update({ ...state, note: e.target.value });
                    setNoteStatus("");
                  }}
                  maxLength={800}
                  rows={4}
                />
                <button
                  className={s.secondary}
                  onClick={() =>
                    setNoteStatus(
                      "Note saved. This does not confirm the policy.",
                    )
                  }
                >
                  Save note
                </button>
                <p className={s.note} role="status">
                  {noteStatus}
                </p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!policy.trim() || !policySource.trim()) return;
                    update({
                      ...state,
                      supplement: {
                        text: policy.trim(),
                        source: policySource.trim(),
                      },
                    });
                  }}
                >
                  <label htmlFor="confirmed-policy">Confirmed policy</label>
                  <textarea
                    id="confirmed-policy"
                    value={policy}
                    onChange={(e) => setPolicy(e.target.value)}
                    maxLength={800}
                    required
                    rows={4}
                  />
                  <label htmlFor="policy-source">How was it confirmed?</label>
                  <input
                    id="policy-source"
                    value={policySource}
                    onChange={(e) => setPolicySource(e.target.value)}
                    maxLength={200}
                    required
                    placeholder="Policy owner / document section"
                  />
                  <button className={s.primary}>Add guidance</button>
                </form>
                <p className={s.note}>
                  Added to every lesson for review. This does not automatically
                  approve the policy.
                </p>
                {state.supplement && (
                  <button
                    className={s.textButton}
                    onClick={() => {
                      update({ ...state, supplement: null });
                      setPolicy("");
                      setPolicySource("");
                    }}
                  >
                    Remove added guidance
                  </button>
                )}
              </>
            )}
          </aside>
        )}
      </div>
      {editing && (
        <p className={s.note}>
          Save or cancel your edit before changing lessons or view.
        </p>
      )}
    </>
  );
}
