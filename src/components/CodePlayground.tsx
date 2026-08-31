import React, { useEffect, useMemo, useRef, useState } from "react";
import { Play, RotateCcw, TerminalSquare } from "lucide-react";
import { SAMPLE_HTML, SAMPLE_PYTHON, SAMPLE_PYTHON_2, SAMPLE_SQL, SQL_TABLES } from "../data/seed";
import { cx } from "../lib/utils";
import { Btn, Seg } from "./ui";

/* ═══ Mini Python engine (demo subset: assignments, print, if/elif/else,
     for-in over lists/range/strings, while, arithmetic, comparisons) ═══ */

function stripComment(line: string): string {
  let inS: string | null = null;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (inS) { if (c === inS && line[i - 1] !== "\\") inS = null; }
    else if (c === '"' || c === "'") inS = c;
    else if (c === "#") return line.slice(0, i);
  }
  return line;
}

function pyStr(v: unknown): string {
  if (v === null || v === undefined) return "None";
  if (v === true) return "True";
  if (v === false) return "False";
  if (Array.isArray(v)) return `[${v.map(pyStr).join(", ")}]`;
  return String(v);
}

function truthy(v: unknown): boolean {
  if (v === false || v === null || v === undefined || v === 0 || v === "") return false;
  if (Array.isArray(v) && v.length === 0) return false;
  return true;
}

type PyVal = number | string | boolean | null | PyVal[];
type Env = Record<string, PyVal>;

function tokenize(src: string): string[] {
  const toks: string[] = [];
  const re = /(\d+\.\d+|\d+)|("[^"]*"|'[^']*')|(==|!=|<=|>=|\*\*|\/\/|[+\-*/%<>=()[\],:])|([A-Za-z_]\w*)|(\s+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src)) !== null) {
    if (m[5]) continue;
    if (!m[0]) throw new Error(`Cannot parse "${src}"`);
    toks.push(m[0]);
  }
  return toks;
}

class Parser {
  i = 0;
  constructor(public toks: string[], public env: Env, public out: string[]) {}
  peek(): string | undefined { return this.toks[this.i]; }
  next(): string { return this.toks[this.i++]; }
  expect(t: string) { if (this.next() !== t) throw new Error(`Expected "${t}"`); }

  parse(): PyVal { const v = this.parseOr(); if (this.i < this.toks.length) throw new Error(`Unexpected "${this.peek()}"`); return v; }
  parseOr(): PyVal { let l = this.parseAnd(); while (this.peek() === "or") { this.next(); const r = this.parseAnd(); l = truthy(l) ? l : r; } return l; }
  parseAnd(): PyVal { let l = this.parseNot(); while (this.peek() === "and") { this.next(); const r = this.parseNot(); l = truthy(l) ? r : l; } return l; }
  parseNot(): PyVal { if (this.peek() === "not") { this.next(); return !truthy(this.parseNot()); } return this.parseCmp(); }
  parseCmp(): PyVal {
    let l = this.parseAdd();
    while (["==", "!=", "<", ">", "<=", ">="].includes(this.peek() ?? "")) {
      const op = this.next(); const r = this.parseAdd();
      l = op === "==" ? l === r : op === "!=" ? l !== r : op === "<" ? (l as number) < (r as number)
        : op === ">" ? (l as number) > (r as number) : op === "<=" ? (l as number) <= (r as number) : (l as number) >= (r as number);
    }
    return l;
  }
  parseAdd(): PyVal {
    let l = this.parseMul();
    while (this.peek() === "+" || this.peek() === "-") {
      const op = this.next(); const r = this.parseMul();
      if (op === "+") {
        if (typeof l === "number" && typeof r === "number") l = l + r;
        else if (typeof l === "string" && typeof r === "string") l = l + r;
        else if (Array.isArray(l) && Array.isArray(r)) l = [...l, ...r];
        else throw new Error("TypeError: unsupported operand types for +");
      } else {
        if (typeof l === "number" && typeof r === "number") l = l - r;
        else throw new Error("TypeError: unsupported operand types for -");
      }
    }
    return l;
  }
  parseMul(): PyVal {
    let l = this.parseUnary();
    while (["*", "/", "//", "%"].includes(this.peek() ?? "")) {
      const op = this.next(); const r = this.parseUnary();
      if (op === "*") {
        if (typeof l === "number" && typeof r === "number") l = l * r;
        else if (typeof l === "string" && typeof r === "number") l = l.repeat(Math.max(0, r));
        else throw new Error("TypeError: unsupported operand types for *");
      } else {
        if (typeof l !== "number" || typeof r !== "number") throw new Error("TypeError: unsupported operand types for " + op);
        if (op === "/") { if (r === 0) throw new Error("ZeroDivisionError: division by zero"); l = l / r; }
        else if (op === "//") l = Math.floor(l / r);
        else l = ((l % r) + r) % r;
      }
    }
    return l;
  }
  parseUnary(): PyVal {
    if (this.peek() === "-") { this.next(); const v = this.parseUnary(); if (typeof v !== "number") throw new Error("TypeError"); return -v; }
    return this.parsePow();
  }
  parsePow(): PyVal {
    const base = this.parsePostfix();
    if (this.peek() === "**") { this.next(); const e = this.parseUnary(); return Math.pow(base as number, e as number); }
    return base;
  }
  parsePostfix(): PyVal {
    let v = this.parsePrimary();
    while (this.peek() === "(" || this.peek() === "[") {
      if (this.peek() === "[") {
        this.next(); const idx = this.parse(); this.expect("]");
        if (!Array.isArray(v) && typeof v !== "string") throw new Error("TypeError: not subscriptable");
        const i = idx as number;
        const item = (v as Array<PyVal> | string)[i < 0 ? (v as PyVal[]).length + i : i];
        v = item as PyVal;
      } else {
        throw new Error("Only built-in functions may be called");
      }
    }
    return v;
  }
  parsePrimary(): PyVal {
    const t = this.peek();
    if (t === undefined) throw new Error("Unexpected end of expression");
    if (/^\d/.test(t)) { this.next(); return t.includes(".") ? parseFloat(t) : parseInt(t, 10); }
    if (t.startsWith('"') || t.startsWith("'")) { this.next(); return t.slice(1, -1); }
    if (t === "True") { this.next(); return true; }
    if (t === "False") { this.next(); return false; }
    if (t === "None") { this.next(); return null; }
    if (t === "[") {
      this.next();
      const arr: PyVal[] = [];
      if (this.peek() !== "]") {
        arr.push(this.parse());
        while (this.peek() === ",") { this.next(); if (this.peek() === "]") break; arr.push(this.parse()); }
      }
      this.expect("]");
      return arr;
    }
    if (t === "(") { this.next(); const v = this.parse(); this.expect(")"); return v; }
    if (/^[A-Za-z_]/.test(t)) {
      this.next();
      if (this.peek() === "(") {
        this.next();
        const args: PyVal[] = [];
        if (this.peek() !== ")") {
          args.push(this.parse());
          while (this.peek() === ",") { this.next(); args.push(this.parse()); }
        }
        this.expect(")");
        return this.callFn(t, args);
      }
      if (!(t in this.env)) throw new Error(`NameError: name '${t}' is not defined`);
      return this.env[t];
    }
    throw new Error(`Unexpected "${t}"`);
  }
  callFn(name: string, args: PyVal[]): PyVal {
    const num = (i: number) => {
      const v = args[i];
      if (typeof v !== "number") throw new Error(`TypeError: ${name}() expects a number`);
      return v;
    };
    switch (name) {
      case "print": this.out.push(args.map(pyStr).join(" ")); return null;
      case "len": { const v = args[0]; if (typeof v === "string" || Array.isArray(v)) return v.length; throw new Error("TypeError: len()"); }
      case "str": return pyStr(args[0]);
      case "int": { const v = args[0]; const n = typeof v === "number" ? Math.trunc(v) : parseInt(String(v), 10); if (Number.isNaN(n)) throw new Error("ValueError: int()"); return n; }
      case "float": { const n = parseFloat(pyStr(args[0])); if (Number.isNaN(n)) throw new Error("ValueError: float()"); return n; }
      case "sum": { const v = args[0]; if (!Array.isArray(v)) throw new Error("TypeError: sum()"); return v.reduce((a: number, b) => a + (b as number), 0); }
      case "abs": return Math.abs(num(0));
      case "round": return Math.round(num(0) * 100) / 100;
      case "max": return Math.max(...args.map((a) => a as number));
      case "min": return Math.min(...args.map((a) => a as number));
      case "range": {
        const a = args.length >= 2 ? num(0) : 0;
        const b = args.length >= 2 ? num(1) : num(0);
        const s = args.length >= 3 ? num(2) : 1;
        const arr: PyVal[] = [];
        for (let i = a; s > 0 ? i < b : i > b; i += s) { arr.push(i); if (arr.length > 10000) throw new Error("RangeError: range too large"); }
        return arr;
      }
      default: throw new Error(`NameError: '${name}' is not supported in the demo runner`);
    }
  }
}

function evalExpr(src: string, env: Env, out: string[]): PyVal {
  return new Parser(tokenize(src), env, out).parse();
}

type Stmt =
  | { k: "assign"; name: string; expr: string }
  | { k: "call"; expr: string }
  | { k: "for"; varName: string; iter: string; body: Stmt[] }
  | { k: "while"; cond: string; body: Stmt[] }
  | { k: "if"; branches: Array<{ cond: string | null; body: Stmt[] }> };

export function runPython(src: string): string {
  const out: string[] = [];
  const parsed: Array<{ indent: number; text: string }> = [];
  src.split("\n").forEach((raw) => {
    const text = stripComment(raw).replace(/\s+$/, "");
    if (!text.trim()) return;
    parsed.push({ indent: (text.match(/^ */) ?? [""])[0].length, text: text.trim() });
  });

  const childIndent = (i: number, parent: number): number => (i < parsed.length && parsed[i].indent > parent ? parsed[i].indent : parent + 4);

  function parseBlock(start: number, indent: number): [Stmt[], number] {
    const stmts: Stmt[] = [];
    let i = start;
    while (i < parsed.length && parsed[i].indent === indent) {
      const t = parsed[i].text;
      const forM = t.match(/^for\s+(\w+)\s+in\s+(.+):$/);
      const whileM = t.match(/^while\s+(.+):$/);
      const ifM = t.match(/^if\s+(.+):$/);
      const elifM = t.match(/^elif\s+(.+):$/);
      if (forM) {
        const [body, ni] = parseBlock(i + 1, childIndent(i + 1, indent));
        stmts.push({ k: "for", varName: forM[1], iter: forM[2], body }); i = ni;
      } else if (whileM) {
        const [body, ni] = parseBlock(i + 1, childIndent(i + 1, indent));
        stmts.push({ k: "while", cond: whileM[1], body }); i = ni;
      } else if (ifM || elifM) {
        const branches: Array<{ cond: string | null; body: Stmt[] }> = [];
        let cur = t; let j = i;
        for (;;) {
          const m = cur.match(/^(?:if|elif)\s+(.+):$/);
          const [body, ni] = parseBlock(j + 1, childIndent(j + 1, indent));
          branches.push({ cond: m ? m[1] : null, body });
          j = ni;
          if (j < parsed.length && parsed[j].indent === indent && /^elif\s+/.test(parsed[j].text)) { cur = parsed[j].text; continue; }
          if (j < parsed.length && parsed[j].indent === indent && /^else:$/.test(parsed[j].text)) {
            const [eb, eni] = parseBlock(j + 1, childIndent(j + 1, indent));
            branches.push({ cond: null, body: eb }); j = eni;
          }
          break;
        }
        stmts.push({ k: "if", branches }); i = j;
      } else {
        const assignM = t.match(/^(\w+)\s*=(?!=)\s*(.+)$/);
        if (assignM) stmts.push({ k: "assign", name: assignM[1], expr: assignM[2] });
        else stmts.push({ k: "call", expr: t });
        i++;
      }
    }
    if (i < parsed.length && parsed[i].indent > indent) throw new Error(`IndentationError near "${parsed[i].text}"`);
    return [stmts, i];
  }

  function exec(stmts: Stmt[], env: Env) {
    for (const s of stmts) {
      if (out.length > 400) throw new Error("Output limit reached (400 lines)");
      if (s.k === "assign") env[s.name] = evalExpr(s.expr, env, out);
      else if (s.k === "call") evalExpr(s.expr, env, out);
      else if (s.k === "for") {
        const iter = evalExpr(s.iter, env, out);
        const items: PyVal[] = Array.isArray(iter) ? iter : typeof iter === "string" ? (iter.split("") as PyVal[]) : [];
        for (const it of items) { env[s.varName] = it; exec(s.body, env); }
      } else if (s.k === "while") {
        let guard = 0;
        while (truthy(evalExpr(s.cond, env, out))) { exec(s.body, env); if (++guard > 5000) throw new Error("Loop limit reached — check your while condition"); }
      } else {
        for (const br of s.branches) {
          if (br.cond === null || truthy(evalExpr(br.cond, env, out))) { exec(br.body, env); break; }
        }
      }
    }
  }

  try {
    const [stmts] = parseBlock(0, parsed.length ? parsed[0].indent : 0);
    exec(stmts, {});
    return out.length ? out.join("\n") : "✓ Ran with no output";
  } catch (e) {
    return `Traceback (demo runner):\n  ${e instanceof Error ? e.message : String(e)}`;
  }
}

/* ═══ Mini SQL engine ═══ */
export function sqlRun(src: string): string {
  const results: string[] = [];
  const statements = src.split(";").map((s) => s.trim()).filter((s) => s && !s.startsWith("--"));
  if (statements.length === 0) return "— nothing to run —";
  for (const st of statements) {
    const m = st.match(/^SELECT\s+(.+?)\s+FROM\s+(\w+)(?:\s+WHERE\s+(.+?))?(?:\s+ORDER\s+BY\s+(\w+)(?:\s+(ASC|DESC))?)?(?:\s+LIMIT\s+(\d+))?$/is);
    if (!m) { results.push(`⚠ Cannot parse: "${st.slice(0, 60)}…"`); continue; }
    const [, colsRaw, tableRaw, whereRaw, orderCol, orderDir, limitRaw] = m;
    const tableKey = Object.keys(SQL_TABLES).find((k) => k.toLowerCase() === tableRaw.toLowerCase());
    if (!tableKey) { results.push(`⚠ Table "${tableRaw}" not found. Available: ${Object.keys(SQL_TABLES).join(", ")}`); continue; }
    const table = SQL_TABLES[tableKey];
    let rows = [...table.rows];
    if (whereRaw) {
      const conds = whereRaw.split(/\s+AND\s+/i);
      for (const c of conds) {
        const cm = c.trim().match(/^(\w+)\s*(=|!=|<>|>=|<=|>|<|LIKE)\s*(?:'([^']*)'|([\d.]+))$/i);
        if (!cm) { results.push(`⚠ Cannot parse WHERE "${c}"`); continue; }
        const [, col, op, strVal, numVal] = cm;
        const val: string | number = strVal !== undefined ? strVal : parseFloat(numVal);
        rows = rows.filter((r) => {
          const cell = r[col];
          if (cell === undefined) return false;
          switch (op.toUpperCase()) {
            case "=": return String(cell).toLowerCase() === String(val).toLowerCase();
            case "!=": case "<>": return String(cell).toLowerCase() !== String(val).toLowerCase();
            case ">": return Number(cell) > Number(val);
            case "<": return Number(cell) < Number(val);
            case ">=": return Number(cell) >= Number(val);
            case "<=": return Number(cell) <= Number(val);
            case "LIKE": return String(cell).toLowerCase().includes(String(val).replace(/%/g, "").toLowerCase());
            default: return true;
          }
        });
      }
    }
    const countMode = /COUNT\(\*\)/i.test(colsRaw);
    if (orderCol) {
      rows.sort((a, b) => {
        const av = a[orderCol], bv = b[orderCol];
        const cmp = typeof av === "number" && typeof bv === "number" ? av - bv : String(av).localeCompare(String(bv));
        return orderDir?.toUpperCase() === "DESC" ? -cmp : cmp;
      });
    }
    if (limitRaw) rows = rows.slice(0, parseInt(limitRaw, 10));
    if (countMode) {
      results.push(`┌─ COUNT(*) FROM ${tableKey} ─\n│  ${rows.length} row${rows.length !== 1 ? "s" : ""}\n└─`);
      continue;
    }
    const cols = colsRaw.trim() === "*" ? table.cols : colsRaw.split(",").map((c) => c.trim());
    const widths = cols.map((c) => Math.max(c.length, ...rows.map((r) => String(r[c] ?? "—").length)));
    const line = (cells: string[]) => "│ " + cells.map((c, i) => c.padEnd(widths[i])).join(" │ ") + " │";
    const sep = "├─" + widths.map((w) => "─".repeat(w)).join("─┼─") + "─┤";
    const body = [
      "┌─" + widths.map((w) => "─".repeat(w)).join("─┬─") + "─┐",
      line(cols), sep,
      ...rows.map((r) => line(cols.map((c) => String(r[c] ?? "—")))),
      "└─" + widths.map((w) => "─".repeat(w)).join("─┴─") + "─┘",
      `${rows.length} row${rows.length !== 1 ? "s" : ""} returned`,
    ];
    results.push(body.join("\n"));
  }
  return results.join("\n\n");
}

/* ═══ Playground component ═══ */
type Lang = "python" | "sql" | "html";

export function CodePlayground({ compact }: { compact?: boolean }) {
  const [lang, setLang] = useState<Lang>("python");
  const [py, setPy] = useState(SAMPLE_PYTHON);
  const [sql, setSql] = useState(SAMPLE_SQL);
  const [html, setHtml] = useState(SAMPLE_HTML.html);
  const [css, setCss] = useState(SAMPLE_HTML.css);
  const [js, setJs] = useState(SAMPLE_HTML.js);
  const [output, setOutput] = useState("");
  const [htmlTab, setHtmlTab] = useState<"html" | "css" | "js">("html");
  const [frameDoc, setFrameDoc] = useState("");
  const frameTimer = useRef<number | null>(null);

  const srcDoc = useMemo(() => `<!doctype html><html><head><style>${css}</style></head><body>${html}<script>${js.replace(/<\/script>/g, "<\\/script>")}<\/script></body></html>`, [html, css, js]);

  useEffect(() => {
    if (lang !== "html") return;
    if (frameTimer.current) window.clearTimeout(frameTimer.current);
    frameTimer.current = window.setTimeout(() => setFrameDoc(srcDoc), 500);
    return () => { if (frameTimer.current) window.clearTimeout(frameTimer.current); };
  }, [srcDoc, lang]);

  const run = () => {
    if (lang === "python") setOutput(runPython(py));
    else if (lang === "sql") setOutput(sqlRun(sql));
  };

  useEffect(() => { if (lang === "python") setOutput(""); }, [lang]);

  const editor =
    lang === "html" ? (
      <div className="flex h-full flex-col">
        <div className="flex gap-1 border-b border-ink-800 px-2 pt-1.5">
          {(["html", "css", "js"] as const).map((t) => (
            <button key={t} onClick={() => setHtmlTab(t)}
              className={cx("rounded-t-md px-2.5 py-1 font-mono text-[11px] font-bold uppercase", htmlTab === t ? "bg-ink-800 text-emerald-300" : "text-ink-400 hover:text-ink-200")}>
              {t}
            </button>
          ))}
        </div>
        {htmlTab === "html" && <textarea value={html} onChange={(e) => setHtml(e.target.value)} spellCheck={false} className="code-area" />}
        {htmlTab === "css" && <textarea value={css} onChange={(e) => setCss(e.target.value)} spellCheck={false} className="code-area" />}
        {htmlTab === "js" && <textarea value={js} onChange={(e) => setJs(e.target.value)} spellCheck={false} className="code-area" />}
      </div>
    ) : (
      <textarea
        value={lang === "python" ? py : sql}
        onChange={(e) => (lang === "python" ? setPy(e.target.value) : setSql(e.target.value))}
        spellCheck={false}
        className="code-area"
      />
    );

  return (
    <div className={cx("overflow-hidden rounded-xl border border-ink-800 bg-ink-950", compact ? "" : "shadow-xl shadow-ink-950/30")}>
      <style>{`.code-area{flex:1;width:100%;resize:none;background:transparent;color:#dbe4f0;font-family:var(--font-mono);font-size:12px;line-height:1.65;padding:12px 14px;outline:none;white-space:pre;}`}</style>
      <div className="flex flex-wrap items-center gap-2 border-b border-ink-800 bg-ink-900/70 px-3 py-2">
        <TerminalSquare size={14} className="text-brand-400" />
        <Seg
          size="sm"
          value={lang}
          onChange={(v) => setLang(v)}
          options={[
            { value: "python", label: "Python" }, { value: "sql", label: "SQL" }, { value: "html", label: "HTML · CSS · JS" },
          ]}
        />
        {lang === "python" && (
          <select
            value={py === SAMPLE_PYTHON ? "a" : "b"}
            onChange={(e) => setPy(e.target.value === "a" ? SAMPLE_PYTHON : SAMPLE_PYTHON_2)}
            className="rounded-md border border-ink-700 bg-ink-900 px-2 py-1 text-[11px] font-semibold text-ink-300 outline-none"
          >
            <option value="a">Sample · Truth table + fees</option>
            <option value="b">Sample · Marks analysis</option>
          </select>
        )}
        <div className="ml-auto flex gap-1.5">
          {lang !== "html" && (
            <>
              <Btn size="sm" variant="ghost" className="text-ink-400 hover:bg-ink-800 hover:text-white" icon={<RotateCcw size={12} />}
                onClick={() => (lang === "python" ? setPy(SAMPLE_PYTHON) : setSql(SAMPLE_SQL))}>
                Reset
              </Btn>
              <Btn size="sm" variant="primary" icon={<Play size={12} />} onClick={run}>Run</Btn>
            </>
          )}
          {lang === "html" && <span className="self-center text-[10px] font-semibold uppercase tracking-widest text-emerald-400">● live preview</span>}
        </div>
      </div>
      <div className="grid md:grid-cols-2" style={{ height: compact ? 300 : 340 }}>
        <div className="flex min-h-0 flex-col border-ink-800 md:border-r">{editor}</div>
        <div className="flex min-h-0 flex-col">
          <p className="border-b border-ink-800 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-500">
            {lang === "html" ? "Rendered output" : "stdout"}
          </p>
          {lang === "html" ? (
            <iframe title="preview" sandbox="allow-scripts" srcDoc={frameDoc} className="w-full flex-1 border-0 bg-white" />
          ) : (
            <pre className={cx("flex-1 overflow-auto whitespace-pre-wrap px-3.5 py-3 font-mono text-[12px] leading-relaxed", output.startsWith("Traceback") || output.includes("⚠") ? "text-red-400" : "text-emerald-300")}>
              {output || <span className="text-ink-600"># press Run to execute {lang === "python" ? "Python" : "SQL"}…</span>}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}
