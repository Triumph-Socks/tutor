import React, { useMemo, useState } from "react";
import { BadgeCheck, ChevronLeft, ChevronRight, Download, FileCheck2, MessagesSquare, TrendingUp, Upload, Wallet } from "lucide-react";
import type { FeeStatus } from "../data/seed";
import { batchById, useStore } from "../lib/store";
import { currentYM, downloadText, lkr, monthLabel, shiftYM, todayISO, waLink } from "../lib/utils";
import { Avatar, Badge, Bar, Btn, Card, SectionTitle, Seg } from "./ui";

export function Fees() {
  const store = useStore();
  const { students, ledger, updateLedger, toast } = store;
  const [ym, setYm] = useState(currentYM());

  const rows = useMemo(() => students.map((s) => {
    const due = s.batchIds.reduce((x, b) => x + batchById(b).feeLKR, 0);
    const entry = ledger[s.id] ?? { status: "outstanding" as FeeStatus, paid: 0 };
    return { s, due, entry };
  }), [students, ledger]);

  const expected = rows.reduce((x, r) => x + r.due, 0);
  const collected = rows.reduce((x, r) => x + Math.min(r.due, r.entry.paid), 0);
  const outstanding = expected - collected;
  const paidCount = rows.filter((r) => r.entry.status === "paid").length;
  const partialCount = rows.filter((r) => r.entry.status === "partial").length;
  const dueCount = rows.filter((r) => r.entry.status === "outstanding").length;

  const setPaid = (studentId: string, val: number, due: number) => {
    const paid = Math.max(0, Math.round(val));
    const status: FeeStatus = paid <= 0 ? "outstanding" : paid >= due ? "paid" : "partial";
    updateLedger(studentId, { paid, status, date: paid > 0 ? todayISO() : undefined });
    if (status === "paid") toast(`Payment recorded — ${lkr(paid)} · fully settled`, "ok");
  };

  const remind = (studentId: string) => {
    const r = rows.find((x) => x.s.id === studentId);
    if (!r) return;
    const balance = r.due - r.entry.paid;
    return waLink(
      `Dear ${r.s.parentName}, a gentle reminder from EduLanka ICT: the ${monthLabel(ym)} tuition for ${r.s.name} (${r.s.batchIds.map((b) => batchById(b).tag).join(" + ")}) has a balance of ${lkr(balance)}. Bank: Commercial Bank · A/C 8001-2345-6789. Kindly share the deposit slip. Thank you!`,
      r.s.parentPhone,
    );
  };

  const exportCSV = () => {
    const head = "Student,School,Grade,Batches,Due LKR,Paid LKR,Balance LKR,Status,Method,Date";
    const lines = rows.map((r) => [
      r.s.name, `"${r.s.school}"`, r.s.grade, r.s.batchIds.map((b) => batchById(b).tag).join("+"),
      r.due, r.entry.paid, Math.max(0, r.due - r.entry.paid), r.entry.status, r.entry.method ?? "", r.entry.date ?? "",
    ].join(","));
    downloadText(`edulanka-fees-${ym}.csv`, [head, ...lines].join("\n"), "text/csv");
    toast(`Ledger exported · edulanka-fees-${ym}.csv`, "ok");
  };

  return (
    <div className="space-y-5">
      {/* month nav + summary */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1 rounded-xl border border-ink-200/80 bg-white p-1 dark:border-ink-800 dark:bg-ink-900">
          <button onClick={() => setYm(shiftYM(ym, -1))} className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800" aria-label="Previous month"><ChevronLeft size={15} /></button>
          <span className="min-w-[150px] text-center font-display text-sm font-bold text-ink-800 dark:text-white">{monthLabel(ym)}</span>
          <button onClick={() => setYm(shiftYM(ym, 1))} className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800" aria-label="Next month"><ChevronRight size={15} /></button>
        </div>
        <div className="ml-auto">
          <Btn variant="outline" icon={<Download size={14} />} onClick={exportCSV}>Export CSV</Btn>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-wider text-ink-400">Expected</p>
            <Wallet size={15} className="text-ink-400" />
          </div>
          <p className="mt-2 font-display text-xl font-bold tabular-nums text-ink-900 dark:text-white">{lkr(expected)}</p>
          <p className="mt-1 text-[10px] text-ink-400">{rows.length} enrolled students</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-wider text-ink-400">Collected</p>
            <TrendingUp size={15} className="text-emerald-500" />
          </div>
          <p className="mt-2 font-display text-xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">{lkr(collected)}</p>
          <Bar value={(collected / Math.max(1, expected)) * 100} tone="emerald" className="mt-2" />
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-wider text-ink-400">Outstanding</p>
            <span className="h-2 w-2 animate-pulse-dot rounded-full bg-amber-500" />
          </div>
          <p className="mt-2 font-display text-xl font-bold tabular-nums text-amber-600 dark:text-amber-400">{lkr(outstanding)}</p>
          <p className="mt-1 text-[10px] text-ink-400">{dueCount} unpaid · {partialCount} partial</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-wider text-ink-400">Settled</p>
            <BadgeCheck size={15} className="text-emerald-500" />
          </div>
          <p className="mt-2 font-display text-xl font-bold text-ink-900 dark:text-white">{paidCount}<span className="text-sm text-ink-400">/{rows.length}</span></p>
          <Bar value={(paidCount / Math.max(1, rows.length)) * 100} tone="brand" className="mt-2" />
        </Card>
      </div>

      {/* ledger table */}
      <div>
        <SectionTitle>Ledger · {monthLabel(ym)} · amounts in LKR</SectionTitle>
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead>
                <tr className="border-b border-ink-100 text-[10px] font-bold uppercase tracking-[0.14em] text-ink-400 dark:border-ink-800">
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Batches</th>
                  <th className="px-4 py-3 text-right">Due</th>
                  <th className="px-4 py-3 text-right">Paid</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Method / slip</th>
                  <th className="px-4 py-3 text-right">Reminder</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100 dark:divide-ink-800">
                {rows.map(({ s, due, entry }) => (
                  <tr key={s.id} className="transition-colors hover:bg-ink-50 dark:hover:bg-ink-850">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={s.name} hue={s.hue} size={32} />
                        <div>
                          <p className="text-[13px] font-bold text-ink-800 dark:text-ink-100">{s.name}</p>
                          <p className="text-[10px] text-ink-400">{s.parentName} · +{s.parentPhone}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {s.batchIds.map((b) => (
                          <span key={b} className="rounded-md bg-ink-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-ink-500 ring-1 ring-inset ring-ink-200/70 dark:bg-ink-800 dark:text-ink-300 dark:ring-ink-700">
                            {batchById(b).tag} · {lkr(batchById(b).feeLKR)}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[13px] font-bold tabular-nums text-ink-700 dark:text-ink-200">{lkr(due)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1 rounded-lg border border-ink-200 bg-white px-2 py-1 focus-within:border-brand-500 dark:border-ink-700 dark:bg-ink-950">
                        <span className="text-[10px] font-bold text-ink-400">Rs</span>
                        <input
                          type="number" min={0} step={100}
                          value={entry.paid || ""}
                          placeholder="0"
                          onChange={(e) => setPaid(s.id, Number(e.target.value), due)}
                          className="w-16 bg-transparent text-right font-mono text-[13px] font-bold tabular-nums text-ink-800 outline-none dark:text-white"
                          aria-label={`Paid amount for ${s.name}`}
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Seg
                        size="sm"
                        value={entry.status}
                        onChange={(v) => {
                          updateLedger(s.id, { status: v, date: v === "paid" ? todayISO() : entry.date, paid: v === "paid" ? due : v === "outstanding" ? 0 : entry.paid });
                          toast(`${s.name.split(" ")[0]} → ${v.toUpperCase()}`, v === "paid" ? "ok" : "info");
                        }}
                        options={[
                          { value: "paid", label: <span className="text-emerald-600 dark:text-emerald-400">Paid</span> },
                          { value: "partial", label: <span className="text-amber-600 dark:text-amber-400">Partial</span> },
                          { value: "outstanding", label: <span className="text-red-600 dark:text-red-400">Due</span> },
                        ]}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <select
                          value={entry.method ?? ""}
                          onChange={(e) => updateLedger(s.id, { method: e.target.value as "Cash" | "Bank transfer" | "Online pay" })}
                          className="h-7 rounded-md border border-ink-200 bg-white px-1.5 text-[11px] font-semibold text-ink-500 outline-none dark:border-ink-700 dark:bg-ink-950 dark:text-ink-300"
                          aria-label="Payment method"
                        >
                          <option value="">—</option>
                          <option>Cash</option>
                          <option>Bank transfer</option>
                          <option>Online pay</option>
                        </select>
                        {entry.slip ? (
                          <Badge tone="emerald"><FileCheck2 size={10} /> Slip ✓</Badge>
                        ) : (
                          <label className="cursor-pointer">
                            <span className="inline-flex items-center gap-1 rounded-md bg-ink-100 px-2 py-1 text-[10px] font-bold text-ink-500 transition hover:bg-ink-200 dark:bg-ink-800 dark:text-ink-300 dark:hover:bg-ink-700">
                              <Upload size={10} /> Slip
                            </span>
                            <input type="file" accept="image/*,.pdf" className="hidden" onChange={(e) => {
                              if (e.target.files?.length) { updateLedger(s.id, { slip: true }); toast(`Deposit slip uploaded for ${s.name.split(" ")[0]} — queued for verification`, "info"); }
                              e.target.value = "";
                            }} />
                          </label>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {entry.status !== "paid" ? (
                        <a href={remind(s.id)} target="_blank" rel="noreferrer">
                          <Btn size="sm" variant="soft" icon={<MessagesSquare size={12} />} className="text-amber-700 dark:text-amber-400">WhatsApp</Btn>
                        </a>
                      ) : (
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-500">Settled</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <p className="mt-2 text-[11px] text-ink-400">
          Tip: typing a paid amount auto-derives the status — full amount → <b className="text-emerald-600 dark:text-emerald-400">Paid</b>, partial → <b className="text-amber-600 dark:text-amber-400">Partial</b>. Reminders open WhatsApp with the balance and bank details pre-filled.
        </p>
      </div>
    </div>
  );
}
