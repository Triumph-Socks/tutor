import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, FileText, GraduationCap, LogOut, Shrink } from "lucide-react";
import { KIND_META, TUTOR, type Lesson, type Resource } from "../data/seed";
import { batchById, useStore } from "../lib/store";
import { cx, lkr } from "../lib/utils";
import { Badge } from "./ui";
import { CodePlayground } from "./CodePlayground";

interface Slide {
  id: string;
  chrome: "title" | "list" | "resources" | "code" | "end";
  kicker?: string;
  title: string;
  bullets?: string[];
  resources?: Resource[];
}

function buildSlides(lesson: Lesson, resources: Resource[]): Slide[] {
  const batch = batchById(lesson.batchId);
  const slides: Slide[] = [
    {
      id: "title", chrome: "title", kicker: `${batch.name} · ${lesson.module}`,
      title: lesson.title,
      bullets: [`${lesson.weeks}`, TUTOR.name, `${TUTOR.subject} · ${TUTOR.tagline}`, `Monthly tuition ${lkr(batch.feeLKR)}`],
    },
  ];
  const pts = lesson.points;
  for (let i = 0; i < pts.length; i += 3) {
    slides.push({
      id: `pts-${i}`, chrome: "list",
      kicker: `Key ideas · ${Math.floor(i / 3) + 1}/${Math.ceil(pts.length / 3)}`,
      title: lesson.title, bullets: pts.slice(i, i + 3),
    });
  }
  if (resources.length > 0) {
    slides.push({ id: "res", chrome: "resources", kicker: "Resource pack · shared with students", title: "Today's materials", resources });
  }
  if (lesson.kind === "practical" || /python|sql|html|programming/i.test(lesson.title + lesson.module)) {
    slides.push({ id: "code", chrome: "code", kicker: "Live demonstration", title: "Code playground — try it live" });
  }
  slides.push({
    id: "end", chrome: "end", kicker: "Wrap up",
    title: lesson.homework ? "Homework" : "Summary",
    bullets: [
      lesson.homework ?? "Revise today's key ideas from the shared space.",
      "Resources stay available in the EduLanka Shared Space with your access token.",
      "Questions → class WhatsApp group before the next session.",
    ],
  });
  return slides;
}

export function PresentationOverlay() {
  const store = useStore();
  const lesson = store.presentLesson;
  const [idx, setIdx] = useState(0);
  const [dir, setDir] = useState(1);
  const [fs, setFs] = useState(false);

  const resources = useMemo(
    () => (lesson ? store.resources.filter((r) => r.lessonId === lesson.id) : []),
    [lesson, store.resources],
  );
  const slides = useMemo(() => (lesson ? buildSlides(lesson, resources) : []), [lesson, resources]);

  const close = useCallback(() => {
    store.setPresentLesson(null);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => undefined);
  }, [store]);

  useEffect(() => { setIdx(0); }, [lesson]);

  useEffect(() => {
    if (!lesson) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight" || e.key === " ") setIdx((i) => Math.min(slides.length - 1, i + 1));
      else if (e.key === "ArrowLeft") setIdx((i) => Math.max(0, i - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lesson, slides.length, close]);

  useEffect(() => {
    const onFs = () => setFs(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  if (!lesson) return null;
  const slide = slides[Math.min(idx, slides.length - 1)];

  const goNext = () => { setDir(1); setIdx((i) => Math.min(slides.length - 1, i + 1)); };
  const goPrev = () => { setDir(-1); setIdx((i) => Math.max(0, i - 1)); };
  const toggleFs = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => undefined);
    else document.documentElement.requestFullscreen().catch(() => undefined);
  };

  return (
    <motion.div
      className="fixed inset-0 z-[75] flex flex-col bg-ink-950"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
    >
      {/* progress */}
      <div className="absolute inset-x-0 top-0 z-10 h-1 bg-white/8">
        <div className="h-full bg-brand-500 transition-all duration-500" style={{ width: `${((idx + 1) / slides.length) * 100}%` }} />
      </div>

      {/* stage */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden px-6 py-14 sm:px-14">
        <div className="pointer-events-none absolute inset-0 dotgrid opacity-[0.35]" />
        <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(60rem 34rem at 15% 0%, rgba(176,42,69,0.14), transparent 60%), radial-gradient(50rem 30rem at 100% 100%, rgba(37,99,235,0.12), transparent 60%)" }} />

        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            initial={{ opacity: 0, x: dir * 70 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: dir * -70 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className={cx("relative w-full", slide.chrome === "code" ? "max-w-5xl" : "max-w-3xl")}
          >
            {slide.chrome === "title" && (
              <div className="text-center">
                <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.3em] text-brand-400">{slide.kicker}</p>
                <h1 className="mt-5 font-display text-4xl font-bold leading-[1.05] text-white sm:text-6xl">{slide.title}</h1>
                <div className="mx-auto mt-8 h-1 w-16 rounded-full bg-brand-500" />
                <div className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm text-ink-300">
                  {slide.bullets?.map((b, i) => (
                    <React.Fragment key={i}>
                      <span>{b}</span>{i < (slide.bullets?.length ?? 0) - 1 && <span className="text-ink-600">·</span>}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            )}

            {slide.chrome === "list" && (
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.28em] text-brand-400">{slide.kicker}</p>
                <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">{slide.title}</h2>
                <ul className="mt-8 space-y-5">
                  {slide.bullets?.map((b, i) => (
                    <motion.li key={i} initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.14 }} className="flex items-start gap-4">
                      <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/8 font-display text-sm font-bold text-brand-300 ring-1 ring-inset ring-white/12">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="text-lg leading-relaxed text-ink-100 sm:text-xl">{b}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>
            )}

            {slide.chrome === "resources" && (
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.28em] text-brand-400">{slide.kicker}</p>
                <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">{slide.title}</h2>
                <div className="mt-8 grid gap-2.5 sm:grid-cols-2">
                  {slide.resources?.map((r) => (
                    <div key={r.id} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                      <FileText size={16} className="shrink-0 text-ink-400" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink-100">{r.name}</p>
                        <p className="text-[11px] text-ink-500">{r.file} · {r.size}</p>
                      </div>
                      <Badge tone={KIND_META[r.kind].tone}>{KIND_META[r.kind].label}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {slide.chrome === "code" && (
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.28em] text-brand-400">{slide.kicker}</p>
                <h2 className="mb-4 mt-3 font-display text-2xl font-bold text-white sm:text-3xl">{slide.title}</h2>
                <CodePlayground compact />
              </div>
            )}

            {slide.chrome === "end" && (
              <div className="text-center">
                <GraduationCap size={40} className="mx-auto text-brand-400" />
                <h2 className="mt-4 font-display text-4xl font-bold text-white">{slide.title}</h2>
                <ul className="mx-auto mt-7 max-w-xl space-y-3 text-left">
                  {slide.bullets?.map((b, i) => (
                    <li key={i} className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-[15px] leading-relaxed text-ink-100">{b}</li>
                  ))}
                </ul>
                <p className="mt-8 text-sm text-ink-500">EduLanka ICT · {TUTOR.name}</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* nav arrows */}
        <button onClick={goPrev} disabled={idx === 0} aria-label="Previous slide"
          className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-white/10 bg-white/5 p-2.5 text-ink-300 transition hover:bg-white/15 hover:text-white disabled:opacity-25 sm:left-6">
          <ChevronLeft size={18} />
        </button>
        <button onClick={goNext} disabled={idx === slides.length - 1} aria-label="Next slide"
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-white/10 bg-white/5 p-2.5 text-ink-300 transition hover:bg-white/15 hover:text-white disabled:opacity-25 sm:right-6">
          <ChevronRight size={18} />
        </button>
      </div>

      {/* chrome bar */}
      <div className="relative flex items-center gap-3 border-t border-white/8 px-5 py-3">
        <button onClick={close} className="flex items-center gap-1.5 rounded-lg bg-white/8 px-3 py-1.5 text-[12px] font-bold text-ink-200 transition hover:bg-white/15">
          <LogOut size={13} /> Exit <span className="hidden text-ink-500 sm:inline">(esc)</span>
        </button>
        <div className="mx-auto flex items-center gap-1.5">
          {slides.map((s, i) => (
            <button key={s.id} onClick={() => { setDir(i > idx ? 1 : -1); setIdx(i); }} aria-label={`Slide ${i + 1}`}
              className={cx("h-1.5 rounded-full transition-all duration-300", i === idx ? "w-6 bg-brand-500" : "w-1.5 bg-white/20 hover:bg-white/40")} />
          ))}
        </div>
        <span className="font-mono text-[11px] font-semibold tabular-nums text-ink-400">{idx + 1} / {slides.length}</span>
        <button onClick={toggleFs} className="rounded-lg bg-white/8 p-2 text-ink-300 transition hover:bg-white/15 hover:text-white" aria-label="Toggle fullscreen">
          {fs ? <Shrink size={14} /> : <Expand size={14} />}
        </button>
      </div>
    </motion.div>
  );
}
