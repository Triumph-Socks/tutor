import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Building2, Check, ChevronRight, Copy, Download, Eye, EyeOff, FileArchive, FileCode2,
  FileSpreadsheet, FileText, GraduationCap, Home, Mail, MessagesSquare, Presentation,
  ScrollText, ClipboardList, Video,
} from "lucide-react";
import { BATCHES, KIND_META, type Lesson, type ResKind, type Resource } from "../data/seed";
import { batchById, lessonsFor, useStore, venueById } from "../lib/store";
import { accessToken, cx, fmtDate, lkr, waLink, mailtoLink } from "../lib/utils";
import { Badge, Btn, Card, Modal, Seg, SectionTitle, type Tone } from "./ui";

const KIND_ICON: Record<ResKind, React.ReactNode> = {
  notes: <FileText size={14} />, tute: <ScrollText size={14} />, practical: <FileCode2 size={14} />,
  model: <ClipboardList size={14} />, past: <GraduationCap size={14} />,
};

const KIND_CHIP: Record<ResKind, string> = {
  notes: "text-theory bg-theory/10 ring-theory/25",
  tute: "text-theory bg-theory/10 ring-theory/25",
  practical: "text-prac bg-prac/10 ring-prac/25",
  model: "text-papers bg-papers/10 ring-papers/25",
  past: "text-papers bg-papers/10 ring-papers/25",
};

function buildMessage(lesson: Lesson, list: Resource[], token: string): string {
  const b = batchById(lesson.batchId);
  const lines = [
    `📘 *EduLanka ICT — ${b.tag}*`,
    `*${lesson.title}* · ${lesson.module}`,
    "",
    ...list.map((r, i) => `${i + 1}. ${r.name} (${r.file})`),
    "",
    `🔑 Access token: ${token}`,
    "Open the Shared Space and enter the token to download. — Mr. Wickramarachchi",
  ];
  return lines.join("\n");
}

export function RoomHub() {
  const store = useStore();
  const { batchId, setBatchId, lessonId, setLessonId, resources, togglePublic, toast, students, setPresentLesson } = store;
  const [tab, setTab] = useState<ResKind | "all">("all");
  const [shareTarget, setShareTarget] = useState<Resource | "unit" | null>(null);
  const [channel, setChannel] = useState<"wa" | "mail">("wa");
  const [msg, setMsg] = useState("");
  const [token, setToken] = useState("");
  const [zipping, setZipping] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const batch = batchById(batchId);
  const lessons = lessonsFor(batchId);
  const lesson = lessons.find((l) => l.id === lessonId) ?? lessons[0];
  const lessonRes = useMemo(() => resources.filter((r) => r.lessonId === lesson?.id), [resources, lesson]);
  const visible = tab === "all" ? lessonRes : lessonRes.filter((r) => r.kind === tab);

  useEffect(() => { setTab("all"); }, [lessonId, batchId]);

  const openShare = (target: Resource | "unit") => {
    const t = accessToken();
    setToken(t);
    setShareTarget(target);
    setChannel("wa");
    const list = target === "unit" ? lessonRes : [target];
    if (lesson) setMsg(buildMessage(lesson, list, t));
  };

  const startZip = () => {
    if (zipping !== null) return;
    setZipping(0);
    const iv = window.setInterval(() => {
      setZipping((z) => {
        if (z === null) return null;
        if (z >= 100) {
          window.clearInterval(iv);
          window.setTimeout(() => setZipping(null), 400);
          toast(`ZIP ready · ${lessonRes.length} files from “${lesson?.title}”`, "ok");
          return 100;
        }
        return z + 7 + Math.random() * 14;
      });
    }, 90);
  };

  const fileIcon = (file: string) =>
    file === "PDF" ? <FileText size={13} /> : file === "ZIP" ? <FileArchive size={13} /> :
    file === "XLSX" ? <FileSpreadsheet size={13} /> : <FileCode2 size={13} />;

  const counts = (k: ResKind) => lessonRes.filter((r) => r.kind === k).length;

  return (
    <div className="flex flex-col gap-5 lg:flex-row">
      {/* hierarchy rail */}
      <div className="w-full shrink-0 space-y-4 lg:w-[264px]">
        {(["A/L", "O/L"] as const).map((level) => (
          <div key={level}>
            <SectionTitle>
              {level === "A/L" ? "G.C.E. Advanced Level" : "G.C.E. Ordinary Level"}
            </SectionTitle>
            <div className="space-y-2">
              {BATCHES.filter((b) => b.level === level).map((b) => {
                const active = batchId === b.id;
                const enrolled = students.filter((s) => s.batchIds.includes(b.id)).length;
                return (
                  <div key={b.id}>
                    <button
                      onClick={() => { setBatchId(b.id); setLessonId(lessonsFor(b.id)[0]?.id ?? null); }}
                      className={cx(
                        "w-full rounded-xl border p-3 text-left transition-all duration-150",
                        active
                          ? "border-brand-500/50 bg-white shadow-md shadow-brand-600/8 ring-2 ring-brand-500/15 dark:bg-ink-900"
                          : "border-ink-200/80 bg-white/60 hover:border-ink-300 hover:bg-white dark:border-ink-800 dark:bg-ink-900/60 dark:hover:bg-ink-900",
                      )}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className={cx("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-display text-[10px] font-bold text-white", level === "A/L" ? "bg-brand-600" : "bg-theory")}>
                          {b.tag}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13px] font-bold text-ink-800 dark:text-ink-100">{b.name}</p>
                          <p className="text-[10px] text-ink-400">{b.grades} · {lkr(b.feeLKR)}/mo · {enrolled} students</p>
                        </div>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {b.venueIds.map((vid) => {
                          const v = venueById(vid);
                          return (
                            <span key={vid} className="inline-flex items-center gap-1 rounded-md bg-ink-50 px-1.5 py-0.5 text-[10px] font-semibold text-ink-500 ring-1 ring-inset ring-ink-200/70 dark:bg-ink-800 dark:text-ink-300 dark:ring-ink-700">
                              {v.type === "online" ? <Video size={9} /> : v.type === "home" ? <Home size={9} /> : <Building2 size={9} />}
                              {v.type === "online" ? v.platform : v.name.split(" ")[0]}
                            </span>
                          );
                        })}
                      </div>
                    </button>
                    {active && (
                      <motion.ul initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-1.5 space-y-0.5 overflow-hidden pl-2">
                        {lessons.map((l) => (
                          <li key={l.id}>
                            <button
                              onClick={() => setLessonId(l.id)}
                              className={cx(
                                "group flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12px] font-semibold transition",
                                lesson?.id === l.id ? "bg-brand-600/10 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300" : "text-ink-500 hover:bg-ink-100 hover:text-ink-800 dark:hover:bg-ink-800 dark:hover:text-ink-200",
                              )}
                            >
                              <span className={cx(
                                "h-1.5 w-1.5 shrink-0 rounded-full",
                                l.status === "done" ? "bg-emerald-500" : l.status === "active" ? "animate-pulse-dot bg-brand-500" : "bg-ink-300 dark:bg-ink-600",
                              )} />
                              <span className="min-w-0 flex-1 truncate">{l.title}</span>
                              <ChevronRight size={12} className="shrink-0 opacity-0 transition group-hover:opacity-100" />
                            </button>
                          </li>
                        ))}
                      </motion.ul>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* lesson workspace */}
      {lesson && (
        <div className="min-w-0 flex-1 space-y-4">
          <Card className="p-5">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-ink-400">
              <span className="text-brand-600 dark:text-brand-300">{batch.tag}</span>
              <ChevronRight size={11} /> <span>{lesson.module}</span>
              <ChevronRight size={11} /> <span>{lesson.weeks}</span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold leading-tight text-ink-900 dark:text-white">{lesson.title}</h2>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <Badge tone={lesson.kind === "theory" ? "blue" : lesson.kind === "practical" ? "emerald" : "purple"} dot>
                    {lesson.kind === "theory" ? "THEORY" : lesson.kind === "practical" ? "PRACTICAL" : "PAPERS"}
                  </Badge>
                  <Badge tone={lesson.status === "done" ? "emerald" : lesson.status === "active" ? "brand" : "slate"}>
                    {lesson.status === "done" ? "Completed" : lesson.status === "active" ? "In progress" : "Up next"}
                  </Badge>
                  <span className="text-[11px] text-ink-400">{lessonRes.length} resources · {lessonRes.filter((r) => r.isPublic).length} shared</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Btn variant="primary" icon={<Presentation size={14} />} onClick={() => setPresentLesson(lesson)}>Present</Btn>
                <Btn variant="soft" icon={<MessagesSquare size={14} />} onClick={() => openShare("unit")} disabled={lessonRes.length === 0}>
                  Share unit
                </Btn>
                <Btn variant="outline" icon={<Download size={14} />} onClick={startZip} disabled={lessonRes.length === 0}>
                  {zipping !== null ? `Bundling ${Math.min(100, Math.round(zipping))}%` : "ZIP all"}
                </Btn>
              </div>
            </div>
            {zipping !== null && (
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink-100 dark:bg-ink-800">
                <div className="h-full rounded-full bg-prac transition-all duration-150" style={{ width: `${Math.min(100, zipping)}%` }} />
              </div>
            )}
            {lesson.homework && (
              <p className="mt-3 rounded-lg bg-amber-500/10 px-3 py-2 text-[12px] font-medium text-amber-800 ring-1 ring-inset ring-amber-500/20 dark:text-amber-300">
                📌 Homework — {lesson.homework}
              </p>
            )}
          </Card>

          {/* tabs */}
          <div className="flex flex-wrap gap-1.5">
            {([["all", `All · ${lessonRes.length}`]] as Array<[ResKind | "all", string]>)
              .concat((Object.keys(KIND_META) as ResKind[]).map((k) => [k, `${KIND_META[k].label}s · ${counts(k)}`]))
              .map(([k, label]) => (
                <button
                  key={k}
                  onClick={() => setTab(k)}
                  className={cx(
                    "rounded-lg px-3 py-1.5 text-[12px] font-bold transition-all",
                    tab === k
                      ? "bg-ink-900 text-white shadow-sm dark:bg-ink-100 dark:text-ink-900"
                      : "bg-white text-ink-500 ring-1 ring-inset ring-ink-200/80 hover:text-ink-800 dark:bg-ink-900 dark:text-ink-400 dark:ring-ink-700 dark:hover:text-ink-200",
                  )}
                >
                  {label}
                </button>
              ))}
          </div>

          {/* resources */}
          <div className="space-y-2">
            {visible.map((r, i) => (
              <motion.div key={r.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.03, 0.25) }}>
                <Card hover className="flex items-center gap-3 p-3.5">
                  <span className={cx("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset", KIND_CHIP[r.kind])}>
                    {r.thumb ? <img src={r.thumb} alt="" className="h-full w-full rounded-lg object-cover" /> : KIND_ICON[r.kind]}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-bold text-ink-800 dark:text-ink-100">{r.name}</p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-ink-400">
                      <span className="inline-flex items-center gap-1">{fileIcon(r.file)} {r.file}</span>
                      <span>{r.size}</span>
                      <span>· updated {fmtDate(r.updated)}</span>
                      {r.source && <span className="font-semibold text-papers">· {r.source}</span>}
                    </p>
                  </div>
                  <Badge tone={KIND_META[r.kind].tone as Tone}>{KIND_META[r.kind].label}</Badge>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      onClick={() => { togglePublic(r.id); toast(r.isPublic ? `Hidden from shared space — ${r.name}` : `Published to shared space — ${r.name}`, r.isPublic ? "warn" : "ok"); }}
                      className={cx("rounded-md p-1.5 transition", r.isPublic ? "text-emerald-500 hover:bg-emerald-500/10" : "text-ink-300 hover:bg-ink-100 dark:text-ink-600 dark:hover:bg-ink-800")}
                      title={r.isPublic ? "Visible to students" : "Hidden from students"}
                    >
                      {r.isPublic ? <Eye size={15} /> : <EyeOff size={15} />}
                    </button>
                    <button onClick={() => openShare(r)} className="rounded-md p-1.5 text-ink-400 transition hover:bg-ink-100 hover:text-brand-600 dark:hover:bg-ink-800 dark:hover:text-brand-300" title="Share">
                      <MessagesSquare size={15} />
                    </button>
                    <button onClick={() => toast(`Downloading ${r.name} · ${r.size}`, "info")} className="rounded-md p-1.5 text-ink-400 transition hover:bg-ink-100 hover:text-theory dark:hover:bg-ink-800" title="Download">
                      <Download size={15} />
                    </button>
                  </div>
                </Card>
              </motion.div>
            ))}
            {visible.length === 0 && (
              <Card className="p-8 text-center text-sm text-ink-400">No {tab !== "all" ? KIND_META[tab as ResKind].label.toLowerCase() + " files" : "resources"} in this unit yet.</Card>
            )}
          </div>
        </div>
      )}

      {/* share modal */}
      <Modal open={shareTarget !== null} onClose={() => setShareTarget(null)} title={shareTarget === "unit" ? "Share entire unit" : "Share resource"} wide>
        <div className="space-y-4">
          <Seg
            value={channel}
            onChange={setChannel}
            options={[
              { value: "wa", label: <span className="flex items-center gap-1.5"><MessagesSquare size={13} /> WhatsApp</span> },
              { value: "mail", label: <span className="flex items-center gap-1.5"><Mail size={13} /> Email</span> },
            ]}
          />
          <div>
            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-ink-400">Message preview · token {token}</p>
            <textarea
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              rows={8}
              className="w-full rounded-lg border border-ink-200 bg-ink-50 p-3 font-mono text-[12px] leading-relaxed text-ink-700 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-ink-700 dark:bg-ink-950 dark:text-ink-200"
            />
          </div>

          {channel === "wa" && (
            <div>
              <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-ink-400">Send to</p>
              <div className="flex flex-wrap gap-1.5">
                <a href={waLink(msg)} target="_blank" rel="noreferrer">
                  <Btn size="sm" variant="soft">👥 {batch.tag} Class Group</Btn>
                </a>
                <a href={waLink(msg)} target="_blank" rel="noreferrer">
                  <Btn size="sm" variant="soft">👨‍👩‍👧 {batch.tag} Parents Group</Btn>
                </a>
              </div>
              <div className="mt-3 max-h-40 space-y-1 overflow-y-auto rounded-lg border border-ink-100 p-2 dark:border-ink-800">
                {students.filter((s) => s.batchIds.includes(batch.id)).map((s) => (
                  <div key={s.id} className="flex items-center justify-between rounded-md px-2 py-1.5 hover:bg-ink-50 dark:hover:bg-ink-800">
                    <div className="min-w-0">
                      <p className="truncate text-[12px] font-bold text-ink-700 dark:text-ink-200">{s.name}</p>
                      <p className="text-[10px] text-ink-400">{s.parentName} · +{s.parentPhone}</p>
                    </div>
                    <a href={waLink(msg, s.parentPhone)} target="_blank" rel="noreferrer">
                      <Btn size="sm" variant="outline" icon={<MessagesSquare size={11} />}>Send</Btn>
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-2 border-t border-ink-100 pt-3 dark:border-ink-800">
            <Btn
              variant="ghost"
              icon={copied ? <Check size={14} /> : <Copy size={14} />}
              onClick={() => { navigator.clipboard?.writeText(msg).catch(() => undefined); setCopied(true); setTimeout(() => setCopied(false), 1500); toast("Message copied to clipboard", "info"); }}
            >
              {copied ? "Copied" : "Copy"}
            </Btn>
            {channel === "wa" ? (
              <a href={waLink(msg)} target="_blank" rel="noreferrer">
                <Btn variant="primary" icon={<MessagesSquare size={14} />}>Open WhatsApp</Btn>
              </a>
            ) : (
              <a href={mailtoLink(`EduLanka ICT · ${lesson?.title}`, msg)} target="_blank" rel="noreferrer">
                <Btn variant="primary" icon={<Mail size={14} />}>Open email draft</Btn>
              </a>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
