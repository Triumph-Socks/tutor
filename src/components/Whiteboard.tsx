import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Circle, Download, Eraser, FolderPlus, Highlighter, ImagePlus, LayoutGrid, Minus,
  MousePointer2, MoveUpRight, Pen, Printer, Square, StickyNote, Trash2, Type, Undo2, Shapes,
} from "lucide-react";
import { useStore, lessonsFor } from "../lib/store";
import { cx, uid } from "../lib/utils";
import { Btn } from "./ui";

type Tool = "select" | "pen" | "hl" | "eraser" | "line" | "arrow" | "rect" | "ellipse" | "text" | "sticky" | "stencil";
type StencilKind = "and" | "or" | "not" | "xor" | "router" | "switch" | "pc" | "cloud";
type GridMode = "none" | "dots" | "graph" | "code";

type BObj =
  | { t: "stroke"; id: string; pts: number[]; color: string; w: number; hl?: boolean }
  | { t: "rect" | "ellipse" | "line" | "arrow"; id: string; x1: number; y1: number; x2: number; y2: number; color: string; w: number }
  | { t: "text"; id: string; x: number; y: number; text: string; color: string; size: number }
  | { t: "sticky"; id: string; x: number; y: number; w: number; h: number; text: string; bg: string }
  | { t: "stencil"; id: string; kind: StencilKind; x: number; y: number; s: number; color: string }
  | { t: "image"; id: string; src: string; x: number; y: number; w: number; h: number };

const COLORS = ["#1d2634", "#b02a45", "#2563eb", "#059669", "#7c3aed", "#d97706", "#0891b2", "#ffffff"];
const STICKY_BG = ["#FEF3C7", "#D1FAE5", "#FCE7F3", "#DBEAFE"];
const STENCILS: Array<{ kind: StencilKind; label: string }> = [
  { kind: "and", label: "AND" }, { kind: "or", label: "OR" }, { kind: "not", label: "NOT" }, { kind: "xor", label: "XOR" },
  { kind: "router", label: "Router" }, { kind: "switch", label: "Switch" }, { kind: "pc", label: "PC" }, { kind: "cloud", label: "Cloud" },
];

const imgCache = new Map<string, HTMLImageElement>();

function box(o: BObj): [number, number, number, number] {
  switch (o.t) {
    case "stroke": {
      let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
      for (let i = 0; i < o.pts.length; i += 2) {
        x1 = Math.min(x1, o.pts[i]); y2 = Math.max(y2, o.pts[i + 1]);
        x2 = Math.max(x2, o.pts[i]); y1 = Math.min(y1, o.pts[i + 1]);
      }
      return [x1 - 6, y1 - 6, x2 - x1 + 12, y2 - y1 + 12];
    }
    case "text": return [o.x - 4, o.y - o.size, o.text.length * o.size * 0.58 + 8, o.size + 10];
    case "sticky": return [o.x, o.y, o.w, o.h];
    case "stencil": return [o.x - 8, o.y - o.s - 8, o.s * 2.4 + 16, o.s * 2 + 16];
    case "image": return [o.x, o.y, o.w, o.h];
    default: {
      const x1 = Math.min(o.x1, o.x2), y1 = Math.min(o.y1, o.y2);
      return [x1 - 6, o.y1 === o.y2 && o.t === "line" ? y1 - 8 : y1 - 6, Math.abs(o.x2 - o.x1) + 12, Math.abs(o.y2 - o.y1) + 12];
    }
  }
}

function moveObj(o: BObj, dx: number, dy: number): void {
  switch (o.t) {
    case "stroke": for (let i = 0; i < o.pts.length; i += 2) { o.pts[i] += dx; o.pts[i + 1] += dy; } break;
    case "text": case "sticky": case "stencil": case "image": o.x += dx; o.y += dy; break;
    default: o.x1 += dx; o.y1 += dy; o.x2 += dx; o.y2 += dy;
  }
}

function drawArrowHead(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, color: string, w: number) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const len = 10 + w * 2;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - len * Math.cos(a - 0.45), y2 - len * Math.sin(a - 0.45));
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - len * Math.cos(a + 0.45), y2 - len * Math.sin(a + 0.45));
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = "round";
  ctx.stroke();
}

function drawStencil(ctx: CanvasRenderingContext2D, kind: StencilKind, x: number, y: number, s: number, color: string) {
  ctx.save();
  ctx.strokeStyle = color; ctx.fillStyle = "#ffffff"; ctx.lineWidth = 2.2; ctx.lineJoin = "round"; ctx.lineCap = "round";
  const w = s * 1.5, h = s;
  if (kind === "and") {
    ctx.beginPath();
    ctx.moveTo(x, y - h); ctx.lineTo(x + w * 0.45, y - h);
    ctx.arc(x + w * 0.45, y, h, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(x, y + h); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - s * 0.6, y - h / 2); ctx.lineTo(x, y - h / 2);
    ctx.moveTo(x - s * 0.6, y + h / 2); ctx.lineTo(x, y + h / 2);
    ctx.moveTo(x + w * 0.45 + h, y); ctx.lineTo(x + w * 0.45 + h + s * 0.6, y); ctx.stroke();
  } else if (kind === "or" || kind === "xor" || kind === "not") {
    if (kind === "not") {
      ctx.beginPath();
      ctx.moveTo(x, y - h); ctx.lineTo(x + w, y); ctx.lineTo(x, y + h); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + w + s * 0.18, y, s * 0.16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - s * 0.6, y); ctx.lineTo(x, y);
      ctx.moveTo(x + w + s * 0.34, y); ctx.lineTo(x + w + s * 0.9, y); ctx.stroke();
    } else {
      if (kind === "xor") {
        ctx.beginPath();
        ctx.moveTo(x - s * 0.22, y - h);
        ctx.quadraticCurveTo(x + w * 0.22, y, x - s * 0.22, y + h);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(x, y - h);
      ctx.quadraticCurveTo(x + w * 0.42, y, x, y + h);
      ctx.quadraticCurveTo(x + w * 0.72, y + h * 0.86, x + w * 1.12, y);
      ctx.quadraticCurveTo(x + w * 0.72, y - h * 0.86, x, y - h);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.55, y - h / 2); ctx.lineTo(x + s * 0.12, y - h / 2);
      ctx.moveTo(x - s * 0.55, y + h / 2); ctx.lineTo(x + s * 0.12, y + h / 2);
      ctx.moveTo(x + w * 1.12, y); ctx.lineTo(x + w * 1.12 + s * 0.55, y); ctx.stroke();
    }
  } else if (kind === "router") {
    ctx.beginPath(); ctx.arc(x + s * 0.7, y, s * 0.85, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + s * 0.7 - s * 0.4, y - s * 0.25); ctx.lineTo(x + s * 0.7 + s * 0.4, y - s * 0.25);
    ctx.moveTo(x + s * 0.7 + s * 0.15, y - s * 0.5); ctx.lineTo(x + s * 0.7 + s * 0.4, y - s * 0.25); ctx.lineTo(x + s * 0.7 + s * 0.15, y);
    ctx.moveTo(x + s * 0.7 + s * 0.4, y + s * 0.25); ctx.lineTo(x + s * 0.7 - s * 0.4, y + s * 0.25);
    ctx.moveTo(x + s * 0.7 - s * 0.15, y); ctx.lineTo(x + s * 0.7 - s * 0.4, y + s * 0.25); ctx.lineTo(x + s * 0.7 - s * 0.15, y + s * 0.5);
    ctx.stroke();
  } else if (kind === "switch") {
    ctx.beginPath(); ctx.roundRect(x, y - s * 0.55, s * 1.7, s * 1.1, 6); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + s * 0.3, y - s * 0.18); ctx.lineTo(x + s * 1.1, y - s * 0.18);
    ctx.moveTo(x + s * 0.9, y - s * 0.4); ctx.lineTo(x + s * 1.1, y - s * 0.18); ctx.lineTo(x + s * 0.9, y + s * 0.04);
    ctx.moveTo(x + s * 1.4, y + s * 0.18); ctx.lineTo(x + s * 0.6, y + s * 0.18);
    ctx.moveTo(x + s * 0.8, y - s * 0.04); ctx.lineTo(x + s * 0.6, y + s * 0.18); ctx.lineTo(x + s * 0.8, y + s * 0.4);
    ctx.stroke();
  } else if (kind === "pc") {
    ctx.beginPath(); ctx.roundRect(x, y - s * 0.8, s * 1.5, s * 1.05, 5); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + s * 0.75, y + s * 0.25); ctx.lineTo(x + s * 0.75, y + s * 0.6);
    ctx.moveTo(x + s * 0.35, y + s * 0.6); ctx.lineTo(x + s * 1.15, y + s * 0.6); ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(x + s * 0.45, y + s * 0.1, s * 0.42, Math.PI * 0.6, Math.PI * 1.5);
    ctx.arc(x + s * 0.95, y - s * 0.22, s * 0.45, Math.PI * 0.95, Math.PI * 1.95);
    ctx.arc(x + s * 1.45, y + s * 0.05, s * 0.42, Math.PI * 1.25, Math.PI * 0.62);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

function drawGrid(ctx: CanvasRenderingContext2D, W: number, H: number, mode: GridMode) {
  if (mode === "none") return;
  ctx.save();
  if (mode === "dots") {
    ctx.fillStyle = "rgba(45,56,73,0.16)";
    for (let x = 14; x < W; x += 20) for (let y = 14; y < H; y += 20) { ctx.beginPath(); ctx.arc(x, y, 1, 0, Math.PI * 2); ctx.fill(); }
  } else if (mode === "graph") {
    ctx.strokeStyle = "rgba(37,99,235,0.10)"; ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 24) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  } else {
    ctx.strokeStyle = "rgba(5,150,105,0.13)"; ctx.lineWidth = 1;
    for (let y = 26; y < H; y += 26) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  }
  ctx.restore();
}

function drawObj(ctx: CanvasRenderingContext2D, o: BObj) {
  switch (o.t) {
    case "stroke": {
      if (o.pts.length < 4) return;
      ctx.save();
      ctx.globalAlpha = o.hl ? 0.32 : 1;
      ctx.strokeStyle = o.color; ctx.lineWidth = o.hl ? o.w * 2.6 : o.w;
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.beginPath(); ctx.moveTo(o.pts[0], o.pts[1]);
      for (let i = 2; i < o.pts.length; i += 2) ctx.lineTo(o.pts[i], o.pts[i + 1]);
      ctx.stroke(); ctx.restore(); break;
    }
    case "rect": ctx.strokeStyle = o.color; ctx.lineWidth = o.w; ctx.strokeRect(Math.min(o.x1, o.x2), Math.min(o.y1, o.y2), Math.abs(o.x2 - o.x1), Math.abs(o.y2 - o.y1)); break;
    case "ellipse": {
      ctx.strokeStyle = o.color; ctx.lineWidth = o.w;
      ctx.beginPath();
      ctx.ellipse((o.x1 + o.x2) / 2, (o.y1 + o.y2) / 2, Math.abs(o.x2 - o.x1) / 2 || 1, Math.abs(o.y2 - o.y1) / 2 || 1, 0, 0, Math.PI * 2);
      ctx.stroke(); break;
    }
    case "line": ctx.strokeStyle = o.color; ctx.lineWidth = o.w; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(o.x1, o.y1); ctx.lineTo(o.x2, o.y2); ctx.stroke(); break;
    case "arrow": ctx.strokeStyle = o.color; ctx.lineWidth = o.w; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(o.x1, o.y1); ctx.lineTo(o.x2, o.y2); ctx.stroke(); drawArrowHead(ctx, o.x1, o.y1, o.x2, o.y2, o.color, o.w); break;
    case "text": ctx.fillStyle = o.color; ctx.font = `600 ${o.size}px "Space Grotesk", sans-serif`; ctx.textBaseline = "alphabetic"; ctx.fillText(o.text, o.x, o.y); break;
    case "sticky": {
      ctx.save(); ctx.shadowColor = "rgba(16,22,31,0.18)"; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
      ctx.fillStyle = o.bg; ctx.beginPath(); ctx.roundRect(o.x, o.y, o.w, o.h, 6); ctx.fill(); ctx.restore();
      ctx.fillStyle = "rgba(16,22,31,0.82)"; ctx.font = `500 13px "IBM Plex Sans", sans-serif`;
      const words = o.text.split(/\s+/); let line = ""; let yy = o.y + 22;
      for (const wd of words) {
        if (ctx.measureText(line + wd).width > o.w - 18) { ctx.fillText(line, o.x + 10, yy); yy += 16; line = ""; }
        line += wd + " ";
        if (yy > o.y + o.h - 8) break;
      }
      ctx.fillText(line, o.x + 10, yy); break;
    }
    case "stencil": drawStencil(ctx, o.kind, o.x, o.y, o.s, o.color); break;
    case "image": {
      const img = imgCache.get(o.src);
      if (img && img.complete) ctx.drawImage(img, o.x, o.y, o.w, o.h);
      else { ctx.strokeStyle = "#a7b3c5"; ctx.setLineDash([5, 4]); ctx.strokeRect(o.x, o.y, o.w, o.h); ctx.setLineDash([]); }
      break;
    }
  }
}

interface Popover { mode: "text" | "sticky"; x: number; y: number }

export function Whiteboard() {
  const store = useStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const objsRef = useRef<BObj[]>([]);
  const undoRef = useRef<string[]>([]);
  const draftRef = useRef<BObj | null>(null);
  const dragRef = useRef<{ id: string; lastX: number; lastY: number } | null>(null);

  const [tool, setTool] = useState<Tool>("pen");
  const [color, setColor] = useState(COLORS[0]);
  const [width, setWidth] = useState(3);
  const [grid, setGrid] = useState<GridMode>("dots");
  const [stencilKind, setStencilKind] = useState<StencilKind>("and");
  const [popover, setPopover] = useState<Popover | null>(null);
  const [popText, setPopText] = useState("");
  const [stickyBg, setStickyBg] = useState(STICKY_BG[0]);
  const [title, setTitle] = useState("Untitled board");
  const [selected, setSelected] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const [exportMenu, setExportMenu] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const render = useCallback(() => {
    const canvas = canvasRef.current, wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const dpr = window.devicePixelRatio || 1;
    const W = wrap.clientWidth, H = wrap.clientHeight;
    if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = `${W}px`; canvas.style.height = `${H}px`;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#FBFBF8"; ctx.fillRect(0, 0, W, H);
    drawGrid(ctx, W, H, grid);
    for (const o of objsRef.current) drawObj(ctx, o);
    if (draftRef.current) drawObj(ctx, draftRef.current);
    if (selected) {
      const o = objsRef.current.find((x) => x.id === selected);
      if (o) {
        const [x, y, w, h] = box(o);
        ctx.save(); ctx.strokeStyle = "#b02a45"; ctx.lineWidth = 1.4; ctx.setLineDash([5, 4]);
        ctx.strokeRect(x - 4, y - 4, w + 8, h + 8); ctx.restore();
      }
    }
  }, [grid, selected]);

  useEffect(() => { render(); }, [render, version]);
  useEffect(() => {
    const ro = new ResizeObserver(() => render());
    if (wrapRef.current) ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, [render]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (popover) return;
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") { e.preventDefault(); undo(); }
      else if ((e.key === "Delete" || e.key === "Backspace") && selected) { snapshot(); objsRef.current = objsRef.current.filter((o) => o.id !== selected); setSelected(null); bump(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const bump = () => setVersion((v) => v + 1);
  const snapshot = () => {
    undoRef.current.push(JSON.stringify(objsRef.current));
    if (undoRef.current.length > 40) undoRef.current.shift();
    bump();
  };
  const undo = () => {
    const prev = undoRef.current.pop();
    if (prev) { objsRef.current = JSON.parse(prev); setSelected(null); bump(); }
  };

  const pos = (e: React.PointerEvent): [number, number] => {
    const r = canvasRef.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };

  const loadImage = (src: string) => {
    if (imgCache.has(src)) { render(); return; }
    const img = new Image();
    img.onload = () => { imgCache.set(src, img); render(); };
    img.src = src;
  };

  const addImageFile = (file: File, x?: number, y?: number) => {
    const reader = new FileReader();
    reader.onload = () => {
      const src = String(reader.result);
      loadImage(src);
      const img = new Image();
      img.onload = () => {
        imgCache.set(src, img);
        const maxW = 320;
        const scale = Math.min(1, maxW / img.width);
        snapshot();
        objsRef.current.push({ t: "image", id: uid("o"), src, x: x ?? 120, y: y ?? 120, w: img.width * scale, h: img.height * scale });
        bump();
        store.toast("Image pinned to board", "info");
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (popover) return;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    const [x, y] = pos(e);
    if (tool === "text") { setPopover({ mode: "text", x, y }); setPopText(""); return; }
    if (tool === "sticky") { setPopover({ mode: "sticky", x, y }); setPopText(""); return; }
    if (tool === "stencil") { snapshot(); objsRef.current.push({ t: "stencil", id: uid("o"), kind: stencilKind, x, y, s: 34, color }); bump(); return; }
    if (tool === "pen" || tool === "hl") {
      snapshot();
      draftRef.current = { t: "stroke", id: uid("o"), pts: [x, y], color, w: width, hl: tool === "hl" };
      return;
    }
    if (tool === "eraser") {
      snapshot();
      const hit = [...objsRef.current].reverse().find((o) => { const [bx, by, bw, bh] = box(o); return x >= bx && x <= bx + bw && y >= by && y <= by + bh; });
      if (hit) { objsRef.current = objsRef.current.filter((o) => o.id !== hit.id); bump(); }
      dragRef.current = { id: "__erase", lastX: x, lastY: y };
      return;
    }
    if (tool === "select") {
      const hit = [...objsRef.current].reverse().find((o) => { const [bx, by, bw, bh] = box(o); return x >= bx && x <= bx + bw && y >= by && y <= by + bh; });
      setSelected(hit?.id ?? null);
      if (hit) { snapshot(); dragRef.current = { id: hit.id, lastX: x, lastY: y }; }
      bump();
      return;
    }
    snapshot();
    draftRef.current = { t: tool as "rect" | "ellipse" | "line" | "arrow", id: uid("o"), x1: x, y1: y, x2: x, y2: y, color, w: width };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const [x, y] = pos(e);
    if (dragRef.current?.id === "__erase" && e.buttons === 1) {
      const hit = [...objsRef.current].reverse().find((o) => { const [bx, by, bw, bh] = box(o); return x >= bx && x <= bx + bw && y >= by && y <= by + bh; });
      if (hit) { objsRef.current = objsRef.current.filter((o) => o.id !== hit.id); bump(); }
      return;
    }
    if (dragRef.current && e.buttons === 1) {
      const o = objsRef.current.find((ob) => ob.id === dragRef.current!.id);
      if (o) { moveObj(o, x - dragRef.current.lastX, y - dragRef.current.lastY); dragRef.current.lastX = x; dragRef.current.lastY = y; render(); }
      return;
    }
    if (draftRef.current && e.buttons === 1) {
      const d = draftRef.current;
      if (d.t === "stroke") d.pts.push(x, y);
      else if (d.t !== "text" && d.t !== "sticky" && d.t !== "stencil" && d.t !== "image") { d.x2 = x; d.y2 = y; }
      render();
    }
  };

  const onPointerUp = () => {
    if (draftRef.current) { objsRef.current.push(draftRef.current); draftRef.current = null; bump(); }
    dragRef.current = null;
  };

  const commitPopover = () => {
    if (!popover) return;
    if (popover.mode === "text" && popText.trim()) {
      snapshot();
      objsRef.current.push({ t: "text", id: uid("o"), x: popover.x, y: popover.y, text: popText.trim(), color, size: Math.max(16, width * 7) });
    } else if (popover.mode === "sticky") {
      snapshot();
      objsRef.current.push({ t: "sticky", id: uid("o"), x: popover.x, y: popover.y, w: 190, h: 130, text: popText.trim() || "…", bg: stickyBg });
    }
    setPopover(null); setPopText(""); bump();
  };

  const clearBoard = () => { snapshot(); objsRef.current = []; setSelected(null); bump(); store.toast("Board cleared — undo available", "warn"); };

  const exportPNG = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `${title.replace(/\s+/g, "-").toLowerCase()}.png`;
    a.click();
    store.toast("PNG snapshot downloaded", "ok");
    setExportMenu(false);
  };

  const exportPDF = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const w = window.open("", "_blank");
    if (w) {
      w.document.write(`<html><head><title>${title}</title></head><body style="margin:0"><img src="${url}" style="width:100%"/></body></html>`);
      w.document.close();
      setTimeout(() => w.print(), 350);
    }
    store.toast("Print dialog opened — save as PDF", "info");
    setExportMenu(false);
  };

  const saveToLesson = () => {
    const canvas = canvasRef.current;
    const lesson = store.lessonId ?? lessonsFor(store.batchId)[0]?.id;
    if (!canvas || !lesson) return;
    const thumb = document.createElement("canvas");
    thumb.width = 360; thumb.height = Math.round(360 * (canvas.height / canvas.width));
    thumb.getContext("2d")?.drawImage(canvas, 0, 0, thumb.width, thumb.height);
    store.addResource({
      lessonId: lesson, name: `Board — ${title} (${new Date().toLocaleDateString("en-GB")})`,
      kind: "notes", file: "PNG", size: "snapshot", isPublic: false, thumb: thumb.toDataURL("image/jpeg", 0.7),
    });
    store.toast("Board exported to lesson resource hub", "ok");
    setExportMenu(false);
  };

  const TOOLS: Array<{ t: Tool; icon: React.ReactNode; label: string }> = [
    { t: "select", icon: <MousePointer2 size={16} />, label: "Select / move" },
    { t: "pen", icon: <Pen size={16} />, label: "Pen" },
    { t: "hl", icon: <Highlighter size={16} />, label: "Highlighter" },
    { t: "eraser", icon: <Eraser size={16} />, label: "Eraser" },
    { t: "line", icon: <Minus size={16} />, label: "Line" },
    { t: "arrow", icon: <MoveUpRight size={16} />, label: "Arrow" },
    { t: "rect", icon: <Square size={16} />, label: "Rectangle" },
    { t: "ellipse", icon: <Circle size={16} />, label: "Ellipse" },
    { t: "text", icon: <Type size={16} />, label: "Text" },
    { t: "sticky", icon: <StickyNote size={16} />, label: "Sticky note" },
    { t: "stencil", icon: <Shapes size={16} />, label: "ICT stencils" },
  ];

  const cursor = tool === "select" ? "cursor-default" : tool === "text" || tool === "sticky" || tool === "stencil" ? "cursor-copy" : "cursor-crosshair";

  return (
    <div className="space-y-3">
      {/* top bar */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-ink-200/80 bg-white p-2 dark:border-ink-800 dark:bg-ink-900">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-44 rounded-lg bg-transparent px-2 py-1.5 font-display text-sm font-bold text-ink-800 outline-none ring-brand-500/40 focus:ring-2 dark:text-white"
          aria-label="Board title"
        />
        {tool === "stencil" && (
          <div className="flex items-center gap-1 overflow-x-auto">
            {STENCILS.map((s) => (
              <button key={s.kind} onClick={() => setStencilKind(s.kind)}
                className={cx("rounded-md px-2 py-1 text-[11px] font-bold transition", stencilKind === s.kind ? "bg-brand-600 text-white" : "bg-ink-100 text-ink-500 hover:bg-ink-200 dark:bg-ink-800 dark:text-ink-300")}>
                {s.label}
              </button>
            ))}
          </div>
        )}
        <div className="ml-auto flex items-center gap-1.5">
          <div className="mr-1 flex items-center gap-1">
            {COLORS.map((c) => (
              <button key={c} onClick={() => setColor(c)} aria-label={`Color ${c}`}
                className={cx("h-5 w-5 rounded-full border transition-transform hover:scale-110", color === c ? "scale-110 ring-2 ring-brand-500 ring-offset-1 dark:ring-offset-ink-900" : "border-ink-200 dark:border-ink-600")}
                style={{ background: c }} />
            ))}
          </div>
          {[2, 4, 8].map((w) => (
            <button key={w} onClick={() => setWidth(w)} aria-label={`Stroke width ${w}`}
              className={cx("flex h-7 w-7 items-center justify-center rounded-md transition", width === w ? "bg-ink-900 dark:bg-ink-100" : "hover:bg-ink-100 dark:hover:bg-ink-800")}>
              <span className="rounded-full" style={{ width: w + 2, height: w + 2, background: width === w ? (store.theme === "dark" ? "#10161f" : "#fff") : "#7d8ba1" }} />
            </button>
          ))}
          <span className="mx-1 h-5 w-px bg-ink-200 dark:bg-ink-700" />
          {(["none", "dots", "graph", "code"] as GridMode[]).map((g) => (
            <button key={g} onClick={() => setGrid(g)}
              className={cx("rounded-md px-2 py-1 text-[11px] font-bold capitalize transition", grid === g ? "bg-theory/12 text-theory ring-1 ring-inset ring-theory/30" : "text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800")}>
              {g}
            </button>
          ))}
          <span className="mx-1 h-5 w-px bg-ink-200 dark:bg-ink-700" />
          <button onClick={undo} disabled={undoRef.current.length === 0} className="rounded-md p-1.5 text-ink-500 transition hover:bg-ink-100 disabled:opacity-30 dark:hover:bg-ink-800" title="Undo (⌘Z)"><Undo2 size={15} /></button>
          <button onClick={clearBoard} className="rounded-md p-1.5 text-ink-500 transition hover:bg-red-500/10 hover:text-red-600" title="Clear board"><Trash2 size={15} /></button>
          <button onClick={() => fileRef.current?.click()} className="rounded-md p-1.5 text-ink-500 transition hover:bg-ink-100 dark:hover:bg-ink-800" title="Insert image"><ImagePlus size={15} /></button>
          <div className="relative">
            <Btn size="sm" variant="primary" icon={<Download size={13} />} onClick={() => setExportMenu((o) => !o)}>Export</Btn>
            {exportMenu && (
              <div className="absolute right-0 top-full z-20 mt-1.5 w-52 overflow-hidden rounded-xl border border-ink-200 bg-white py-1 shadow-xl dark:border-ink-700 dark:bg-ink-900">
                <button onClick={exportPNG} className="flex w-full items-center gap-2 px-3 py-2 text-left text-[12px] font-semibold text-ink-600 hover:bg-ink-50 dark:text-ink-300 dark:hover:bg-ink-800"><Download size={13} /> PNG snapshot</button>
                <button onClick={exportPDF} className="flex w-full items-center gap-2 px-3 py-2 text-left text-[12px] font-semibold text-ink-600 hover:bg-ink-50 dark:text-ink-300 dark:hover:bg-ink-800"><Printer size={13} /> PDF / print</button>
                <button onClick={saveToLesson} className="flex w-full items-center gap-2 px-3 py-2 text-left text-[12px] font-semibold text-ink-600 hover:bg-ink-50 dark:text-ink-300 dark:hover:bg-ink-800"><FolderPlus size={13} /> Save to lesson hub</button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* canvas area */}
      <div className="flex gap-3" style={{ height: "calc(100vh - 250px)", minHeight: 420 }}>
        <div className="flex w-11 shrink-0 flex-col items-center gap-1 rounded-xl border border-ink-200/80 bg-white py-2 dark:border-ink-800 dark:bg-ink-900">
          {TOOLS.map((t) => (
            <button key={t.t} onClick={() => { setTool(t.t); setSelected(null); }} title={t.label}
              className={cx("rounded-lg p-2 transition-all", tool === t.t ? "bg-brand-600 text-white shadow-md shadow-brand-600/30" : "text-ink-400 hover:bg-ink-100 hover:text-ink-700 dark:hover:bg-ink-800")}>
              {t.icon}
            </button>
          ))}
          {STICKY_BG.map((bg) => (
            <button key={bg} onClick={() => { setStickyBg(bg); setTool("sticky"); }} title="Sticky note color"
              className={cx("mt-0.5 h-5 w-5 rounded-md border transition-transform hover:scale-110", stickyBg === bg && tool === "sticky" ? "ring-2 ring-brand-500" : "border-ink-200 dark:border-ink-600")}
              style={{ background: bg }} />
          ))}
        </div>

        <div
          ref={wrapRef}
          className={cx("relative flex-1 overflow-hidden rounded-xl border border-ink-200/80 shadow-inner dark:border-ink-800", cursor)}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files?.[0];
            if (file && file.type.startsWith("image/")) {
              const r = e.currentTarget.getBoundingClientRect();
              addImageFile(file, e.clientX - r.left - 60, e.clientY - r.top - 40);
            }
          }}
        >
          <canvas
            ref={canvasRef}
            className="absolute inset-0"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerLeave={onPointerUp}
          />
          {popover && (
            <div className="absolute z-10 w-56 animate-pop rounded-xl border border-ink-200 bg-white p-2 shadow-2xl dark:border-ink-700 dark:bg-ink-900"
              style={{ left: Math.min(popover.x, (wrapRef.current?.clientWidth ?? 600) - 240), top: popover.y }}>
              {popover.mode === "text" ? (
                <input
                  autoFocus value={popText}
                  onChange={(e) => setPopText(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") commitPopover(); if (e.key === "Escape") setPopover(null); }}
                  placeholder="Type label… ↵"
                  className="w-full rounded-lg border border-ink-200 px-2.5 py-1.5 text-sm outline-none focus:border-brand-500 dark:border-ink-700 dark:bg-ink-950 dark:text-white"
                />
              ) : (
                <div>
                  <textarea
                    autoFocus value={popText} rows={3}
                    onChange={(e) => setPopText(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); commitPopover(); } if (e.key === "Escape") setPopover(null); }}
                    placeholder="Sticky note… ↵"
                    className="w-full resize-none rounded-lg border border-ink-200 px-2.5 py-1.5 text-sm outline-none focus:border-brand-500 dark:border-ink-700 dark:bg-ink-950 dark:text-white"
                  />
                  <div className="mt-1.5 flex items-center gap-1.5">
                    {STICKY_BG.map((bg) => (
                      <button key={bg} onClick={() => setStickyBg(bg)} className={cx("h-5 w-5 rounded-md border", stickyBg === bg ? "ring-2 ring-brand-500" : "border-ink-200 dark:border-ink-600")} style={{ background: bg }} aria-label="Sticky color" />
                    ))}
                    <button onClick={commitPopover} className="ml-auto rounded-md bg-brand-600 px-2 py-1 text-[11px] font-bold text-white">Add</button>
                  </div>
                </div>
              )}
            </div>
          )}
          <input ref={fileRef} type="file" accept="image/*" className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) addImageFile(f); e.target.value = ""; }} />
          <div className="pointer-events-none absolute bottom-2.5 left-3 flex items-center gap-2 rounded-lg bg-ink-950/70 px-2.5 py-1 text-[10px] font-semibold text-ink-200 backdrop-blur">
            <LayoutGrid size={11} /> grid: {grid} · {objsRef.current.length} objects · drop past-paper images anywhere
          </div>
        </div>
      </div>
    </div>
  );
}
