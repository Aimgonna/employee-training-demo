import { L } from "@/lib/onboarding/workspace/locale";
import type { Block } from "@/lib/onboarding/workspace/types";

export function LessonBody({ blocks }: { blocks: Block[] }) {
  return (
    <div className="lesson-body">
      {blocks.map((b, i) => {
        switch (b.kind) {
          case "h":
            return b.text.trim() ? <h4 key={i}>{b.text}</h4> : null;
          case "p":
            return b.text.trim() ? <p key={i}>{b.text}</p> : null;
          case "tip":
            return b.text.trim() ? (
              <aside key={i} className="tip">
                <span className="tip-label">{L("Tip", "팁")}</span>
                <p>{b.text}</p>
              </aside>
            ) : null;
          case "points": {
            const items = b.items.map((x) => x.trim()).filter(Boolean);
            return items.length ? (
              <div key={i} className="points">
                {b.title && <p className="points-title">{b.title}</p>}
                <ul>
                  {items.map((it, k) => (
                    <li key={k}>{it}</li>
                  ))}
                </ul>
              </div>
            ) : null;
          }
          case "steps": {
            const items = b.items.map((x) => x.trim()).filter(Boolean);
            return items.length ? (
              <div key={i} className="steps-list">
                {b.title && <p className="points-title">{b.title}</p>}
                <ol>
                  {items.map((it, k) => (
                    <li key={k}>
                      <span className="step-dot">{k + 1}</span>
                      {it}
                    </li>
                  ))}
                </ol>
              </div>
            ) : null;
          }
        }
      })}
    </div>
  );
}
