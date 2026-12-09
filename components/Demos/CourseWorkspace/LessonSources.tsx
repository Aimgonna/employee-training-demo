import type { Lesson } from "@/lib/onboarding/workspace/types";
export function LessonSources({ lesson }: { lesson: Lesson }) {
  return lesson.sources?.length ? (
    <details className="source-review">
      <summary>
        Original sources · {lesson.sources.map((s) => s.id).join(", ")}
      </summary>
      {lesson.sources.map((source) => (
        <section key={source.id}>
          <h4>
            {source.id} · {source.title}
          </h4>
          <p>{source.text}</p>
        </section>
      ))}
    </details>
  ) : null;
}
