import React, { useState } from "react";
import { motion } from "framer-motion";
import { BadgeCheck, Download, Eye, EyeOff, Globe, Link2, LockKeyhole, ShieldCheck } from "lucide-react";
import { BATCHES, KIND_META, TUTOR } from "../data/seed";
import { lessonsFor, useStore } from "../lib/store";
import { cx, fmtDate } from "../lib/utils";
import { Avatar, Badge, Btn, Card, Seg, SectionTitle, Empty } from "./ui";

export function SharedSpace() {
  const store = useStore();
  const { resources, togglePublic, toast, students } = store;
  const [batchId, setBatchId] = useState("al26");
  const [mode, setMode] = useState<"portal" | "manage">("portal");
  const [token, setToken] = useState("EDLK-2026-AL26");

  const lessons = lessonsFor(batchId);
  const batch = BATCHES.find((b) => b.id === batchId)!;
  const enrolled = students.filter((s) => s.batchIds.includes(batchId)).length;

  const kindTone = (k: keyof typeof KIND_META) =>
    k === "practical" ? "emerald" : k === "past" || k === "model" ? "purple" : "blue";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <Seg
          value={mode}
          onChange={setMode}
          options={[
            { value: "portal", label: <span className="flex items-center gap-1.5"><Globe size={13} /> Student preview</span> },
            { value: "manage", label: <span className="flex items-center gap-1.5"><Eye size={13} /> Manage visibility</span> },
          ]}
        />
        <div className="flex flex-wrap gap-1.5">
          {BATCHES.map((b) => (
            <button key={b.id} onClick={() => { setBatchId(b.id); setToken(`EDLK-2026-${b.tag}`); }}
              className={cx("rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition", batchId === b.id ? "bg-ink-900 text-white dark:bg-ink-100 dark:text-ink-900" : "bg-white text-ink-500 ring-1 ring-inset ring-ink-200/80 hover:text-ink-800 dark:bg-ink-900 dark:text-ink-400 dark:ring-ink-700")}>
              {b.tag}
            </button>
          ))}
        </div>
        <button
          onClick={() => { navigator.clipboard?.writeText(`https://edulanka.lk/space/${batch.tag.toLowerCase()}?token=${token}`).catch(() => undefined); toast("Invite link copied — send it via WhatsApp", "info"); }}
          className="ml-auto flex items-center gap-1.5 rounded-lg border border-ink-200 bg-white px-3 py-1.5 text-[12px] font-bold text-ink-600 transition hover:border-brand-400 hover:text-brand-600 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-300"
        >
          <Link2 size={13} /> Copy invite link
        </button>
      </div>

      {mode === "portal" ? (
        <motion.div key={batchId + "portal"} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          {/* the portal exactly as students see it */}
          <div className="overflow-hidden rounded-2xl border border-ink-200/80 bg-white dark:border-ink-800 dark:bg-ink-900">
            <div className="relative border-b border-ink-100 bg-ink-950 px-6 py-7 dark:border-ink-800">
              <div className="pointer-events-none absolute inset-0 dotgrid opacity-20" />
              <div className="relative flex flex-wrap items-center gap-4">
                <Avatar name={TUTOR.name.replace("Mr. ", "")} hue={350} size={52} />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-brand-300">
                    <ShieldCheck size={12} /> Student Shared Space · view-only
                  </p>
                  <h2 className="mt-1 font-display text-xl font-bold text-white">{batch.name}</h2>
                  <p className="text-[12px] text-ink-400">{TUTOR.name} · {TUTOR.subject} · {enrolled} enrolled</p>
                </div>
                <div className="rounded-xl border border-white/12 bg-white/5 px-4 py-2.5 text-right">
                  <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-ink-500">Access token</p>
                  <p className="font-mono text-sm font-bold tracking-wider text-emerald-300">{token}</p>
                </div>
              </div>
            </div>

            <div className="space-y-6 p-6">
              {lessons.map((l, li) => {
                const pub = resources.filter((r) => r.lessonId === l.id && r.isPublic);
                if (pub.length === 0) return null;
                return (
                  <motion.div key={l.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: li * 0.06 }}>
                    <div className="mb-2.5 flex items-center gap-2.5">
                      <span className={cx("h-5 w-1 rounded-full", l.kind === "theory" ? "bg-theory" : l.kind === "practical" ? "bg-prac" : "bg-papers")} />
                      <h3 className="font-display text-[15px] font-bold text-ink-800 dark:text-ink-100">{l.title}</h3>
                      <span className="text-[11px] text-ink-400">{l.module} · {pub.length} files</span>
                      {l.status === "active" && <Badge tone="brand" dot>THIS WEEK</Badge>}
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {pub.map((r) => (
                        <div key={r.id} className="group flex items-center gap-3 rounded-xl border border-ink-200/70 bg-ink-50/60 p-3 transition hover:border-ink-300 hover:bg-white dark:border-ink-800 dark:bg-ink-950/50 dark:hover:border-ink-700">
                          {r.thumb ? (
                            <img src={r.thumb} alt="" className="h-10 w-14 shrink-0 rounded-md object-cover ring-1 ring-ink-200 dark:ring-ink-700" />
                          ) : (
                            <span className={cx("flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white", kindTone(r.kind) === "emerald" ? "bg-prac" : kindTone(r.kind) === "purple" ? "bg-papers" : "bg-theory")}>
                              <Download size={15} />
                            </span>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[13px] font-bold text-ink-800 dark:text-ink-100">{r.name}</p>
                            <p className="text-[10px] text-ink-400">{r.file} · {r.size} · {fmtDate(r.updated)}{r.source ? ` · ${r.source}` : ""}</p>
                          </div>
                          <Btn size="sm" variant="outline" icon={<Download size={12} />}
                            onClick={() => toast(`Download started — ${r.name}`, "info")}>
                            <span className="hidden sm:inline">Get</span>
                          </Btn>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                );
              })}
              <div className="flex items-center gap-2 rounded-xl bg-ink-50 px-4 py-3 text-[11px] text-ink-400 ring-1 ring-inset ring-ink-200/60 dark:bg-ink-950 dark:ring-ink-800">
                <LockKeyhole size={13} className="shrink-0" />
                Materials are released unit-by-unit by your tutor. Files marked private appear here automatically once shared in class.
              </div>
            </div>
          </div>
        </motion.div>
      ) : (
        <div>
          <SectionTitle>Visibility · {batch.name} — {resources.filter((r) => lessons.some((l) => l.id === r.lessonId) && r.isPublic).length} of {resources.filter((r) => lessons.some((l) => l.id === r.lessonId)).length} published</SectionTitle>
          <div className="space-y-2">
            {lessons.map((l) => {
              const rs = resources.filter((r) => r.lessonId === l.id);
              if (rs.length === 0) return null;
              return (
                <Card key={l.id} className="p-3.5">
                  <p className="mb-2 text-[12px] font-bold text-ink-700 dark:text-ink-200">{l.title}
                    <span className="ml-2 font-mono text-[10px] font-semibold text-ink-400">{rs.filter((r) => r.isPublic).length}/{rs.length} public</span>
                  </p>
                  <div className="space-y-1.5">
                    {rs.map((r) => (
                      <div key={r.id} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-ink-50 dark:hover:bg-ink-850">
                        <Badge tone={KIND_META[r.kind].tone}>{KIND_META[r.kind].label}</Badge>
                        <p className={cx("min-w-0 flex-1 truncate text-[12px] font-semibold", r.isPublic ? "text-ink-700 dark:text-ink-200" : "text-ink-400 line-through decoration-ink-300")}>{r.name}</p>
                        {r.isPublic ? <BadgeCheck size={14} className="text-emerald-500" /> : null}
                        <button
                          onClick={() => { togglePublic(r.id); toast(r.isPublic ? `Unpublished — ${r.name}` : `Published to students — ${r.name}`, r.isPublic ? "warn" : "ok"); }}
                          className={cx("flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-bold uppercase tracking-wide transition",
                            r.isPublic ? "bg-emerald-500/12 text-emerald-600 hover:bg-emerald-500/20 dark:text-emerald-400" : "bg-ink-100 text-ink-400 hover:bg-ink-200 dark:bg-ink-800 dark:text-ink-500")}
                        >
                          {r.isPublic ? <Eye size={11} /> : <EyeOff size={11} />} {r.isPublic ? "Public" : "Private"}
                        </button>
                      </div>
                    ))}
                  </div>
                </Card>
              );
            })}
            {resources.filter((r) => lessons.some((l) => l.id === r.lessonId)).length === 0 && (
              <Empty icon={<Globe size={26} />} title="No resources in this batch" hint="Upload notes and tutes from the Room Hub first." />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
