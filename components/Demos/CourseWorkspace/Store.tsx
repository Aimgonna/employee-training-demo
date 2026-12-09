"use client";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  emptyProgress,
  initialWorkspace,
  restoreWorkspace,
  updateCourseState,
  type WorkspaceState,
} from "@/lib/onboarding/workspace/state";
import type { Course, QuizResult } from "@/lib/onboarding/workspace/types";
export { courseProgress } from "@/lib/onboarding/workspace/state";
export const STORE_KEY = "aimgonna.training.workspace.v1";
function read() {
  try {
    return restoreWorkspace(
      JSON.parse(localStorage.getItem(STORE_KEY) ?? "null"),
    );
  } catch {
    return initialWorkspace();
  }
}
function useWorkspaceStore() {
  const [state, setState] = useState<WorkspaceState>(read);
  const [storageWarning, setStorageWarning] = useState(false);
  const commit = useCallback((next: WorkspaceState) => {
    setState(next);
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(next));
      setStorageWarning(false);
    } catch {
      setStorageWarning(true);
    }
  }, []);
  const getCourse = useCallback(
    (id: string) => state.courses.find((c) => c.id === id),
    [state.courses],
  );
  const addCourse = useCallback(
    (c: Course) => commit({ ...state, courses: [c, ...state.courses] }),
    [commit, state],
  );
  const updateCourse = useCallback(
    (id: string, fn: (c: Course) => Course) =>
      commit(updateCourseState(state, id, fn)),
    [commit, state],
  );
  const markLesson = useCallback(
    (id: string, lesson: string) => {
      const c = state.courses.find((c) => c.id === id);
      if (c?.status !== "published") return;
      const p = state.progress[id] ?? emptyProgress();
      commit({
        ...state,
        progress: {
          ...state.progress,
          [id]: { ...p, done: { ...p.done, [lesson]: true } },
        },
      });
    },
    [commit, state],
  );
  const setScore = useCallback(
    (id: string, module: string, r: QuizResult) => {
      const c = state.courses.find((c) => c.id === id);
      if (c?.status !== "published") return;
      const p = state.progress[id] ?? emptyProgress();
      commit({
        ...state,
        progress: {
          ...state.progress,
          [id]: { ...p, scores: { ...p.scores, [module]: r } },
        },
      });
    },
    [commit, state],
  );
  const resetProgress = useCallback(
    (id: string) => {
      const progress = { ...state.progress };
      delete progress[id];
      commit({ ...state, progress });
    },
    [commit, state],
  );
  const resetDemo = useCallback(() => commit(initialWorkspace()), [commit]);
  return useMemo(
    () => ({
      ...state,
      loaded: true,
      storageWarning,
      getCourse,
      addCourse,
      updateCourse,
      markLesson,
      setScore,
      resetProgress,
      resetDemo,
    }),
    [
      state,
      storageWarning,
      getCourse,
      addCourse,
      updateCourse,
      markLesson,
      setScore,
      resetProgress,
      resetDemo,
    ],
  );
}
type Store = ReturnType<typeof useWorkspaceStore>;
const Ctx = createContext<Store | null>(null);
export function StoreProvider({ children }: { children: ReactNode }) {
  const store = useWorkspaceStore();
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}
export function useStore() {
  const store = useContext(Ctx);
  if (!store) throw new Error("Workspace store is missing");
  return store;
}
