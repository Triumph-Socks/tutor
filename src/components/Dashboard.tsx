import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight, PenLine as BoardIcon, CalendarClock, CheckCheck, FileStack, MonitorPlay,
  PhoneCall, Presentation, Upload, UsersRound, Video, Wallet,
} from "lucide-react";
import { TUTOR, type ActivityItem } from "../data/seed";
import { batchById, lessonsFor, useStore, venueById, SCHEDULE } from "../lib/store";
import { cx, lkr, timeAgo, todayIndex, waLink, WEEKDAYS } from "../lib/utils";
import { Avatar, Badge, Bar, Btn, Card, Ring, SectionTitle } from "./ui";

const ACT_ICON: Record<ActivityItem["icon"], React.ReactNode> = {
  upload: <Upload size={13} />, fee: <Wallet size={13} />, board: <BoardIcon size={13} />,
  share: <PhoneCall size={13} />, student: <UsersRound size={13} />, sync: <CheckCheck size={13} />,
};

function LiveClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);
  return (
    <div className="text-right">
      <p className="font-mono text-2xl font-semibold tabular-nums tracking-tight text-ink-800 dark:text-white">
        {now.toLocaleTimeString("en-GB")}
      </p>
      <p className="text-[11px] font-medium text-ink-400">
        {now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
      </p>
    </div>
  );
}

function minutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function Dashboard() {
  const store = useStore();
  const { students, ledger, resources, activity, go, setPresentLesson, toast } = store;

  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const dayIdx = todayIndex();

  const todaySessions = useMemo(
    () => SCHEDULE.filter((s) => s.day === dayIdx).sort((a, b) => minutes(a.start) - minutes(b.start)),
    [dayIdx],
  );

  const expected = useMemo(
    () => students.reduce((sum, s) => sum + s.batchIds.reduce((x, b) => x + batchById(b).feeLKR, 0), 0),
    [students],
  );
  const collected = useMemo(() => Object.values(ledger).reduce((s, e) => s + e.paid, 0), [ledger]);
  const overdue = students.filter((s) => ledger[s.id]?.status !== "paid");

  const greet = now.getHours() < 12 ? "Ayubowan" : now.getHours() < 17 ? "Good afternoon" : "Good evening";

  const upcoming = useMemo(() => {
    const flat = SCHEDULE.map((s) => ({ ...s, delta: (s.day - dayIdx + 7) % 7 }));
    return flat.filter((s) => s.delta > 0 || (s.delta === 0 && minutes(s.end) > nowMin)).sort((a, b) => a.delta - b.delta || minutes(a.start) - minutes(b.start))[0];
  }, [dayIdx, nowMin]);

  return (
    <div className="space-y-6">
      {/* greeting band */}
      <div className="flex flex-col gap-4 rounded-2xl border border-ink-200/80 bg-white p-5 dark:border-ink-800 dark:bg-ink-900 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-600 dark:text-brand-300">{greet}</p>
          <h2 className="mt-1 font-display text-2xl font-bold leading-tight text-ink-900 dark:text-white">
            {TUTOR.name.replace("Mr. ", "Mr ")} <span className="text-ink-400">·</span>{" "}
            <span className="text-ink-400 dark:text-ink-500">{todaySessions.length > 0 ? `${todaySessions.length} session${todaySessions.length > 1 ? "s" : ""} today` : "no classes today"}</span>
          </h2>
          {upcoming && (
            <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-ink-500 dark:text-ink-400">
              <CalendarClock size={14} className="text-brand-500" />
              Next up — <b className="text-ink-700 dark:text-ink-200">{batchById(upcoming.batchId).tag}</b> at {upcoming.start}, {venueById(upcoming.venueId).name}
              {upcoming.delta > 0 && ` · ${WEEKDAYS[upcoming.day]}`}
            </p>
          )}
        </div>
        <div className="flex items-center gap-4">
          <LiveClock />
          <div className="hidden h-10 w-px bg-ink-200 dark:bg-ink-700 sm:block" />
          <div className="flex gap-2">
            <Btn variant="primary" icon={<Presentation size={15} />} onClick={() => {
              const l = lessonsFor(store.batchId).find((x) => x.status === "active") ?? lessonsFor(store.batchId)[0];
              if (l) { setPresentLesson(l); } else { toast("No lesson to present", "warn"); }
            }}>
              Present
            </Btn>
            <Btn variant="soft" icon={<BoardIcon size={15} />} onClick={() => go("board")}>New board</Btn>
          </div>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-12">
        {/* today timeline */}
        <div className="xl:col-span-7">
          <SectionTitle right={
            <button onClick={() => go("schedule")} className="flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline dark:text-brand-300">
              Full week <ArrowRight size={12} />
            </button>
          }>
            Today · {WEEKDAYS[dayIdx]}
          </SectionTitle>
          <div className="space-y-2.5">
            {todaySessions.length === 0 && (
              <Card className="p-6 text-center">
                <p className="text-sm font-semibold text-ink-500">A planning day — no scheduled sessions.</p>
                <p className="mt-1 text-xs text-ink-400">Use the whiteboard to prep diagrams, or review the fee ledger.</p>
              </Card>
            )}
            {todaySessions.map((s, i) => {
              const batch = batchById(s.batchId);
              const venue = venueById(s.venueId);
              const live = s.day === dayIdx && nowMin >= minutes(s.start) && nowMin < minutes(s.end);
              const past = nowMin >= minutes(s.end);
              return (
                <motion.div key={s.id} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}>
                  <Card hover className={cx("flex items-center gap-4 p-4", live && "border-brand-400/60 ring-2 ring-brand-500/20")}>
                    <div className="w-[74px] shrink-0 text-center">
                      <p className="font-mono text-[15px] font-bold tabular-nums text-ink-800 dark:text-white">{s.start}</p>
                      <p className="font-mono text-[11px] tabular-nums text-ink-400">– {s.end}</p>
                    </div>
                    <div className={cx("h-11 w-1 shrink-0 rounded-full", batch.level === "A/L" ? "bg-brand-500" : "bg-theory")} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-bold text-ink-800 dark:text-ink-100">{batch.name}</p>
                        {live ? (
                          <Badge tone="brand" dot className="animate-pulse-dot">LIVE NOW</Badge>
                        ) : past ? (
                          <Badge tone="slate">Done</Badge>
                        ) : (
                          <Badge tone="blue">{venue.type === "online" ? "Online" : "In person"}</Badge>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-ink-400">
                        {venue.name} · {venue.area}{venue.platform ? ` · ${venue.platform}` : ""}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-1.5">
                      {venue.type === "online" && venue.link && (
                        <a href={venue.link} target="_blank" rel="noreferrer">
                          <Btn size="sm" variant={live ? "primary" : "outline"} icon={<Video size={13} />}>Join</Btn>
                        </a>
                      )}
                      <Btn size="sm" variant="ghost" icon={<UsersRound size={13} />} onClick={() => go("students")} title="Mark attendance">
                        <span className="hidden sm:inline">Attend</span>
                      </Btn>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>

          {/* activity */}
          <div className="mt-6">
            <SectionTitle>Recent activity</SectionTitle>
            <Card className="divide-y divide-ink-100 dark:divide-ink-800">
              {activity.map((a) => (
                <div key={a.id} className="flex items-center gap-3 px-4 py-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-ink-100 text-ink-500 dark:bg-ink-800 dark:text-ink-300">
                    {ACT_ICON[a.icon]}
                  </span>
                  <p className="min-w-0 flex-1 truncate text-[13px] text-ink-600 dark:text-ink-300">{a.text}</p>
                  <span className="shrink-0 text-[11px] text-ink-400">{timeAgo(a.at)}</span>
                </div>
              ))}
            </Card>
          </div>
        </div>

        {/* right rail */}
        <div className="space-y-5 xl:col-span-5">
          <div className="grid grid-cols-2 gap-3">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-400">Collected</p>
                <Wallet size={15} className="text-emerald-500" />
              </div>
              <p className="mt-2 font-display text-xl font-bold tabular-nums text-ink-900 dark:text-white">{lkr(collected)}</p>
              <Bar value={(collected / expected) * 100} tone="emerald" className="mt-2" />
              <p className="mt-1.5 text-[10px] text-ink-400">of {lkr(expected)} expected this month</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-400">Fee status</p>
                <Ring value={(students.length - overdue.length) / Math.max(1, students.length) * 100} size={46} tone="brand" />
              </div>
              <p className="mt-2 font-display text-xl font-bold text-ink-900 dark:text-white">{students.length - overdue.length}<span className="text-sm text-ink-400">/{students.length} paid</span></p>
              <p className="mt-1.5 text-[10px] text-amber-600 dark:text-amber-400">{overdue.length} need reminders</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-400">Students</p>
                <UsersRound size={15} className="text-theory" />
              </div>
              <p className="mt-2 font-display text-xl font-bold text-ink-900 dark:text-white">{students.length}</p>
              <p className="mt-1.5 text-[10px] text-ink-400">across 5 batches · English medium</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-400">Resources</p>
                <FileStack size={15} className="text-papers" />
              </div>
              <p className="mt-2 font-display text-xl font-bold text-ink-900 dark:text-white">{resources.length}</p>
              <p className="mt-1.5 text-[10px] text-ink-400">{resources.filter((r) => r.isPublic).length} visible in shared space</p>
            </Card>
          </div>

          {/* fee watchlist */}
          <div>
            <SectionTitle right={
              <button onClick={() => go("fees")} className="flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline dark:text-brand-300">
                Open ledger <ArrowRight size={12} />
              </button>
            }>
              Fee watchlist
            </SectionTitle>
            <div className="space-y-2">
              {overdue.slice(0, 4).map((s) => {
                const entry = ledger[s.id];
                const due = s.batchIds.reduce((x, b) => x + batchById(b).feeLKR, 0) - (entry?.paid ?? 0);
                return (
                  <Card key={s.id} className="flex items-center gap-3 p-3">
                    <Avatar name={s.name} hue={s.hue} size={34} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-bold text-ink-800 dark:text-ink-100">{s.name}</p>
                      <p className="text-[11px] text-amber-600 dark:text-amber-400">
                        {entry?.status === "partial" ? `Partial · ${lkr(due)} due` : `Outstanding · ${lkr(due)}`}
                      </p>
                    </div>
                    <Badge tone="amber" dot>{entry?.status === "partial" ? "PARTIAL" : "DUE"}</Badge>
                    <a href={waLink(`Dear ${s.parentName}, a kind reminder from EduLanka ICT — the monthly tuition of ${lkr(due)} for ${s.name} is pending. Thank you!`, s.parentPhone)} target="_blank" rel="noreferrer">
                      <Btn size="sm" variant="soft" icon={<PhoneCall size={12} />}>Remind</Btn>
                    </a>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* quick batch strip */}
          <div>
            <SectionTitle>Batch pulse</SectionTitle>
            <div className="grid grid-cols-1 gap-2">
              {["al26", "al26sr", "ol26"].map((bid) => {
                const b = batchById(bid);
                const count = students.filter((s) => s.batchIds.includes(bid)).length;
                const lessons = lessonsFor(bid);
                const active = lessons.find((l) => l.status === "active");
                return (
                  <button key={bid} onClick={() => { store.setBatchId(bid); store.setLessonId(active?.id ?? lessons[0].id); go("hub"); }} className="text-left">
                    <Card hover className="flex items-center gap-3 p-3">
                      <span className={cx("flex h-9 w-9 items-center justify-center rounded-lg font-display text-[11px] font-bold text-white", b.level === "A/L" ? "bg-brand-600" : "bg-theory")}>
                        {b.tag}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-bold text-ink-800 dark:text-ink-100">{active?.title ?? b.name}</p>
                        <p className="text-[11px] text-ink-400">{count} students · {lessons.length} units</p>
                      </div>
                      <ArrowRight size={14} className="text-ink-300" />
                    </Card>
                  </button>
                );
              })}
            </div>
          </div>

          {/* presentation teaser */}
          <Card className="relative overflow-hidden p-4">
            <div className="absolute -right-6 -top-6 opacity-10"><MonitorPlay size={110} /></div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-ink-400">One-click teaching</p>
            <p className="mt-1 text-sm font-semibold text-ink-700 dark:text-ink-200">
              Turn any lesson into a full-screen slideshow with a live code playground — built for Zoom sharing and projectors.
            </p>
            <Btn size="sm" variant="dark" className="mt-3" icon={<Presentation size={13} />} onClick={() => {
              const l = lessonsFor("al26").find((x) => x.id === "l-lg");
              if (l) setPresentLesson(l);
            }}>
              Try presentation mode
            </Btn>
          </Card>
        </div>
      </div>
    </div>
  );
}
