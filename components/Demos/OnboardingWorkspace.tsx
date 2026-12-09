"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  initialState,
  reconcile,
  restoreState,
  visitStep,
  type DemoState,
} from "@/lib/onboarding/model";
import {
  isWalkthroughCommand,
  walkthroughChannel,
  walkthroughDestination,
  walkthroughStepForRoute,
  type LearningView,
} from "@/lib/onboarding/walkthrough";
import { courseFromDraft } from "@/lib/onboarding/workspace/state";
import { newId } from "@/lib/onboarding/workspace/courses";
import { OnboardingDemo } from "./OnboardingDemo";
import { StoreProvider, useStore } from "./CourseWorkspace/Store";
import { NavigationProvider } from "./CourseWorkspace/Navigation";
import { Icon, ToastProvider } from "./CourseWorkspace/ui";
import Courses from "./CourseWorkspace/Courses";
import { CourseEditor } from "./CourseWorkspace/CourseEditor";
import MyTraining from "./CourseWorkspace/MyTraining";
import { Player } from "./CourseWorkspace/Player";
import Team from "./CourseWorkspace/Team";
import studio from "./TrainingStudio.module.scss";
import s from "./WorkspaceShell.module.scss";
import "./CourseWorkspace/workspace.css";
const draftKey = "aimgonna.onboarding.v1";
const routeKey = "aimgonna.onboarding.workspace-view";
const navigation = [
  {
    label: "Admin",
    items: [
      { path: "/create", label: "Create course", icon: "plus" },
      { path: "/courses", label: "Courses", icon: "book" },
    ],
  },
  {
    label: "Employee",
    items: [{ path: "/learn", label: "My training", icon: "learn" }],
  },
  {
    label: "Manager",
    items: [{ path: "/team", label: "Team readiness", icon: "team" }],
  },
] as const;
const validRoute = (route: string) =>
  /^\/(create|courses(?:\/[\w-]+)?|learn(?:\/[\w-]+)?|team)(?:\?(?:preview=done|view=lesson))?$/.test(
    route,
  );
function readDraft() {
  try {
    return restoreState(JSON.parse(sessionStorage.getItem(draftKey) ?? "null"));
  } catch {
    return initialState();
  }
}
function readRoute() {
  const hash = window.location.hash.slice(1);
  if (validRoute(hash)) return hash;
  try {
    const saved = sessionStorage.getItem(routeKey);
    return saved && validRoute(saved) ? saved : "/create";
  } catch {
    return "/create";
  }
}
function Workspace() {
  const [draft, setDraft] = useState(readDraft);
  const [route, setRoute] = useState(readRoute);
  const [editing, setEditing] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);
  const [storageWarning, setStorageWarning] = useState(false);
  const [playerVisit, setPlayerVisit] = useState(0);
  const [playerView, setPlayerView] = useState<{
    route: string;
    view: LearningView;
  } | null>(null);
  const {
    courses,
    addCourse,
    resetDemo,
    storageWarning: courseStorageWarning,
  } = useStore();
  const content = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const standalone = window.parent === window;
  const step = walkthroughStepForRoute(
    route,
    draft.step,
    playerView?.route === route ? playerView.view : "lesson",
  );
  const reportLearningView = useCallback((view: LearningView) => {
    setPlayerView({ route, view });
  }, [route]);
  const busy = editing || resetConfirm;
  const update = useCallback((next: DemoState) => {
    const clean = reconcile(next);
    setDraft(clean);
    try {
      sessionStorage.setItem(draftKey, JSON.stringify(clean));
    } catch {
      setStorageWarning(true);
    }
  }, []);
  const navigate = useCallback(
    (next: string) => {
      if (busy || !validRoute(next)) return;
      menu.current?.close();
      setRoute(next);
      try {
        sessionStorage.setItem(routeKey, next);
        if (next.startsWith("/learn/") || next.startsWith("/courses/"))
          sessionStorage.setItem(
            "aimgonna.training.last-course",
            next.split("?")[0].split("/")[2],
          );
      } catch {
        setStorageWarning(true);
      }
      window.history.replaceState(null, "", "#" + next);
      window.scrollTo({ top: 0, behavior: "instant" });
      requestAnimationFrame(() =>
        content.current?.focus({ preventScroll: true }),
      );
    },
    [busy],
  );
  useEffect(() => {
    // This viewport is the app iframe, not the surrounding walkthrough.
    const wide = window.matchMedia("(min-width: 900px)");
    const closeOnWide = () => {
      if (wide.matches) menu.current?.close();
    };
    wide.addEventListener("change", closeOnWide);
    return () => wide.removeEventListener("change", closeOnWide);
  }, []);
  const go = useCallback(
    (next: number) => {
      if (busy) return;
      let lastCourseId: string | null = null;
      try {
        lastCourseId = sessionStorage.getItem("aimgonna.training.last-course");
      } catch {
        setStorageWarning(true);
      }
      const destination = walkthroughDestination(next, route, courses, lastCourseId);
      if (!destination) return;
      if (destination.creatorStep !== undefined) {
        update(visitStep(draft, destination.creatorStep));
      }
      if (destination.route.startsWith("/learn/")) setPlayerVisit((visit) => visit + 1);
      navigate(destination.route);
    },
    [busy, courses, draft, navigate, route, update],
  );
  useEffect(() => {
    if (standalone) return;
    const publish = () =>
      window.parent.postMessage(
        { channel: walkthroughChannel, type: "status", step, busy },
        window.location.origin,
      );
    const receive = (event: MessageEvent) => {
      if (
        event.origin !== window.location.origin ||
        event.source !== window.parent ||
        !isWalkthroughCommand(event.data)
      )
        return;
      if (event.data.type === "sync") publish();
      if (busy) return;
      if (event.data.type === "navigate") go(event.data.step);
      if (event.data.type === "reset") {
        menu.current?.close();
        setResetConfirm(true);
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    };
    publish();
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [step, busy, standalone, go]);
  const courseId = route.split("?")[0].split("/")[2];
  function saveCourse() {
    const course = courseFromDraft(draft, newId("materials"));
    addCourse(course);
    navigate("/courses/" + course.id);
  }
  function workspaceNavigation() {
    return (
      <>
        <nav className={s.nav} aria-label="Training workspace">
          {navigation.map((group) => (
            <div className={s.navGroup} key={group.label}>
              <span className={s.groupLabel}>{group.label}</span>
              {group.items.map(({ path, label, icon }) => (
                <button
                  key={path}
                  disabled={busy}
                  aria-current={route.startsWith(path) ? "page" : undefined}
                  onClick={() => navigate(path)}
                >
                  <Icon name={icon} />
                  {label}
                </button>
              ))}
            </div>
          ))}
        </nav>
        {standalone && (
          <div className={s.sidebarFooter}>
            <Link href="/">← Walkthrough</Link>
            <button
              disabled={busy}
              onClick={() => {
                menu.current?.close();
                setResetConfirm(true);
                window.scrollTo({ top: 0, behavior: "instant" });
              }}
            >
              Reset sample
            </button>
          </div>
        )}
      </>
    );
  }
  return (
    <NavigationProvider route={route} navigate={navigate}>
      <div className={s.shell}>
        <aside className={s.sidebar} aria-label="Workspace navigation">
          <div className={s.brand}>
            <b aria-hidden="true">t.</b>
            <span>
              Training Studio<small>Sample workspace</small>
            </span>
          </div>
          {workspaceNavigation()}
        </aside>
        <div className={s.main}>
          <div className={s.mobileBar}>
            <button
              disabled={busy}
              aria-haspopup="dialog"
              aria-controls="workspace-menu"
              onClick={() => menu.current?.showModal()}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M4 6h16M4 12h16M4 18h16"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
              Menu
            </button>
            <span>
              {navigation
                .map((group) => group.items.find((item) => route.startsWith(item.path)))
                .find(Boolean)?.label}
            </span>
          </div>
          <dialog
            ref={menu}
            id="workspace-menu"
            className={s.drawer}
            aria-labelledby="workspace-menu-title"
            onClick={(event) => {
              if (event.target === event.currentTarget) menu.current?.close();
            }}
          >
            <div className={s.drawerPanel}>
              <div className={s.drawerHeading}>
                <h2 id="workspace-menu-title">Workspace menu</h2>
                <button
                  aria-label="Close menu"
                  onClick={() => menu.current?.close()}
                >
                  <Icon name="x" />
                </button>
              </div>
              {workspaceNavigation()}
            </div>
          </dialog>
          {resetConfirm && (
            <section className={s.notice} role="alert">
              <h2>Reset the entire sample workspace?</h2>
              <p>
                This clears your course drafts, saved courses and learning
                progress in this browser.
              </p>
              <div>
                <button
                  onClick={() => {
                    resetDemo();
                    update(initialState());
                    setRoute("/create");
                    try {
                      sessionStorage.removeItem(routeKey);
                      sessionStorage.removeItem("aimgonna.training.last-course");
                    } catch {
                      setStorageWarning(true);
                    }
                    window.history.replaceState(null, "", "#/create");
                    setResetConfirm(false);
                  }}
                >
                  Clear and restart
                </button>
                <button onClick={() => setResetConfirm(false)}>
                  Keep working
                </button>
              </div>
            </section>
          )}
          {(storageWarning || courseStorageWarning) && (
            <p className={s.notice} role="status">
              Browser storage is unavailable. Changes stay in this open workspace.
            </p>
          )}
          <div ref={content} tabIndex={-1} className={s.content}>
            <div hidden={!route.startsWith("/create")} className={studio.page}>
              <OnboardingDemo
                state={draft}
                onChange={update}
                onBusyChange={setEditing}
                onSave={saveCourse}
                storageWarning={storageWarning}
              />
            </div>
            {!route.startsWith("/create") && (
              <div className="trainingWorkspace">
                <ToastProvider>
                  {route.startsWith("/courses") &&
                    (courseId ? <CourseEditor key={courseId} /> : <Courses />)}
                  {route.startsWith("/learn") &&
                    (courseId ? (
                      <Player
                        key={`${route}:${playerVisit}`}
                        onViewChange={reportLearningView}
                      />
                    ) : <MyTraining />)}
                  {route.startsWith("/team") && <Team />}
                </ToastProvider>
              </div>
            )}
          </div>
        </div>
      </div>
    </NavigationProvider>
  );
}
export function OnboardingWorkspace() {
  return (
    <StoreProvider>
      <Workspace />
    </StoreProvider>
  );
}
