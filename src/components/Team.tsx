import React from "react";
import { CalendarCheck2, FileCheck2, KeyRound, Upload, UserPlus, Wallet } from "lucide-react";
import type { Coworker } from "../data/seed";
import { useStore } from "../lib/store";
import { timeAgo } from "../lib/utils";
import { Avatar, Badge, Btn, Card, SectionTitle, Switch } from "./ui";

const PERM_META: Array<{ key: keyof Coworker["perms"]; label: string; hint: string; icon: React.ReactNode }> = [
  { key: "attendance", label: "Mark attendance", hint: "Any batch, any session", icon: <CalendarCheck2 size={13} /> },
  { key: "slips", label: "Verify deposit slips", hint: "Approve bank slip uploads", icon: <FileCheck2 size={13} /> },
  { key: "uploads", label: "Upload weekly tutes", hint: "Publish to shared space", icon: <Upload size={13} /> },
  { key: "fees", label: "Edit fee ledger", hint: "Record & adjust payments", icon: <Wallet size={13} /> },
];

export function Team() {
  const { coworkers, togglePerm, toast } = useStore();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-xl text-[13px] text-ink-500 dark:text-ink-400">
          Granular assistant access — permissions apply instantly across the registry, ledger and shared space. Every action is stamped with the co-worker's name.
        </p>
        <Btn variant="primary" icon={<UserPlus size={14} />} onClick={() => toast("Invite sent — assistant will receive an access email", "info")}>
          Invite assistant
        </Btn>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {coworkers.map((c, i) => (
          <Card key={c.id} hover className="flex flex-col p-5" >
            <div className="flex items-start gap-3">
              <Avatar name={c.name} hue={c.hue} size={44} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-ink-800 dark:text-ink-100">{c.name}</p>
                <p className="text-[11px] font-semibold text-brand-600 dark:text-brand-300">{c.role}</p>
                <p className="mt-0.5 text-[11px] text-ink-400">{c.scope}</p>
              </div>
              <Badge tone={Object.values(c.perms).some(Boolean) ? "emerald" : "slate"} dot>
                {Object.values(c.perms).filter(Boolean).length}/4
              </Badge>
            </div>
            <div className="mt-4 flex-1 space-y-2.5">
              {PERM_META.map((p) => (
                <div key={p.key} className="flex items-center gap-2.5 rounded-lg border border-ink-100 px-3 py-2 dark:border-ink-800">
                  <span className="text-ink-400">{p.icon}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] font-bold text-ink-700 dark:text-ink-200">{p.label}</p>
                    <p className="text-[10px] text-ink-400">{p.hint}</p>
                  </div>
                  <Switch on={c.perms[p.key]} onChange={() => { togglePerm(c.id, p.key); toast(`${c.name.split(" ")[0]} · ${p.label} ${c.perms[p.key] ? "revoked" : "granted"}`, c.perms[p.key] ? "warn" : "ok"); }} label={p.label} />
                </div>
              ))}
            </div>
            <p className="mt-3 flex items-center gap-1.5 border-t border-ink-100 pt-3 text-[10px] font-semibold text-ink-400 dark:border-ink-800">
              <KeyRound size={11} /> Last active {timeAgo(c.lastActive)} · 2FA enabled
            </p>
          </Card>
        ))}
      </div>

      <div>
        <SectionTitle>Access policy</SectionTitle>
        <Card className="grid gap-4 p-5 sm:grid-cols-3">
          <div>
            <p className="text-[12px] font-bold text-ink-700 dark:text-ink-200">Least privilege</p>
            <p className="mt-1 text-[12px] leading-relaxed text-ink-400">Assistants only see the batches they are scoped to. Fee amounts stay masked unless ledger access is granted.</p>
          </div>
          <div>
            <p className="text-[12px] font-bold text-ink-700 dark:text-ink-200">Audit trail</p>
            <p className="mt-1 text-[12px] leading-relaxed text-ink-400">Slip verifications and ledger edits are logged with name + timestamp — visible on the dashboard activity feed.</p>
          </div>
          <div>
            <p className="text-[12px] font-bold text-ink-700 dark:text-ink-200">Offline safe</p>
            <p className="mt-1 text-[12px] leading-relaxed text-ink-400">Attendance marked offline at Sakya or Syzygy queues locally and syncs when the centre reconnects.</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
