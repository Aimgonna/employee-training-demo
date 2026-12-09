"use client";

import { useEffect, useMemo, useState } from "react";
import { PageHead } from "./AppShell";
import { courseProgress, useStore } from "./Store";
import { Avatar, Bar, CountUp, Icon, ReadinessChip } from "./ui";
import { WorkspaceSelect } from "./WorkspaceSelect";
import { TeamMobileFilters, type TeamFilters } from "./TeamMobileFilters";
import { L } from "@/lib/onboarding/workspace/locale";
import {
  PASS_MARK,
  READINESS_LABEL,
  readiness,
  type Readiness,
  type ReadinessResult,
} from "@/lib/onboarding/workspace/readiness";
import { completionReadiness } from "@/lib/onboarding/workspace/state";
import {
  daysLabel,
  LOCATIONS,
  TEAM,
  type Member,
} from "@/lib/onboarding/workspace/team";

type Row = Member & { you?: boolean; r: ReadinessResult };

const COL = {
  person: L("Person", "이름"),
  course: L("Course", "과정"),
  progress: L("Progress", "진행률"),
  quiz: L("Quiz avg", "퀴즈 평균"),
  active: L("Last active", "최근 활동"),
  readiness: L("Readiness", "준비도"),
};

const SEP = L(" · ", ", ");

const ORDER: Readiness[] = [
  "needs-support",
  "not-started",
  "on-track",
  "ready",
];
const FILTERS: (Readiness | "all")[] = [
  "all",
  "needs-support",
  "on-track",
  "ready",
  "not-started",
];

export default function TeamPage() {
  const { courses, progress } = useStore();
  const [courseFilter, setCourseFilter] = useState(() => {
    try {
      const last = sessionStorage.getItem("aimgonna.training.last-course");
      if (courses.some((c) => c.id === last && c.status === "published"))
        return last!;
    } catch {}
    return "all";
  });
  const [q, setQ] = useState("");
  const [loc, setLoc] = useState("all");
  const [status, setStatus] = useState<Readiness | "all">("all");
  const [sort, setSort] = useState<"attention" | "name" | "progress">(
    "attention",
  );
  const [openId, setOpenId] = useState<string | null>(null);

  const courseName = (id: string) =>
    courses.find((c) => c.id === id)?.title ??
    L("Removed course", "삭제된 과정");

  const rows: Row[] = useMemo(() => {
    // The visitor's own row, from what they did in the employee view.
    const mine = courses
      .filter(
        (c) =>
          c.status === "published" &&
          (courseFilter === "all" || c.id === courseFilter),
      )
      .map((c) => ({ c, p: courseProgress(c, progress[c.id]) }))
      .sort((a, b) => b.p.steps - a.p.steps)[0];
    const started = mine && mine.p.steps > 0;
    const you: Member = {
      id: "you",
      name: L("Alex (you)", "Alex (나)"),
      role:
        mine?.c.origin === "materials"
          ? "Team member"
          : L("Barista", "바리스타"),
      location: "Ferry Dock",
      courseId: mine?.c.id ?? "welcome",
      startedDaysAgo: 2,
      lastActiveDaysAgo: started ? 0 : 2,
      completion: mine?.p.completion ?? 0,
      scores: mine?.p.scores ?? [],
      hue: 24,
    };
    const sampleRows = TEAM.filter(
      (m) => courseFilter === "all" || m.courseId === courseFilter,
    ).map((m) => ({ ...m, r: readiness(m) }));
    return mine
      ? [
          {
            ...you,
            you: true,
            r: completionReadiness(mine.c, progress[mine.c.id]),
          },
          ...sampleRows,
        ]
      : sampleRows;
  }, [courses, progress, courseFilter]);

  const matchingSearch = rows.filter(
    (m) =>
      !q.trim() ||
      `${m.name} ${m.role} ${courseName(m.courseId)}`
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  const filterRows = (filters: TeamFilters) => matchingSearch.filter((m) =>
    (filters.location === "all" || m.location === filters.location) &&
    (filters.status === "all" || m.r.status === filters.status),
  );
  const activeFilters: TeamFilters = { status, location: loc, sort };
  const shown = filterRows(activeFilters).sort((a, b) =>
    sort === "name"
      ? a.name.localeCompare(b.name)
      : sort === "progress"
        ? b.completion - a.completion
        : ORDER.indexOf(a.r.status) - ORDER.indexOf(b.r.status) ||
          a.r.score - b.r.score,
  );

  const counts = Object.fromEntries(
    ORDER.map((s) => [s, rows.filter((m) => m.r.status === s).length]),
  ) as Record<Readiness, number>;
  const avgCompletion = Math.round(
    (rows.reduce((n, m) => n + m.completion, 0) / (rows.length || 1)) * 100,
  );
  const scored = rows.filter((m) => m.r.average !== null);
  const avgScore = scored.length
    ? Math.round(
        scored.reduce((n, m) => n + (m.r.average ?? 0), 0) / scored.length,
      )
    : 0;
  const open = rows.find((m) => m.id === openId);
  const statusOptions = FILTERS.map((value) => ({
    value,
    label: value === "all" ? L("Everyone", "전체") : READINESS_LABEL[value],
    count: value === "all" ? rows.length : counts[value],
  }));
  const locationOptions = [
    { value: "all", label: L("All locations", "모든 매장") },
    ...LOCATIONS.map((location) => ({ value: location, label: location })),
  ];
  const sortOptions: { value: TeamFilters["sort"]; label: string }[] = [
    { value: "attention", label: L("Needs attention first", "도움 필요한 순") },
    { value: "progress", label: L("Most progress", "진행률 높은 순") },
    { value: "name", label: L("Name", "이름순") },
  ];

  useEffect(() => {
    if (!openId) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenId(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openId]);

  return (
    <div className="page page-wide">
      <PageHead
        eyebrow={L("Manager view", "매니저 화면")}
        title={L("Team readiness", "팀 준비도")}
        lede={L(
          "Choose a course to see learning progress and quiz results. Alex (you) reflects your activity; other people are fictional examples.",
          "매장 세 곳의 신입 직원이에요. 준비도는 진행률, 퀴즈 점수, 진도 속도, 최근 활동을 합쳐서 정해요. 사람을 누르면 이유가 보여요.",
        )}
      />

      <WorkspaceSelect
        label="Course"
        showLabel
        value={courseFilter}
        options={[
          { value: "all", label: "All published courses" },
          ...courses.filter((c) => c.status === "published").map((c) => ({ value: c.id, label: c.title })),
        ]}
        onChange={(value) => {
          setCourseFilter(value);
          setOpenId(null);
        }}
      />
      <div className="kpis">
        <div className="kpi">
          <span className="kpi-label">
            {L("People in training", "교육 중인 인원")}
          </span>
          <span className="kpi-num">
            <CountUp to={rows.length} />
          </span>
        </div>
        <div className="kpi">
          <span className="kpi-label">
            {L("Average completion", "평균 진행률")}
          </span>
          <span className="kpi-num">
            <CountUp to={avgCompletion} suffix="%" />
          </span>
        </div>
        <div className="kpi">
          <span className="kpi-label">
            {L("Average quiz score", "평균 퀴즈 점수")}
          </span>
          <span className="kpi-num">
            <CountUp to={avgScore} suffix="%" />
          </span>
          <span className="kpi-sub">
            {L(`Pass mark ${PASS_MARK}%`, `합격선 ${PASS_MARK}%`)}
          </span>
        </div>
        <div className="kpi kpi-accent">
          <span className="kpi-label">
            {L("Ready to apply the training", "단독 근무 가능")}
          </span>
          <span className="kpi-num">
            <CountUp to={counts.ready} />{" "}
            <small>{L(`of ${rows.length}`, `/ ${rows.length}명`)}</small>
          </span>
        </div>
      </div>

      <div
        className="dist"
        aria-label={L("Readiness breakdown", "준비도 분포")}
      >
        <div className="dist-bar">
          {(
            ["ready", "on-track", "needs-support", "not-started"] as Readiness[]
          ).map((s) =>
            counts[s] ? (
              <span
                key={s}
                className={`seg-${s}`}
                style={{ flexGrow: counts[s] }}
                title={`${READINESS_LABEL[s]}: ${counts[s]}`}
              />
            ) : null,
          )}
        </div>
        <div className="dist-legend">
          {(
            ["ready", "on-track", "needs-support", "not-started"] as Readiness[]
          ).map((s) => (
            <span key={s}>
              <i className={`seg-${s}`} /> {READINESS_LABEL[s]}{" "}
              <b>{counts[s]}</b>
            </span>
          ))}
        </div>
      </div>

      <TeamMobileFilters
        query={q}
        onQueryChange={setQ}
        value={activeFilters}
        onApply={(filters) => {
          setStatus(filters.status);
          setLoc(filters.location);
          setSort(filters.sort);
        }}
        statuses={statusOptions}
        locations={locationOptions}
        sorts={sortOptions}
        resultCount={shown.length}
        totalCount={rows.length}
        countResults={(filters) => filterRows(filters).length}
      />
      <div className="filters team-desktop-filters">
        <label className="search">
          <Icon name="search" size={16} />
          <span className="sr-only">{L("Search people", "사람 검색")}</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={L("Search people or courses", "이름이나 과정 검색")}
          />
        </label>
        <div
          className="chips"
          role="radiogroup"
          aria-label={L("Filter by readiness", "준비도로 거르기")}
        >
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              role="radio"
              aria-checked={status === f}
              className={`fchip ${status === f ? "is-on" : ""}`}
              onClick={() => setStatus(f)}
            >
              {f === "all" ? L("Everyone", "전체") : READINESS_LABEL[f]}
              <span>{f === "all" ? rows.length : counts[f]}</span>
            </button>
          ))}
        </div>
        <WorkspaceSelect
          label={L("Location", "매장")}
          value={loc}
          options={locationOptions}
          onChange={setLoc}
        />
        <WorkspaceSelect<typeof sort>
          label={L("Sort", "정렬")}
          value={sort}
          options={sortOptions}
          onChange={setSort}
        />
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th scope="col">{COL.person}</th>
              <th scope="col">{COL.course}</th>
              <th scope="col">{COL.progress}</th>
              <th scope="col">{COL.quiz}</th>
              <th scope="col">{COL.active}</th>
              <th scope="col">{COL.readiness}</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((m) => (
              <tr key={m.id} className={m.you ? "is-you" : ""}>
                <td data-label={COL.person}>
                  <button
                    type="button"
                    className="person"
                    onClick={() => setOpenId(m.id)}
                    aria-haspopup="dialog"
                  >
                    <Avatar name={m.name} hue={m.hue} />
                    <span>
                      <b>{m.name}</b>
                      <span className="muted small">
                        {m.role}
                        {SEP}
                        {m.location}
                      </span>
                    </span>
                  </button>
                </td>
                <td data-label={COL.course} className="td-course">
                  {courseName(m.courseId)}
                </td>
                <td data-label={COL.progress}>
                  <span className="td-prog">
                    <Bar
                      value={m.completion}
                      tone={m.completion >= 1 ? "go" : "ink"}
                      label={L(`${m.name} progress`, `${m.name} 진행률`)}
                    />
                    <span className="num">
                      {Math.round(m.completion * 100)}%
                    </span>
                  </span>
                </td>
                <td
                  data-label={COL.quiz}
                  className={`num ${m.r.average !== null && m.r.average < 70 ? "warn" : ""}`}
                >
                  {m.r.average === null ? "–" : `${m.r.average}%`}
                </td>
                <td
                  data-label={COL.active}
                  className={m.lastActiveDaysAgo > 5 ? "warn" : ""}
                >
                  {daysLabel(m.lastActiveDaysAgo)}
                </td>
                <td data-label={COL.readiness}>
                  <ReadinessChip status={m.r.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && (
          <p className="empty">
            {L("Nobody matches these filters.", "조건에 맞는 사람이 없어요.")}
          </p>
        )}
      </div>

      {open && (
        <div className="drawer-scrim" onClick={() => setOpenId(null)}>
          <aside
            className="drawer"
            role="dialog"
            aria-modal="true"
            aria-label={L(`${open.name} details`, `${open.name} 상세`)}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="icon-btn drawer-x"
              aria-label={L("Close", "닫기")}
              onClick={() => setOpenId(null)}
              autoFocus
            >
              <Icon name="x" />
            </button>
            <div className="drawer-head">
              <Avatar name={open.name} hue={open.hue} size={52} />
              <div>
                <h2>{open.name}</h2>
                <p className="muted">
                  {L(
                    `${open.role} · ${open.location} · started ${daysLabel(open.startedDaysAgo).toLowerCase()}`,
                    `${open.role}, ${open.location}, ${daysLabel(open.startedDaysAgo)} 시작`,
                  )}
                </p>
              </div>
            </div>
            <div className="drawer-status">
              <ReadinessChip status={open.r.status} />
              <span
                className="meter"
                aria-label={L(
                  `Readiness score ${open.r.score} of 100`,
                  `준비도 점수 100점 중 ${open.r.score}점`,
                )}
              >
                <span style={{ width: `${open.r.score}%` }} />
              </span>
              <span className="num small">{open.r.score}/100</span>
            </div>
            <h3 className="h-sub">{L("Why this status", "이 상태인 이유")}</h3>
            <ul className="reasons">
              {open.r.reasons.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <h3 className="h-sub">{courseName(open.courseId)}</h3>
            <ul className="mod-break">
              {(courses.find((c) => c.id === open.courseId)?.modules ?? []).map(
                (mod, i) => {
                  const recorded = progress[open.courseId]?.scores[mod.id];
                  const s = open.you
                    ? recorded
                      ? Math.round((recorded.correct / recorded.total) * 100)
                      : undefined
                    : open.scores[i];
                  return (
                    <li key={mod.id}>
                      <span>{mod.title}</span>
                      <span
                        className={
                          s !== undefined && s < 70
                            ? "warn"
                            : s !== undefined
                              ? "ok"
                              : "muted"
                        }
                      >
                        {s === undefined
                          ? L("Quiz not taken", "퀴즈 안 봄")
                          : L(`Quiz ${s}%`, `퀴즈 ${s}%`)}
                      </span>
                    </li>
                  );
                },
              )}
            </ul>
            <p className="muted small drawer-note">
              {L(
                `Rule of thumb in this prototype: ready means every lesson done and a quiz average of ${PASS_MARK}% or more. Needs support means a quiz average under 70%, falling behind the expected pace, or no activity for more than 5 days.`,
                `이 프로토타입의 기준: 모든 레슨을 마치고 퀴즈 평균이 ${PASS_MARK}% 이상이면 준비 완료예요. 퀴즈 평균 70% 미만, 예상 진도보다 늦음, 5일 넘게 활동 없음 중 하나라도 있으면 지원 필요예요.`,
              )}
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
