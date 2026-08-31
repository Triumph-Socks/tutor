import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle, ArrowUpRight, CalendarRange, CheckCircle2, CloudOff, Cloudy, FolderKanban,
  Globe, Info, LayoutDashboard, Menu, Moon, PenTool, Search, Sun, TerminalSquare, Users,
  UsersRound, Wallet, X,
} from "lucide-react";
import { TUTOR } from "../data/seed";
import { useStore, type View } from "../lib/store";
import { cx } from "../lib/utils";
import { Avatar, Kbd, LogoMark } from "./ui";
import { CommandPalette } from "./CommandPalette";

const NAV: Array<{ section: string; items: Array<{ view: View; label: string; icon: React.ReactNode }> }> = [
  {
    section: "Overview",
    items: [
      { view: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={17} /> },
      { view: "schedule", label: "Schedule & Venues", icon: <CalendarRange size={17} /> },
    ],
  },
  {
    section: "Teaching",
    items: [
      { view: "hub", label: "Room Hub", icon: <FolderKanban size={17} /> },
      { view: "board", label: "Whiteboard", icon: <PenTool size={17} /> },
      { view: "lab", label: "Code Lab", icon: <TerminalSquare size={17} /> },
    ],
  },
  {
    section: "Management",
    items: [
      { view: "students", label: "Students", icon: <Users size={17} /> },
      { view: "fees", label: "Fee Ledger", icon: <Wallet size={17} /> },
      { view: "team", label: "Team Portal", icon: <UsersRound size={17} /> },
    ],
  },
  {
    section: "Spaces",
    items: [{ view: "shared", label: "Shared Space", icon: <Globe size={17} /> }],
  },
];

const TITLES: Record<View, { title: string; sub: string }> = {
  dashboard: { title: "Command Center", sub: "Your teaching day at a glance" },
  hub: { title: "Room Hub", sub: "Class journals · lesson matrix · resources" },
  board: { title: "Whiteboard", sub: "Interactive canvas · logic stencils · export" },
  lab: { title: "Code Lab", sub: "Python · SQL · HTML live runners" },
  students: { title: "Student Registry", sub: "Profiles · attendance · parent WhatsApp" },
  fees: { title: "Fee Ledger", sub: "Monthly tuition tracking in LKR" },
  schedule: { title: "Schedule & Venues", sub: "Institutes · home classes · live links" },
  shared: { title: "Shared Space", sub: "View-only portal for enrolled students" },
  team: { title: "Team Portal", sub: "Assistant permissions & activity" },
};

function SyncChip() {
  const { sync, queued } = useStore();
  if (sync === "offline") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-700 ring-1 ring-inset ring-amber-500/30 dark:text-amber-300">
        <CloudOff size={12} /> Offline · {queued} queued
      </span>
    );
  }
  if (sync === "syncing") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/12 px-2.5 py-1 text-[11px] font-semibold text-blue-700 ring-1 ring-inset ring-blue-500/25 dark:text-blue-300">
        <Cloudy size={12} className="animate-pulse" /> Syncing…
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-500/25 dark:text-emerald-300">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Synced
    </span>
  );
}

function Toasts() {
  const { toasts, dismissToast } = useStore();
  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[90] flex w-[min(92vw,360px)] flex-col gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.button
            key={t.id}
            onClick={() => dismissToast(t.id)}
            initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, x: 40 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className={cx(
              "pointer-events-auto flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-[13px] font-medium shadow-xl backdrop-blur",
              t.kind === "ok" && "border-emerald-500/30 bg-white/95 text-ink-800 dark:bg-ink-900/95 dark:text-ink-100",
              t.kind === "warn" && "border-amber-500/40 bg-white/95 text-ink-800 dark:bg-ink-900/95 dark:text-ink-100",
              t.kind === "info" && "border-blue-500/30 bg-white/95 text-ink-800 dark:bg-ink-900/95 dark:text-ink-100",
            )}
          >
            {t.kind === "ok" && <CheckCircle2 size={16} className="shrink-0 text-emerald-500" />}
            {t.kind === "warn" && <AlertTriangle size={16} className="shrink-0 text-amber-500" />}
            {t.kind === "info" && <Info size={16} className="shrink-0 text-blue-500" />}
            <span className="flex-1">{t.msg}</span>
            <ArrowUpRight size={13} className="shrink-0 text-ink-300" />
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { view, go, theme, toggleTheme, ledger } = useStore();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const dueCount = Object.values(ledger).filter((e) => e.status !== "paid").length;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const meta = TITLES[view];

  const SidebarInner = (
    <div className="flex h-full flex-col">
      <button onClick={() => { go("dashboard"); setDrawer(false); }} className="flex items-center gap-3 px-5 pb-5 pt-6 text-left">
        <LogoMark size={36} />
        <div>
          <p className="font-display text-[15px] font-bold leading-tight text-white">EduLanka <span className="text-brand-300">ICT</span></p>
          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-ink-400">Tutor Command Center</p>
        </div>
      </button>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 pb-4">
        {NAV.map((group) => (
          <div key={group.section}>
            <p className="mb-1.5 px-2.5 text-[10px] font-bold uppercase tracking-[0.18em] text-ink-500">{group.section}</p>
            <ul className="space-y-0.5">
              {group.items.map((it) => {
                const active = view === it.view;
                return (
                  <li key={it.view}>
                    <button
                      onClick={() => { go(it.view); setDrawer(false); }}
                      className={cx(
                        "group relative flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-semibold transition-all duration-150",
                        active ? "bg-white/10 text-white" : "text-ink-300 hover:bg-white/5 hover:text-white",
                      )}
                    >
                      <span className={cx("absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-r-full bg-brand-500 transition-all duration-200", active ? "opacity-100" : "opacity-0 group-hover:opacity-40")} />
                      <span className={cx("transition-colors", active ? "text-brand-300" : "text-ink-500 group-hover:text-ink-300")}>{it.icon}</span>
                      {it.label}
                      {it.view === "fees" && dueCount > 0 && (
                        <span className="ml-auto rounded-md bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">{dueCount}</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="space-y-3 border-t border-white/8 px-4 py-4">
        <div className="flex items-center justify-between">
          <SyncChip />
          <button
            onClick={toggleTheme}
            className="rounded-lg p-1.5 text-ink-400 transition hover:bg-white/10 hover:text-white"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
          </button>
        </div>
        <button
          onClick={() => setPaletteOpen(true)}
          className="flex w-full items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-2.5 py-2 text-left text-xs text-ink-300 transition hover:border-white/20 hover:bg-white/10"
        >
          <Search size={13} className="text-ink-500" />
          <span className="flex-1">Search everything…</span>
          <Kbd>⌘K</Kbd>
        </button>
        <div className="flex items-center gap-2.5">
          <Avatar name={TUTOR.name.replace("Mr. ", "")} hue={350} size={32} />
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-ink-100">{TUTOR.name}</p>
            <p className="truncate text-[10px] text-ink-500">{TUTOR.tagline}</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative min-h-full">
      {/* ambient layers */}
      <div className="pointer-events-none fixed inset-0 z-0 dotgrid" aria-hidden />
      <div className="pointer-events-none fixed inset-0 z-0 glowfield" aria-hidden />

      {/* desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[232px] bg-ink-950 lg:block">{SidebarInner}</aside>

      {/* mobile drawer */}
      <AnimatePresence>
        {drawer && (
          <motion.div className="fixed inset-0 z-50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-ink-950/60" onClick={() => setDrawer(false)} />
            <motion.aside
              initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} transition={{ type: "spring", stiffness: 380, damping: 34 }}
              className="absolute inset-y-0 left-0 w-[248px] bg-ink-950"
            >
              <button onClick={() => setDrawer(false)} className="absolute right-3 top-4 rounded-md p-1.5 text-ink-400 hover:text-white" aria-label="Close menu">
                <X size={16} />
              </button>
              {SidebarInner}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* main column */}
      <div className="relative z-10 lg:pl-[232px]">
        <header className="sticky top-0 z-30 border-b border-ink-200/70 bg-ink-50/85 backdrop-blur-md dark:border-ink-800 dark:bg-ink-950/80">
          <div className="flex h-[58px] items-center gap-3 px-4 sm:px-6">
            <button onClick={() => setDrawer(true)} className="rounded-lg p-2 text-ink-500 hover:bg-ink-100 dark:hover:bg-ink-800 lg:hidden" aria-label="Open menu">
              <Menu size={18} />
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-[17px] font-bold leading-tight text-ink-900 dark:text-white">{meta.title}</h1>
              <p className="hidden truncate text-[11px] text-ink-400 sm:block">{meta.sub}</p>
            </div>
            <button
              onClick={() => setPaletteOpen(true)}
              className="hidden items-center gap-2 rounded-lg border border-ink-200 bg-white px-3 py-1.5 text-xs font-medium text-ink-400 transition hover:border-ink-300 hover:text-ink-600 dark:border-ink-700 dark:bg-ink-900 dark:hover:text-ink-300 md:flex"
            >
              <Search size={13} /> Search tutes, papers, students… <Kbd>⌘K</Kbd>
            </button>
            <div className="hidden sm:block"><SyncChip /></div>
            <button
              onClick={toggleTheme}
              className="rounded-lg border border-ink-200 bg-white p-2 text-ink-500 transition hover:text-ink-800 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-300 dark:hover:text-white lg:hidden"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          </div>
        </header>

        <main className="px-4 py-5 sm:px-6 lg:px-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <Toasts />
    </div>
  );
}
