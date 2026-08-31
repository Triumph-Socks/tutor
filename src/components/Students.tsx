import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CalendarCheck2, MessagesSquare, PhoneCall, Search, Trash2, UserPlus, UsersRound, X } from "lucide-react";
import { BATCHES } from "../data/seed";
import { batchById, useStore } from "../lib/store";
import { cx, lkr, todayISO, waLink } from "../lib/utils";
import { Avatar, Badge, Btn, Card, Modal, SectionTitle } from "./ui";

export function Students() {
  const store = useStore();
  const { students, ledger, attendance, toggleAttendance, markAllAttendance, addStudent, removeStudent, focusStudent, setFocusStudent, toast } = store;
  const [query, setQuery] = useState("");
  const [batchFilter, setBatchFilter] = useState<string>("all");
  const [showAttend, setShowAttend] = useState(false);
  const [attDate, setAttDate] = useState(todayISO());
  const [attBatch, setAttBatch] = useState("al26");
  const [addOpen, setAddOpen] = useState(false);

  useEffect(() => {
    if (focusStudent) { setQuery(focusStudent); setShowAttend(false); }
  }, [focusStudent]);

  const filtered = useMemo(
    () => students.filter((s) => {
      const q = query.trim().toLowerCase();
      const okQ = !q || s.name.toLowerCase().includes(q) || s.school.toLowerCase().includes(q);
      const okB = batchFilter === "all" || s.batchIds.includes(batchFilter);
      return okQ && okB;
    }),
    [students, query, batchFilter],
  );

  const batchStudents = students.filter((s) => s.batchIds.includes(attBatch));
  const present = (sid: string) => Boolean(attendance[`${attDate}|${attBatch}|${sid}`]);
  const presentCount = batchStudents.filter((s) => present(s.id)).length;

  const [form, setForm] = useState({ name: "", school: "", grade: 11, parentName: "", parentPhone: "", batchIds: ["ol26"] });
  const submit = () => {
    if (!form.name.trim() || !form.parentPhone.trim()) { toast("Name and parent WhatsApp number are required", "warn"); return; }
    addStudent({
      name: form.name.trim(), school: form.school.trim() || "—", grade: form.grade, medium: "English",
      parentName: form.parentName.trim() || "Parent", parentPhone: form.parentPhone.replace(/\D/g, ""), batchIds: form.batchIds.length ? form.batchIds : ["ol26"],
    });
    setForm({ name: "", school: "", grade: 11, parentName: "", parentPhone: "", batchIds: ["ol26"] });
    setAddOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            value={query}
            onChange={(e) => { setQuery(e.target.value); if (focusStudent) setFocusStudent(null); }}
            placeholder="Search name or school…"
            className="h-9 w-full rounded-lg border border-ink-200 bg-white pl-9 pr-8 text-[13px] outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-ink-700 dark:bg-ink-900 dark:text-white"
          />
          {query && (
            <button onClick={() => { setQuery(""); setFocusStudent(null); }} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-300 hover:text-ink-600" aria-label="Clear search">
              <X size={13} />
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button onClick={() => setBatchFilter("all")}
            className={cx("rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition", batchFilter === "all" ? "bg-ink-900 text-white dark:bg-ink-100 dark:text-ink-900" : "bg-white text-ink-500 ring-1 ring-inset ring-ink-200/80 dark:bg-ink-900 dark:ring-ink-700")}>
            All
          </button>
          {BATCHES.map((b) => (
            <button key={b.id} onClick={() => setBatchFilter(b.id)}
              className={cx("rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition", batchFilter === b.id ? "bg-ink-900 text-white dark:bg-ink-100 dark:text-ink-900" : "bg-white text-ink-500 ring-1 ring-inset ring-ink-200/80 hover:text-ink-800 dark:bg-ink-900 dark:text-ink-400 dark:ring-ink-700")}>
              {b.tag}
            </button>
          ))}
        </div>
        <div className="ml-auto flex gap-2">
          <Btn variant={showAttend ? "dark" : "outline"} icon={<CalendarCheck2 size={14} />} onClick={() => setShowAttend((v) => !v)}>
            Attendance
          </Btn>
          <Btn variant="primary" icon={<UserPlus size={14} />} onClick={() => setAddOpen(true)}>Add student</Btn>
        </div>
      </div>

      {/* attendance panel */}
      {showAttend && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="overflow-hidden">
          <Card className="p-4">
            <div className="flex flex-wrap items-center gap-3">
              <SectionTitle>Mark attendance</SectionTitle>
              <input type="date" value={attDate} onChange={(e) => setAttDate(e.target.value)}
                className="h-8 rounded-lg border border-ink-200 bg-white px-2.5 text-[12px] font-semibold outline-none focus:border-brand-500 dark:border-ink-700 dark:bg-ink-950 dark:text-white" />
              <select value={attBatch} onChange={(e) => setAttBatch(e.target.value)}
                className="h-8 rounded-lg border border-ink-200 bg-white px-2.5 text-[12px] font-semibold outline-none dark:border-ink-700 dark:bg-ink-950 dark:text-white">
                {BATCHES.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
              <div className="ml-auto flex items-center gap-2">
                <Badge tone="emerald" dot>{presentCount}/{batchStudents.length} present</Badge>
                <Btn size="sm" variant="soft" onClick={() => { markAllAttendance(attDate, attBatch, batchStudents.map((s) => s.id), true); toast("All marked present", "ok"); }}>Mark all</Btn>
                <Btn size="sm" variant="ghost" onClick={() => { markAllAttendance(attDate, attBatch, batchStudents.map((s) => s.id), false); toast("Attendance cleared", "warn"); }}>Clear</Btn>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
              {batchStudents.map((s) => {
                const on = present(s.id);
                return (
                  <button key={s.id} onClick={() => toggleAttendance(attDate, attBatch, s.id)}
                    className={cx("flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all",
                      on ? "border-emerald-500/50 bg-emerald-500/10 ring-1 ring-emerald-500/25" : "border-ink-200/80 bg-white hover:border-ink-300 dark:border-ink-700 dark:bg-ink-900")}>
                    <Avatar name={s.name} hue={s.hue} size={30} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12px] font-bold text-ink-800 dark:text-ink-100">{s.name.split(" ")[0]}</span>
                      <span className={cx("text-[10px] font-bold", on ? "text-emerald-600 dark:text-emerald-400" : "text-ink-300 dark:text-ink-600")}>{on ? "PRESENT" : "ABSENT"}</span>
                    </span>
                  </button>
                );
              })}
              {batchStudents.length === 0 && <p className="col-span-full py-3 text-center text-xs text-ink-400">No students in this batch yet.</p>}
            </div>
            <p className="mt-2 text-[10px] text-ink-400">Attendance is stored offline-first and syncs automatically when you reconnect.</p>
          </Card>
        </motion.div>
      )}

      {/* registry table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left">
            <thead>
              <tr className="border-b border-ink-100 text-[10px] font-bold uppercase tracking-[0.14em] text-ink-400 dark:border-ink-800">
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Grade</th>
                <th className="px-4 py-3">Batches</th>
                <th className="px-4 py-3">Parent WhatsApp</th>
                <th className="px-4 py-3">Fee</th>
                <th className="px-4 py-3">Att.</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100 dark:divide-ink-800">
              {filtered.map((s, i) => {
                const entry = ledger[s.id];
                const due = s.batchIds.reduce((x, b) => x + batchById(b).feeLKR, 0);
                const marks = Object.keys(attendance).filter((k) => k.endsWith(`|${s.id}`) && attendance[k]).length;
                return (
                  <motion.tr key={s.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: Math.min(i * 0.03, 0.3) }}
                    className={cx("group transition-colors hover:bg-ink-50 dark:hover:bg-ink-850", focusStudent === s.name && "bg-brand-500/6 ring-1 ring-inset ring-brand-500/30")}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={s.name} hue={s.hue} size={34} />
                        <div className="min-w-0">
                          <p className="text-[13px] font-bold text-ink-800 dark:text-ink-100">{s.name}</p>
                          <p className="truncate text-[11px] text-ink-400">{s.school}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={s.grade >= 12 ? "brand" : "blue"}>G{s.grade}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {s.batchIds.map((b) => (
                          <span key={b} className="rounded-md bg-ink-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-ink-500 ring-1 ring-inset ring-ink-200/70 dark:bg-ink-800 dark:text-ink-300 dark:ring-ink-700">
                            {batchById(b).tag}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-[12px] font-semibold text-ink-600 dark:text-ink-300">{s.parentName}</p>
                      <p className="font-mono text-[11px] text-ink-400">+{s.parentPhone}</p>
                    </td>
                    <td className="px-4 py-3">
                      {entry?.status === "paid" ? <Badge tone="emerald" dot>PAID</Badge>
                        : entry?.status === "partial" ? <Badge tone="amber" dot>PARTIAL</Badge>
                        : <Badge tone="red" dot>{lkr(due)} DUE</Badge>}
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1 text-[12px] font-bold text-ink-500"><UsersRound size={12} className="text-ink-300" /> {marks}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1 opacity-60 transition group-hover:opacity-100">
                        <a href={waLink(`Hello ${s.parentName}, this is ${"Mr. Wickramarachchi"} from EduLanka ICT regarding ${s.name}.`, s.parentPhone)} target="_blank" rel="noreferrer"
                          className="rounded-md p-1.5 text-ink-400 transition hover:bg-emerald-500/10 hover:text-emerald-600" title="WhatsApp parent">
                          <MessagesSquare size={15} />
                        </a>
                        <a href={`tel:+${s.parentPhone}`} className="rounded-md p-1.5 text-ink-400 transition hover:bg-blue-500/10 hover:text-blue-600" title="Call parent">
                          <PhoneCall size={15} />
                        </a>
                        <button onClick={() => removeStudent(s.id)} className="rounded-md p-1.5 text-ink-400 transition hover:bg-red-500/10 hover:text-red-600" title="Remove">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="p-8 text-center text-sm text-ink-400">No students match “{query}”.</div>
        )}
      </Card>

      {/* add student modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Enrol a new student">
        <div className="space-y-3">
          <Field label="Student name *">
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Sandali Herath" className={INPUT} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="School">
              <input value={form.school} onChange={(e) => setForm({ ...form, school: e.target.value })} placeholder="e.g. Royal College" className={INPUT} />
            </Field>
            <Field label="Grade">
              <select value={form.grade} onChange={(e) => setForm({ ...form, grade: Number(e.target.value) })} className={INPUT}>
                {[6, 7, 8, 9, 10, 11, 12, 13].map((g) => <option key={g} value={g}>Grade {g}</option>)}
              </select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Parent name">
              <input value={form.parentName} onChange={(e) => setForm({ ...form, parentName: e.target.value })} placeholder="e.g. Mrs. Herath" className={INPUT} />
            </Field>
            <Field label="Parent WhatsApp *">
              <input value={form.parentPhone} onChange={(e) => setForm({ ...form, parentPhone: e.target.value })} placeholder="947XXXXXXXX" className={INPUT} />
            </Field>
          </div>
          <Field label="Assign batches">
            <div className="flex flex-wrap gap-1.5">
              {BATCHES.map((b) => {
                const on = form.batchIds.includes(b.id);
                return (
                  <button key={b.id} onClick={() => setForm({ ...form, batchIds: on ? form.batchIds.filter((x) => x !== b.id) : [...form.batchIds, b.id] })}
                    className={cx("rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition", on ? "bg-brand-600 text-white" : "bg-ink-100 text-ink-500 hover:bg-ink-200 dark:bg-ink-800 dark:text-ink-400")}>
                    {b.tag} · {lkr(b.feeLKR)}
                  </button>
                );
              })}
            </div>
          </Field>
          <p className="text-[11px] text-ink-400">Medium: English · a ledger entry is created automatically with outstanding status.</p>
          <div className="flex justify-end gap-2 pt-1">
            <Btn variant="ghost" onClick={() => setAddOpen(false)}>Cancel</Btn>
            <Btn variant="primary" icon={<UserPlus size={14} />} onClick={submit}>Enrol student</Btn>
          </div>
        </div>
      </Modal>
    </div>
  );
}

const INPUT = "h-9 w-full rounded-lg border border-ink-200 bg-ink-50 px-3 text-[13px] outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-ink-700 dark:bg-ink-950 dark:text-white";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-ink-400">{label}</span>
      {children}
    </label>
  );
}
