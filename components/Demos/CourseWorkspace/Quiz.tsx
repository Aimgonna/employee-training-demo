"use client";

import { useState } from "react";
import { L } from "@/lib/onboarding/workspace/locale";
import type { QuizResult } from "@/lib/onboarding/workspace/types";
import { Icon } from "./ui";

type Q = {
  id?: string;
  prompt: string;
  options: string[];
  answer: number;
  explain: string;
};

/**
 * One question at a time: pick, check, see why, move on. Calls onDone with the score.
 */
export function Quiz({
  questions,
  title,
  onDone,
  doneLabel = L("Finish quiz", "퀴즈 마치기"),
}: {
  questions: Q[];
  title?: string;
  onDone: (r: QuizResult) => void;
  doneLabel?: string;
}) {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [correct, setCorrect] = useState(0);
  const q = questions[i];
  if (!q) return null;
  const last = i === questions.length - 1;
  const right = pick === q.answer;

  return (
    <div className="quiz">
      <div className="quiz-top">
        <span className="eyebrow">{title ?? L("Quiz", "퀴즈")}</span>
        <span className="quiz-count">
          {L(
            `Question ${i + 1} of ${questions.length}`,
            `${questions.length}문항 중 ${i + 1}번`,
          )}
        </span>
      </div>
      <div className="quiz-pips" aria-hidden="true">
        {questions.map((_, k) => (
          <span
            key={k}
            className={k < i ? "pip-done" : k === i ? "pip-now" : ""}
          />
        ))}
      </div>
      <fieldset className="quiz-q" disabled={checked}>
        <legend>{q.prompt}</legend>
        {q.options.map((o, k) => {
          const state = checked
            ? k === q.answer
              ? "is-right"
              : k === pick
                ? "is-wrong"
                : "is-dim"
            : pick === k
              ? "is-picked"
              : "";
          return (
            <label key={k} className={`opt ${state}`}>
              <input
                type="radio"
                name={`q-${q.id ?? i}`}
                checked={pick === k}
                onChange={() => setPick(k)}
              />
              <span className="opt-key">{String.fromCharCode(65 + k)}</span>
              <span className="opt-text">{o}</span>
              {checked && k === q.answer && (
                <Icon name="check" size={18} className="opt-icon" />
              )}
              {checked && k === pick && k !== q.answer && (
                <Icon name="x" size={18} className="opt-icon" />
              )}
            </label>
          );
        })}
      </fieldset>

      {checked && (
        <div
          className={`feedback ${right ? "feedback-right" : "feedback-wrong"}`}
          role="status"
        >
          <b>
            {right
              ? L("Correct.", "정답이에요.")
              : L("Not quite.", "아쉬워요.")}
          </b>{" "}
          {q.explain}
        </div>
      )}

      <div className="quiz-actions">
        {!checked ? (
          <button
            type="button"
            className="btn btn-ink"
            disabled={pick === null}
            onClick={() => {
              setChecked(true);
              if (pick === q.answer) setCorrect((c) => c + 1);
            }}
          >
            {L("Check answer", "정답 확인")}
          </button>
        ) : last ? (
          <button
            type="button"
            className="btn btn-accent"
            onClick={() => onDone({ correct, total: questions.length })}
          >
            {doneLabel} <Icon name="arrow" size={16} />
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-ink"
            onClick={() => {
              setI(i + 1);
              setPick(null);
              setChecked(false);
            }}
          >
            {L("Next question", "다음 문항")} <Icon name="arrow" size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
