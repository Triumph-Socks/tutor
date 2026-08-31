import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight, BookOpen, FileText, FolderKanban, PenTool, Search, TerminalSquare, UserRound, Wallet,
} from "lucide-react";
import { KIND_META } from "../data/seed";
import { useStore, LESSONS } from "../lib/store";
import { batchById, type View } from "../lib/store";
import { cx } from "../lib/utils";
import { Kbd } from "./ui";

interface Item {
  id: string;
  group: "Pages" | "Lessons" | "Resources" | "Students";
  title: string;
  hint?: string;
  icon: React.ReactNode;
  run: () => void;
}

const PAGE_ITEMS: Array<{ view: View; label: string; icon: React.ReactNode; kw: string }> = [
  { view: "dashboard", label: "Dashboard", icon: <Search size={14} />, kw: "home overview today" },
  { view: "hub", label: "Room Hub — class journals", icon: <FolderKanban size={14} />, kw: "class batch lesson notes" },
  { view: "board", label: "Whiteboard", icon: <PenTool size={14} />, kw: "canvas draw gates diagram" },
  { view: "lab", label: "Code Lab", icon: <TerminalSquare size={14} />, kw: "python sql html playground" },
  { view: "students", label: "Student Registry", icon: <UserRound size={14} />, kw: "attendance parents" },
  { view: "fees", label: "Fee Ledger", icon: <Wallet size={14} />, kw: "lkr tuition outstanding" },
  { view: "schedule", label: "Schedule & Venues", icon: <BookOpen size={14} />, kw: "institute zoom teams timetable" },
  { view: "shared", label: "Shared Space", icon: <FileText size={14} />, kw: "student portal materials" },
];

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const store = useStore();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQ("");
      setSel(0);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  const items = useMemo<Item[]>(() => {
    const needle = q.trim().toLowerCase();
    const match = (...fields: Array<string | undefined>) =>
      !needle || fields.some((f) => f?.toLowerCase().includes(needle));

    const pages: Item[] = PAGE_ITEMS
      .filter((p) => match(p.label, p.kw))
      .map((p) => ({
        id: `page-${p.view}`, group: "Pages", title: p.label, icon: p.icon,
        run: () => store.go(p.view),
      }));

    const lessons: Item[] = LESSONS
      .filter((l) => match(l.title, l.module, batchById(l.batchId).name))
      .slice(0, 6)
      .map((l) => ({
        id: `lesson-${l.id}`, group: "Lessons", title: l.title,
        hint: `${batchById(l.batchId).tag} · ${l.module}`, icon: <BookOpen size={14} />,
        run: () => { store.setBatchId(l.batchId); store.setLessonId(l.id); store.go("hub"); },
      }));

    const resources: Item[] = store.resources
      .filter((r) => {
        const l = LESSONS.find((x) => x.id === r.lessonId);
        return match(r.name, KIND_META[r.kind].label, r.source, l?.title);
      })
      .slice(0, 7)
      .map((r) => {
        const l = LESSONS.find((x) => x.id === r.lessonId);
        return {
          id: `res-${r.id}`, group: "Resources" as const, title: r.name,
          hint: `${KIND_META[r.kind].label} · ${l?.title ?? ""}`, icon: <FileText size={14} />,
          run: () => {
            if (l) { store.setBatchId(l.batchId); store.setLessonId(l.id); }
            store.go("hub");
          },
        };
      });

    const students: Item[] = store.students
      .filter((s) => match(s.name, s.school))
      .slice(0, 5)
      .map((s) => ({
        id: `stu-${s.id}`, group: "Students" as const, title: s.name, hint: s.school,
        icon: <UserRound size={14} />,
        run: () => { store.setFocusStudent(s.name); store.go("students"); },
      }));

    const all = [...pages, ...lessons, ...resources, ...students];
    return needle ? all : [...pages.slice(0, 5), ...lessons.slice(0, 3)];
  }, [q, store]);

  useEffect(() => { setSel(0); }, [q]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(items.length - 1, s + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
    else if (e.key === "Enter" && items[sel]) { items[sel].run(); onClose(); }
    else if (e.key === "Escape") { onClose(); }
  };

  let lastGroup = "";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[12vh]"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-ink-950/50 backdrop-blur-[2px]" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97, y: -6 }}
            transition={{ type: "spring", stiffness: 480, damping: 38 }}
            className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-ink-200 bg-white shadow-2xl dark:border-ink-700 dark:bg-ink-900"
            onKeyDown={onKey}
          >
            <div className="flex items-center gap-2.5 border-b border-ink-100 px-4 dark:border-ink-800">
              <Search size={16} className="text-ink-400" />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search tutes, past papers, students, pages…"
                className="h-12 flex-1 bg-transparent text-sm text-ink-800 outline-none placeholder:text-ink-400 dark:text-ink-100"
              />
              <Kbd>esc</Kbd>
            </div>
            <div className="max-h-[46vh] overflow-y-auto p-1.5">
              {items.length === 0 && (
                <p className="px-3 py-8 text-center text-sm text-ink-400">No matches for “{q}”</p>
              )}
              {items.map((it, i) => {
                const showGroup = it.group !== lastGroup;
                lastGroup = it.group;
                return (
                  <React.Fragment key={it.id}>
                    {showGroup && (
                      <p className="px-3 pb-1 pt-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-400">{it.group}</p>
                    )}
                    <button
                      onMouseEnter={() => setSel(i)}
                      onClick={() => { it.run(); onClose(); }}
                      className={cx(
                        "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors",
                        sel === i ? "bg-brand-600/10 dark:bg-brand-500/15" : "hover:bg-ink-50 dark:hover:bg-ink-800",
                      )}
                    >
                      <span className={cx("shrink-0", sel === i ? "text-brand-600 dark:text-brand-300" : "text-ink-400")}>{it.icon}</span>
                      <span className="min-w-0 flex-1">
                        <span className={cx("block truncate text-[13px] font-semibold", sel === i ? "text-brand-700 dark:text-brand-200" : "text-ink-700 dark:text-ink-200")}>{it.title}</span>
                        {it.hint && <span className="block truncate text-[11px] text-ink-400">{it.hint}</span>}
                      </span>
                      {sel === i && <ArrowRight size={13} className="shrink-0 text-brand-500" />}
                    </button>
                  </React.Fragment>
                );
              })}
            </div>
            <div className="flex items-center gap-3 border-t border-ink-100 px-4 py-2 text-[10px] font-medium text-ink-400 dark:border-ink-800">
              <span className="flex items-center gap-1"><Kbd>↑</Kbd><Kbd>↓</Kbd> navigate</span>
              <span className="flex items-center gap-1"><Kbd>↵</Kbd> open</span>
              <span className="ml-auto">searches notes · tutes · papers · registry</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
