import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { cx } from "../lib/utils";

/* ── Badges ─────────────────────────────────────────────── */
export type Tone = "blue" | "emerald" | "purple" | "amber" | "brand" | "slate" | "red";

const TONES: Record<Tone, string> = {
  blue: "bg-blue-500/12 text-blue-700 ring-blue-500/25 dark:bg-blue-400/10 dark:text-blue-300 dark:ring-blue-400/25",
  emerald: "bg-emerald-500/12 text-emerald-700 ring-emerald-500/25 dark:bg-emerald-400/10 dark:text-emerald-300 dark:ring-emerald-400/25",
  purple: "bg-purple-500/12 text-purple-700 ring-purple-500/25 dark:bg-purple-400/10 dark:text-purple-300 dark:ring-purple-400/25",
  amber: "bg-amber-500/14 text-amber-700 ring-amber-500/30 dark:bg-amber-400/10 dark:text-amber-300 dark:ring-amber-400/25",
  brand: "bg-brand-500/12 text-brand-700 ring-brand-500/25 dark:bg-brand-400/10 dark:text-brand-300 dark:ring-brand-400/25",
  red: "bg-red-500/12 text-red-700 ring-red-500/25 dark:bg-red-400/10 dark:text-red-300 dark:ring-red-400/25",
  slate: "bg-ink-500/10 text-ink-600 ring-ink-400/25 dark:bg-ink-400/10 dark:text-ink-300 dark:ring-ink-400/20",
};

const DOTS: Record<Tone, string> = {
  blue: "bg-blue-500", emerald: "bg-emerald-500", purple: "bg-purple-500", amber: "bg-amber-500",
  brand: "bg-brand-500", red: "bg-red-500", slate: "bg-ink-400",
};

export function Badge({ tone = "slate", dot, children, className }: { tone?: Tone; dot?: boolean; children: React.ReactNode; className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-semibold tracking-wide ring-1 ring-inset whitespace-nowrap", TONES[tone], className)}>
      {dot && <span className={cx("h-1.5 w-1.5 rounded-full", DOTS[tone])} />}
      {children}
    </span>
  );
}

/* ── Buttons ────────────────────────────────────────────── */
type BtnVariant = "primary" | "outline" | "ghost" | "soft" | "dark";
const BTN: Record<BtnVariant, string> = {
  primary: "bg-brand-600 text-white hover:bg-brand-700 active:scale-[0.98] shadow-sm shadow-brand-600/25",
  outline: "border border-ink-200 dark:border-ink-700 text-ink-700 dark:text-ink-200 hover:bg-ink-100 dark:hover:bg-ink-800 active:scale-[0.98]",
  ghost: "text-ink-600 dark:text-ink-300 hover:bg-ink-100 dark:hover:bg-ink-800 active:scale-[0.98]",
  soft: "bg-ink-100 dark:bg-ink-800 text-ink-700 dark:text-ink-200 hover:bg-ink-200 dark:hover:bg-ink-700 active:scale-[0.98]",
  dark: "bg-ink-900 text-ink-50 hover:bg-ink-800 active:scale-[0.98] dark:bg-ink-50 dark:text-ink-900 dark:hover:bg-ink-200",
};

export function Btn({
  variant = "outline", size = "md", icon, children, className, ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: BtnVariant; size?: "sm" | "md" | "lg"; icon?: React.ReactNode;
}) {
  return (
    <button
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:opacity-50 disabled:pointer-events-none",
        size === "sm" ? "h-8 px-3 text-xs" : size === "lg" ? "h-11 px-5 text-sm" : "h-9 px-3.5 text-[13px]",
        BTN[variant], className,
      )}
      {...rest}
    >
      {icon}{children}
    </button>
  );
}

/* ── Cards & structure ──────────────────────────────────── */
export function Card({ children, className, hover }: { children: React.ReactNode; className?: string; hover?: boolean }) {
  return (
    <div className={cx(
      "rounded-xl border border-ink-200/80 bg-white shadow-[0_1px_2px_rgba(16,22,31,0.05)] dark:border-ink-800 dark:bg-ink-900",
      hover && "transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-ink-900/8 dark:hover:shadow-black/30",
      className,
    )}>
      {children}
    </div>
  );
}

export function SectionTitle({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <h2 className="font-display text-[13px] font-bold uppercase tracking-[0.14em] text-ink-500 dark:text-ink-400">{children}</h2>
      {right}
    </div>
  );
}

export function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded-md border border-ink-300/70 bg-ink-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-500 dark:border-ink-600 dark:bg-ink-800 dark:text-ink-300">
      {children}
    </kbd>
  );
}

export function Avatar({ name, hue, size = 36, className }: { name: string; hue: number; size?: number; className?: string }) {
  const initials = name.split(" ").map((p) => p[0]).slice(0, 2).join("");
  return (
    <div
      className={cx("flex shrink-0 items-center justify-center rounded-full font-display font-bold", className)}
      style={{
        width: size, height: size,
        fontSize: size * 0.36,
        background: `linear-gradient(135deg, hsl(${hue} 62% 88%), hsl(${hue} 55% 78%))`,
        color: `hsl(${hue} 55% 26%)`,
        boxShadow: `inset 0 0 0 1.5px hsl(${hue} 45% 62% / 0.55)`,
      }}
    >
      {initials}
    </div>
  );
}

/* ── Switch ─────────────────────────────────────────────── */
export function Switch({ on, onChange, label }: { on: boolean; onChange: () => void; label?: string }) {
  return (
    <button
      role="switch" aria-checked={on} aria-label={label}
      onClick={onChange}
      className={cx("relative h-5 w-9 shrink-0 rounded-full transition-colors duration-200", on ? "bg-emerald-500" : "bg-ink-300 dark:bg-ink-600")}
    >
      <span className={cx("absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all duration-200", on ? "left-[18px]" : "left-0.5")} />
    </button>
  );
}

/* ── Segmented control ──────────────────────────────────── */
export function Seg<T extends string>({ options, value, onChange, size = "md" }: {
  options: Array<{ value: T; label: React.ReactNode }>; value: T; onChange: (v: T) => void; size?: "sm" | "md";
}) {
  return (
    <div className="inline-flex items-center gap-0.5 rounded-lg bg-ink-100 p-0.5 dark:bg-ink-800">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={cx(
            "rounded-md font-semibold transition-all duration-150",
            size === "sm" ? "px-2 py-1 text-[11px]" : "px-3 py-1.5 text-xs",
            value === o.value
              ? "bg-white text-ink-800 shadow-sm dark:bg-ink-600 dark:text-white"
              : "text-ink-500 hover:text-ink-700 dark:text-ink-400 dark:hover:text-ink-200",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ── Progress ───────────────────────────────────────────── */
export function Bar({ value, tone = "brand", className }: { value: number; tone?: Tone; className?: string }) {
  return (
    <div className={cx("h-1.5 w-full overflow-hidden rounded-full bg-ink-100 dark:bg-ink-800", className)}>
      <div className={cx("h-full rounded-full transition-all duration-500", DOTS[tone])} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}

export function Ring({ value, size = 54, tone = "brand", label }: { value: number; size?: number; tone?: Tone; label?: string }) {
  const stroke = 5;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const colorMap: Record<Tone, string> = {
    brand: "#b02a45", blue: "#2563eb", emerald: "#059669", purple: "#7c3aed", amber: "#d97706", red: "#dc2626", slate: "#7d8ba1",
  };
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-ink-100 dark:stroke-ink-800" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} strokeLinecap="round"
          stroke={colorMap[tone]} strokeDasharray={c} strokeDashoffset={c - (Math.min(100, value) / 100) * c}
          style={{ transition: "stroke-dashoffset 700ms cubic-bezier(0.16,1,0.3,1)" }} />
      </svg>
      <span className="absolute font-display text-[11px] font-bold text-ink-700 dark:text-ink-200">{label ?? `${Math.round(value)}%`}</span>
    </div>
  );
}

/* ── Modal ──────────────────────────────────────────────── */
export function Modal({ open, onClose, title, children, wide }: {
  open: boolean; onClose: () => void; title: React.ReactNode; children: React.ReactNode; wide?: boolean;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-ink-950/55 backdrop-blur-[3px]" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className={cx(
              "relative w-full overflow-hidden rounded-2xl border border-ink-200 bg-white shadow-2xl dark:border-ink-700 dark:bg-ink-900",
              wide ? "max-w-2xl" : "max-w-lg",
            )}
          >
            <div className="flex items-center justify-between border-b border-ink-100 px-5 py-3.5 dark:border-ink-800">
              <h3 className="font-display text-sm font-bold text-ink-800 dark:text-ink-100">{title}</h3>
              <button onClick={onClose} className="rounded-md p-1 text-ink-400 transition hover:bg-ink-100 hover:text-ink-700 dark:hover:bg-ink-800" aria-label="Close">
                <X size={16} />
              </button>
            </div>
            <div className="max-h-[76vh] overflow-y-auto p-5">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ── Empty state ────────────────────────────────────────── */
export function Empty({ icon, title, hint }: { icon: React.ReactNode; title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-ink-200 py-10 text-center dark:border-ink-700">
      <div className="text-ink-300 dark:text-ink-600">{icon}</div>
      <p className="text-sm font-semibold text-ink-500 dark:text-ink-400">{title}</p>
      {hint && <p className="max-w-xs text-xs text-ink-400 dark:text-ink-500">{hint}</p>}
    </div>
  );
}

/* ── Logo mark — custom logic-gate monogram ─────────────── */
export function LogoMark({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden>
      <rect x="1.5" y="1.5" width="37" height="37" rx="10" fill="#B02A45" />
      <rect x="1.5" y="1.5" width="37" height="37" rx="10" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
      {/* AND gate body */}
      <path d="M9 12h9a8 8 0 0 1 0 16H9V12Z" fill="rgba(255,255,255,0.16)" stroke="white" strokeWidth="2" strokeLinejoin="round" />
      {/* input / output pins */}
      <path d="M5 16h4M5 24h4M26 20h9" stroke="white" strokeWidth="2" strokeLinecap="round" />
      <circle cx="30" cy="20" r="1.8" fill="#FFD84D" />
    </svg>
  );
}
