import React from "react";
import { Building2, ExternalLink, Home, MapPin, Video } from "lucide-react";
import { batchById, useStore, venueById, SCHEDULE, VENUES } from "../lib/store";
import { cx, todayIndex, WEEKDAYS, WEEKDAYS_SHORT } from "../lib/utils";
import { Badge, Btn, Card, SectionTitle } from "./ui";

export function Schedule() {
  const { go } = useStore();
  const today = todayIndex();

  return (
    <div className="space-y-6">
      <div className="overflow-x-auto pb-2">
        <div className="grid min-w-[880px] grid-cols-7 gap-2">
          {WEEKDAYS_SHORT.map((d, idx) => (
            <div key={d} className="space-y-2">
              <div className={cx(
                "flex items-center justify-between rounded-lg px-2.5 py-1.5",
                idx === today ? "bg-brand-600 text-white" : "bg-ink-100 text-ink-500 dark:bg-ink-800 dark:text-ink-400",
              )}>
                <span className="text-[11px] font-bold uppercase tracking-widest">{d}</span>
                {idx === today && <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-white" />}
              </div>
              {SCHEDULE.filter((s) => s.day === idx).sort((a, b) => a.start.localeCompare(b.start)).map((s) => {
                const b = batchById(s.batchId);
                const v = venueById(s.venueId);
                return (
                  <Card key={s.id} hover className={cx("border-l-4 p-3", b.level === "A/L" ? "border-l-brand-500" : "border-l-theory")}>
                    <p className="font-mono text-[11px] font-semibold tabular-nums text-ink-400">{s.start} – {s.end}</p>
                    <p className="mt-1 text-[13px] font-bold leading-snug text-ink-800 dark:text-ink-100">{b.name}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <Badge tone={v.type === "online" ? "blue" : v.type === "home" ? "amber" : "slate"}>
                        {v.type === "online" ? <Video size={10} /> : v.type === "home" ? <Home size={10} /> : <Building2 size={10} />}
                        {v.type === "online" ? v.platform : v.name}
                      </Badge>
                      <span className="text-[10px] text-ink-400">{v.area}</span>
                    </div>
                    {v.link && (
                      <a href={v.link} target="_blank" rel="noreferrer" className="mt-2 block">
                        <Btn size="sm" variant="soft" icon={<ExternalLink size={12} />} className="w-full">Open {v.platform} room</Btn>
                      </a>
                    )}
                  </Card>
                );
              })}
              {SCHEDULE.filter((s) => s.day === idx).length === 0 && (
                <div className="rounded-lg border border-dashed border-ink-200 py-4 text-center text-[10px] font-semibold uppercase tracking-widest text-ink-300 dark:border-ink-700 dark:text-ink-600">
                  —
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div>
        <SectionTitle>Institutes & Locations</SectionTitle>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {VENUES.map((v) => {
            const sessions = SCHEDULE.filter((s) => s.venueId === v.id);
            return (
              <Card key={v.id} hover className="p-4">
                <div className="flex items-start justify-between">
                  <span className={cx(
                    "flex h-9 w-9 items-center justify-center rounded-lg",
                    v.type === "online" ? "bg-blue-500/12 text-blue-600 dark:text-blue-300" :
                    v.type === "home" ? "bg-amber-500/14 text-amber-600 dark:text-amber-300" :
                    "bg-ink-100 text-ink-500 dark:bg-ink-800 dark:text-ink-300",
                  )}>
                    {v.type === "online" ? <Video size={16} /> : v.type === "home" ? <Home size={16} /> : <Building2 size={16} />}
                  </span>
                  <Badge tone={v.type === "online" ? "blue" : "slate"}>{sessions.length} slot{sessions.length !== 1 ? "s" : ""}/wk</Badge>
                </div>
                <p className="mt-3 text-sm font-bold text-ink-800 dark:text-ink-100">{v.name}</p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-400">
                  <MapPin size={11} /> {v.area}{v.platform ? ` · via ${v.platform}` : ""}
                </p>
                <div className="mt-3 flex flex-wrap gap-1">
                  {sessions.map((s) => (
                    <span key={s.id} className="rounded-md bg-ink-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-500 ring-1 ring-inset ring-ink-200/70 dark:bg-ink-800 dark:text-ink-300 dark:ring-ink-700">
                      {WEEKDAYS_SHORT[s.day]} {s.start}
                    </span>
                  ))}
                </div>
                {v.link && (
                  <a href={v.link} target="_blank" rel="noreferrer" className="mt-3 block">
                    <Btn size="sm" variant="outline" icon={<ExternalLink size={12} />} className="w-full">Copy-free join link</Btn>
                  </a>
                )}
              </Card>
            );
          })}
        </div>
      </div>

      <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
        <p className="text-[13px] text-ink-500 dark:text-ink-400">
          Need to move a session? Venue changes are reflected instantly in the <b>Room Hub</b> journal and the student <b>Shared Space</b>.
        </p>
        <Btn variant="soft" onClick={() => go("shared")}>Preview student view</Btn>
      </Card>
    </div>
  );
}
