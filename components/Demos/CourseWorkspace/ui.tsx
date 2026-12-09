"use client";

import Link from "./Navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  READINESS_LABEL,
  type Readiness,
} from "@/lib/onboarding/workspace/readiness";
import { L } from "@/lib/onboarding/workspace/locale";
import { initials } from "@/lib/onboarding/workspace/team";

/** Logo placeholder: the client's own logo replaces it in the real build, so the demo shows no brand of its own. */
export function Logo({ href = "/home" }: { href?: string }) {
  return (
    <Link
      href={href}
      className="logo"
      aria-label={L("Home (your logo goes here)", "홈 (고객 로고 자리)")}
    >
      <span className="logo-box">
        <span className="logo-full">{L("Your logo", "고객 로고")}</span>
        <span className="logo-short">{L("Logo", "로고")}</span>
      </span>
    </Link>
  );
}

export function Avatar({
  name,
  hue,
  size = 34,
}: {
  name: string;
  hue: number;
  size?: number;
}) {
  return (
    <span
      className="avatar"
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.38,
        background: `oklch(0.9 0.05 ${hue})`,
        color: `oklch(0.35 0.08 ${hue})`,
      }}
    >
      {initials(name)}
    </span>
  );
}

export function ReadinessChip({ status }: { status: Readiness }) {
  return (
    <span className={`chip chip-${status}`}>
      <span className="chip-dot" aria-hidden="true" />
      {READINESS_LABEL[status]}
    </span>
  );
}

export function Bar({
  value,
  label,
  tone = "ink",
}: {
  value: number;
  label?: string;
  tone?: "ink" | "accent" | "go";
}) {
  const v = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <span
      className={`bar bar-${tone}`}
      role="progressbar"
      aria-valuenow={v}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label ?? L("Progress", "진행률")}
    >
      <span style={{ width: `${v}%` }} />
    </span>
  );
}

type IconName =
  | "home"
  | "book"
  | "spark"
  | "learn"
  | "team"
  | "plus"
  | "arrow"
  | "check"
  | "x"
  | "clock"
  | "eye"
  | "reset"
  | "trash"
  | "quiz"
  | "doc"
  | "search"
  | "send";

const PATHS: Record<IconName, ReactNode> = {
  home: (
    <path d="M3 10.5 12 4l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
  ),
  book: (
    <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5" />
  ),
  spark: (
    <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" />
  ),
  learn: (
    <path d="M2 9l10-5 10 5-10 5zM6 11v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5M22 9v6" />
  ),
  team: (
    <path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21v-1a6 6 0 0 1 12 0v1M16 3.5a4 4 0 0 1 0 7.5M22 21v-1a6 6 0 0 0-4-5.6" />
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  clock: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2" />,
  eye: (
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
  ),
  reset: <path d="M4 4v6h6M4.5 15a8 8 0 1 0 1.9-8.3L4 10" />,
  trash: <path d="M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3" />,
  quiz: (
    <path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.5M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z" />
  ),
  doc: <path d="M6 2h9l5 5v15H6zM14 2v6h6M9 13h8M9 17h6" />,
  search: <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5" />,
  send: <path d="M22 2 11 13M22 2l-7 20-4-9-9-4z" />,
};

export function Icon({
  name,
  size = 18,
  className,
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={`icon ${className ?? ""}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[name]}
    </svg>
  );
}

/* Toasts */

type Toast = { id: number; text: string };
const ToastCtx = createContext<(text: string) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const n = useRef(0);
  const push = useCallback((text: string) => {
    n.current += 1;
    const id = n.current;
    setToasts((t) => [...t, { id, text }]);
    window.setTimeout(
      () => setToasts((t) => t.filter((x) => x.id !== id)),
      3200,
    );
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="toast">
            <Icon name="check" size={16} />
            {t.text}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export const useToast = () => useContext(ToastCtx);

/** Counts up to a number once it scrolls into view. */
export function CountUp({ to, suffix = "" }: { to: number; suffix?: string }) {
  const [v, setV] = useState(to);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setV(to);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / 700);
      setV(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    setV(0);
    raf = requestAnimationFrame(tick);
    // If animation frames are paused (background tab), still land on the real number.
    const done = window.setTimeout(() => setV(to), 900);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(done);
    };
  }, [to]);
  return (
    <span ref={ref}>
      {v}
      {suffix}
    </span>
  );
}
