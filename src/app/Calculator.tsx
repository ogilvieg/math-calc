"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Percent, Ratio, ClipboardCopy, Check, Eraser } from "lucide-react";

/* ───── helpers ───── */
const sanitize = (v: string) => v.replace(/[^0-9.]/g, "").replace(/(\..*)\./g, "$1");

const fmt = (n: number): string => {
  if (!isFinite(n)) return "";
  return parseFloat(n.toFixed(10)).toString();
};

type Mode = "pct" | "ratio";

/* ───── component ───── */
export default function Calculator() {
  const [mode, setMode] = useState<Mode>("pct");

  /* Percentage fields: Part / Whole = Percent / 100 */
  const [part, setPart] = useState("");
  const [whole, setWhole] = useState("");
  const [percent, setPercent] = useState("");

  /* Ratio fields: A / B = C / D */
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [c, setC] = useState("");
  const [d, setD] = useState("");

  const [log, setLog] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [result, setResult] = useState("");
  const logRef = useRef<HTMLDivElement>(null);

  const pushLog = useCallback((lines: string[]) => {
    setLog((prev) => [...prev, ...lines]);
  }, []);

  /* auto-scroll console */
  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [log]);

  /* ── percentage solver ── */
  useEffect(() => {
    if (mode !== "pct") return;
    const p = part ? parseFloat(part) : null;
    const w = whole ? parseFloat(whole) : null;
    const pc = percent ? parseFloat(percent) : null;
    const filled = [p, w, pc].filter((v) => v !== null);
    if (filled.length !== 2) {
      setResult("");
      return;
    }

    const lines: string[] = ["─── Percentage Mode ───", "Formula: Part / Whole = Percent / 100"];

    if (p === null && w !== null && pc !== null) {
      // solve Part
      if (w === 0 && pc === 0) { setResult("0"); lines.push(`Part = 0 (both Whole and % are 0)`); pushLog(lines); return; }
      lines.push(`Solve for Part: P = (W × %) / 100`);
      lines.push(`P = (${w} × ${pc}) / 100`);
      const res = (w * pc) / 100;
      lines.push(`P = ${fmt(res)}`);
      setResult(fmt(res));
    } else if (w === null && p !== null && pc !== null) {
      // solve Whole
      if (pc === 0) { lines.push("⚠ Cannot solve: dividing by 0% is undefined"); setResult(""); pushLog(lines); return; }
      lines.push(`Solve for Whole: W = (P × 100) / %`);
      lines.push(`W = (${p} × 100) / ${pc}`);
      const res = (p * 100) / pc;
      lines.push(`W = ${fmt(res)}`);
      setResult(fmt(res));
    } else if (pc === null && p !== null && w !== null) {
      // solve Percent
      if (w === 0) { lines.push("⚠ Cannot solve: dividing by Whole=0 is undefined"); setResult(""); pushLog(lines); return; }
      lines.push(`Solve for Percent: % = (P × 100) / W`);
      lines.push(`% = (${p} × 100) / ${w}`);
      const res = (p * 100) / w;
      lines.push(`% = ${fmt(res)}`);
      setResult(fmt(res));
    }
    pushLog(lines);
  }, [mode, part, whole, percent, pushLog]);

  /* ── ratio solver ── */
  useEffect(() => {
    if (mode !== "ratio") return;
    const va = a ? parseFloat(a) : null;
    const vb = b ? parseFloat(b) : null;
    const vc = c ? parseFloat(c) : null;
    const vd = d ? parseFloat(d) : null;
    const filled = [va, vb, vc, vd].filter((v) => v !== null);
    if (filled.length !== 3) {
      setResult("");
      return;
    }

    const lines: string[] = ["─── Ratio Mode ───", "Formula: A / B = C / D  →  A × D = B × C"];

    if (va === null && vb !== null && vc !== null && vd !== null) {
      if (vd === 0) { lines.push("⚠ Cannot solve: D=0 → division by zero"); setResult(""); pushLog(lines); return; }
      lines.push(`Solve for A: A = (B × C) / D`);
      lines.push(`A = (${vb} × ${vc}) / ${vd}`);
      const res = (vb * vc) / vd;
      lines.push(`A = ${fmt(res)}`);
      setResult(fmt(res));
    } else if (vb === null && va !== null && vc !== null && vd !== null) {
      if (vc === 0) { lines.push("⚠ Cannot solve: C=0 → division by zero"); setResult(""); pushLog(lines); return; }
      lines.push(`Solve for B: B = (A × D) / C`);
      lines.push(`B = (${va} × ${vd}) / ${vc}`);
      const res = (va * vd) / vc;
      lines.push(`B = ${fmt(res)}`);
      setResult(fmt(res));
    } else if (vc === null && va !== null && vb !== null && vd !== null) {
      if (vb === 0) { lines.push("⚠ Cannot solve: B=0 → division by zero"); setResult(""); pushLog(lines); return; }
      lines.push(`Solve for C: C = (A × D) / B`);
      lines.push(`C = (${va} × ${vd}) / ${vb}`);
      const res = (va * vd) / vb;
      lines.push(`C = ${fmt(res)}`);
      setResult(fmt(res));
    } else if (vd === null && va !== null && vb !== null && vc !== null) {
      if (va === 0) { lines.push("⚠ Cannot solve: A=0 → division by zero"); setResult(""); pushLog(lines); return; }
      lines.push(`Solve for D: D = (B × C) / A`);
      lines.push(`D = (${vb} × ${vc}) / ${va}`);
      const res = (vb * vc) / va;
      lines.push(`D = ${fmt(res)}`);
      setResult(fmt(res));
    }
    pushLog(lines);
  }, [mode, a, b, c, d, pushLog]);

  const clearAll = () => {
    setPart(""); setWhole(""); setPercent("");
    setA(""); setB(""); setC(""); setD("");
    setResult(""); setLog([]);
  };

  const copyResult = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  /* ── input builder ── */
  const Field = ({ label, value, setter }: { label: string; value: string; setter: (v: string) => void }) => (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-zinc-400 uppercase tracking-wider">{label}</label>
      <input
        type="text"
        inputMode="decimal"
        value={value}
        onChange={(e) => setter(sanitize(e.target.value))}
        placeholder="—"
        className="w-full rounded-lg border border-zinc-700 bg-zinc-800/80 px-3 py-3 text-lg text-white placeholder-zinc-600 outline-none ring-0 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
      />
    </div>
  );

  return (
    <div className="flex flex-col h-full max-h-full overflow-hidden select-none">
      {/* ── Header + Tabs ── */}
      <header className="shrink-0 flex items-center justify-between px-4 pt-4 pb-2">
        <h1 className="text-lg font-semibold tracking-tight text-white">Math Calc</h1>
        <button onClick={clearAll} className="flex items-center gap-1.5 rounded-lg bg-zinc-800 px-3 py-2 text-xs font-medium text-zinc-400 active:bg-zinc-700 transition-colors">
          <Eraser size={14} /> Clear
        </button>
      </header>

      <nav className="shrink-0 flex gap-2 px-4 pb-3">
        <button
          onClick={() => setMode("pct")}
          className={`flex-1 flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition-colors ${
            mode === "pct" ? "bg-indigo-600 text-white" : "bg-zinc-800 text-zinc-400 active:bg-zinc-700"
          }`}
        >
          <Percent size={16} /> Percentages
        </button>
        <button
          onClick={() => setMode("ratio")}
          className={`flex-1 flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition-colors ${
            mode === "ratio" ? "bg-indigo-600 text-white" : "bg-zinc-800 text-zinc-400 active:bg-zinc-700"
          }`}
        >
          <Ratio size={16} /> Ratios
        </button>
      </nav>

      {/* ── Input Fields ── */}
      <section className="shrink-0 px-4 pb-3">
        {mode === "pct" ? (
          <div className="grid grid-cols-3 gap-3">
            <Field label="Part (P)" value={part} setter={setPart} />
            <Field label="Whole (W)" value={whole} setter={setWhole} />
            <Field label="Percent (%)" value={percent} setter={setPercent} />
          </div>
        ) : (
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-3">
              <Field label="A" value={a} setter={setA} />
              <Field label="B" value={b} setter={setB} />
            </div>
            <div className="flex items-center justify-center text-zinc-500 text-xs font-mono">=</div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="C" value={c} setter={setC} />
              <Field label="D" value={d} setter={setD} />
            </div>
          </div>
        )}
      </section>

      {/* ── Result ── */}
      <section className="shrink-0 mx-4 mb-3 flex items-center justify-between rounded-xl bg-zinc-800/60 border border-zinc-700 px-4 py-3">
        <div className="min-w-0">
          <p className="text-[10px] uppercase tracking-widest text-zinc-500 mb-0.5">Result</p>
          <p className="text-2xl font-bold text-emerald-400 truncate font-mono">
            {result || <span className="text-zinc-600">—</span>}
          </p>
        </div>
        <button
          onClick={copyResult}
          disabled={!result}
          className="ml-3 shrink-0 flex items-center gap-1.5 rounded-lg bg-zinc-700 px-3 py-2 text-xs font-medium text-zinc-300 disabled:opacity-30 active:bg-zinc-600 transition-colors"
        >
          {copied ? <Check size={14} className="text-emerald-400" /> : <ClipboardCopy size={14} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </section>

      {/* ── Console ── */}
      <section className="flex-1 min-h-0 mx-4 mb-4 flex flex-col rounded-xl border border-zinc-700 bg-zinc-900 overflow-hidden">
        <div className="shrink-0 flex items-center justify-between border-b border-zinc-800 px-3 py-1.5">
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 font-semibold">Console</span>
        </div>
        <div ref={logRef} className="flex-1 overflow-y-auto px-3 py-2 font-mono text-xs leading-relaxed text-zinc-400">
          {log.length === 0 ? (
            <p className="text-zinc-600 italic">Enter values to see step-by-step working&hellip;</p>
          ) : (
            log.map((line, i) => (
              <div key={i} className={line.startsWith("─") ? "text-indigo-400 font-semibold mt-2 first:mt-0" : line.startsWith("⚠") ? "text-amber-400" : ""}>
                {line}
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
