import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  ACTIVITY, BATCHES, COWORKERS, LEDGER, LESSONS, RESOURCES, SCHEDULE, STUDENTS, VENUES,
  type ActivityItem, type Batch, type Coworker, type LedgerEntry, type Lesson, type Resource,
  type ScheduleSlot, type Student, type Venue,
} from "../data/seed";
import { uid } from "./utils";

export type View = "dashboard" | "hub" | "board" | "lab" | "students" | "fees" | "schedule" | "shared" | "team";
export type SyncState = "synced" | "offline" | "syncing";
export interface Toast { id: string; msg: string; kind: "ok" | "warn" | "info" }

interface Persisted {
  students: Student[];
  ledger: Record<string, LedgerEntry>;
  resources: Resource[];
  attendance: Record<string, boolean>;
  coworkers: Coworker[];
}

const LS_DATA = "edulanka.data.v1";
const LS_THEME = "edulanka.theme";

function loadPersisted(): Persisted {
  const fallback: Persisted = {
    students: STUDENTS, ledger: LEDGER, resources: RESOURCES, attendance: {}, coworkers: COWORKERS,
  };
  try {
    const raw = localStorage.getItem(LS_DATA);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Persisted;
    return { ...fallback, ...parsed };
  } catch {
    return fallback;
  }
}

interface Store {
  view: View;
  go: (v: View) => void;
  theme: "light" | "dark";
  toggleTheme: () => void;
  // hub navigation
  batchId: string;
  setBatchId: (id: string) => void;
  lessonId: string | null;
  setLessonId: (id: string | null) => void;
  // data
  students: Student[];
  addStudent: (s: Omit<Student, "id" | "joined" | "hue">) => void;
  removeStudent: (id: string) => void;
  ledger: Record<string, LedgerEntry>;
  updateLedger: (studentId: string, patch: Partial<LedgerEntry>) => void;
  resources: Resource[];
  addResource: (r: Omit<Resource, "id" | "updated">) => void;
  togglePublic: (id: string) => void;
  attendance: Record<string, boolean>;
  toggleAttendance: (date: string, batchId: string, studentId: string) => void;
  markAllAttendance: (date: string, batchId: string, studentIds: string[], on: boolean) => void;
  coworkers: Coworker[];
  togglePerm: (id: string, key: keyof Coworker["perms"]) => void;
  // presentation
  presentLesson: Lesson | null;
  setPresentLesson: (l: Lesson | null) => void;
  // palette focus
  focusStudent: string | null;
  setFocusStudent: (n: string | null) => void;
  // toasts + sync
  toasts: Toast[];
  toast: (msg: string, kind?: Toast["kind"]) => void;
  dismissToast: (id: string) => void;
  sync: SyncState;
  queued: number;
  activity: ActivityItem[];
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [persisted] = useState(loadPersisted);
  const [view, setView] = useState<View>("dashboard");
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    try {
      const t = localStorage.getItem(LS_THEME);
      if (t === "dark" || t === "light") return t;
    } catch { /* noop */ }
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });
  const [batchId, setBatchId] = useState("al26");
  const [lessonId, setLessonId] = useState<string | null>("l-lg");
  const [students, setStudents] = useState(persisted.students);
  const [ledger, setLedger] = useState(persisted.ledger);
  const [resources, setResources] = useState(persisted.resources);
  const [attendance, setAttendance] = useState(persisted.attendance);
  const [coworkers, setCoworkers] = useState(persisted.coworkers);
  const [presentLesson, setPresentLesson] = useState<Lesson | null>(null);
  const [focusStudent, setFocusStudent] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [sync, setSync] = useState<SyncState>("synced");
  const [queued, setQueued] = useState(0);
  const firstRun = useRef(true);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    try { localStorage.setItem(LS_THEME, theme); } catch { /* noop */ }
  }, [theme]);

  const toast = useCallback((msg: string, kind: Toast["kind"] = "ok") => {
    const id = uid("t");
    setToasts((ts) => [...ts.slice(-3), { id, msg, kind }]);
    window.setTimeout(() => setToasts((ts) => ts.filter((t) => t.id !== id)), 3800);
  }, []);

  const dismissToast = useCallback((id: string) => setToasts((ts) => ts.filter((t) => t.id !== id)), []);

  /** persist + offline queue bookkeeping on every data mutation */
  useEffect(() => {
    if (firstRun.current) { firstRun.current = false; return; }
    try {
      localStorage.setItem(LS_DATA, JSON.stringify({ students, ledger, resources, attendance, coworkers }));
    } catch { /* storage full — ignore in demo */ }
    if (!navigator.onLine) {
      setSync("offline");
      setQueued((q) => q + 1);
    }
  }, [students, ledger, resources, attendance, coworkers]);

  useEffect(() => {
    const goOffline = () => { setSync("offline"); };
    const goOnline = () => {
      setSync((s) => (s === "offline" && queued > 0 ? "syncing" : "synced"));
      if (queued > 0) {
        window.setTimeout(() => {
          setSync("synced");
          setQueued(0);
          toast(`Offline changes synced · ${queued} item${queued > 1 ? "s" : ""} pushed`, "info");
        }, 1600);
      }
    };
    window.addEventListener("offline", goOffline);
    window.addEventListener("online", goOnline);
    return () => { window.removeEventListener("offline", goOffline); window.removeEventListener("online", goOnline); };
  }, [queued, toast]);

  const addStudent: Store["addStudent"] = useCallback((s) => {
    const st: Student = { ...s, id: uid("s"), joined: new Date().toISOString().slice(0, 10), hue: Math.floor(Math.random() * 360) };
    setStudents((prev) => [...prev, st]);
    const firstBatch = BATCHES.find((b) => b.id === s.batchIds[0]);
    setLedger((prev) => ({ ...prev, [st.id]: { status: "outstanding", paid: 0 } }));
    toast(`${st.name} enrolled${firstBatch ? ` · ${firstBatch.tag}` : ""}`, "ok");
  }, [toast]);

  const removeStudent = useCallback((id: string) => {
    setStudents((prev) => prev.filter((s) => s.id !== id));
    setLedger((prev) => { const n = { ...prev }; delete n[id]; return n; });
    toast("Student removed from registry", "warn");
  }, [toast]);

  const updateLedger = useCallback((studentId: string, patch: Partial<LedgerEntry>) => {
    setLedger((prev) => ({ ...prev, [studentId]: { ...(prev[studentId] ?? { status: "outstanding", paid: 0 }), ...patch } }));
  }, []);

  const addResource: Store["addResource"] = useCallback((r) => {
    setResources((prev) => [{ ...r, id: uid("r"), updated: new Date().toISOString().slice(0, 10) }, ...prev]);
  }, []);

  const togglePublic = useCallback((id: string) => {
    setResources((prev) => prev.map((r) => (r.id === id ? { ...r, isPublic: !r.isPublic } : r)));
  }, []);

  const toggleAttendance = useCallback((date: string, bId: string, sId: string) => {
    const key = `${date}|${bId}|${sId}`;
    setAttendance((prev) => {
      const n = { ...prev };
      if (n[key]) delete n[key]; else n[key] = true;
      return n;
    });
  }, []);

  const markAllAttendance = useCallback((date: string, bId: string, ids: string[], on: boolean) => {
    setAttendance((prev) => {
      const n = { ...prev };
      ids.forEach((sId) => {
        const key = `${date}|${bId}|${sId}`;
        if (on) n[key] = true; else delete n[key];
      });
      return n;
    });
  }, []);

  const togglePerm = useCallback((id: string, key: keyof Coworker["perms"]) => {
    setCoworkers((prev) => prev.map((c) => (c.id === id ? { ...c, perms: { ...c.perms, [key]: !c.perms[key] } } : c)));
  }, []);

  const go = useCallback((v: View) => { setView(v); window.scrollTo({ top: 0 }); }, []);

  const value: Store = {
    view, go,
    theme, toggleTheme: () => setTheme((t) => (t === "dark" ? "light" : "dark")),
    batchId, setBatchId, lessonId, setLessonId,
    students, addStudent, removeStudent,
    ledger, updateLedger,
    resources, addResource, togglePublic,
    attendance, toggleAttendance, markAllAttendance,
    coworkers, togglePerm,
    presentLesson, setPresentLesson,
    focusStudent, setFocusStudent,
    toasts, toast, dismissToast,
    sync, queued,
    activity: ACTIVITY,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore outside provider");
  return s;
}

/* static lookups */
export const batchById = (id: string): Batch => BATCHES.find((b) => b.id === id) ?? BATCHES[0];
export const venueById = (id: string): Venue => VENUES.find((v) => v.id === id) ?? VENUES[0];
export const lessonsFor = (batchId: string): Lesson[] => LESSONS.filter((l) => l.batchId === batchId);
export const lessonById = (id: string | null): Lesson | undefined => LESSONS.find((l) => l.id === id);
export { BATCHES, VENUES, LESSONS, SCHEDULE };
export type { ScheduleSlot };
