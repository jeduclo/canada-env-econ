"use client";
import { useMemo, useState } from "react";
import ChartFrame from "@/components/ChartFrame";
import ScatterPlot from "@/components/charts/ScatterPlot";
import { fmt, fmtCompact, fmtSigned } from "@/lib/format";
import { pearson, polyfit } from "@/lib/stats";

type Row = { c: string; iso: string; y: number; pop: number; gdppc: number; co2pc: number | null; ghgpc: number | null; energypc: number | null; lowcarb: number | null };
type VarKey = "gdppc" | "co2pc" | "ghgpc" | "energypc" | "lowcarb";
interface Props {
  rows: Row[];
  years: number[];
  variables: Record<VarKey, { label: string; unit: string; log: boolean }>;
  meta: { source: string; url: string };
}

export default function Lab({ rows, years, variables, meta }: Props) {
  const [year, setYear] = useState(years[years.length - 1]);
  const [xv, setXv] = useState<VarKey>("gdppc");
  const [yv, setYv] = useState<VarKey>("co2pc");
  const [xLog, setXLog] = useState(true);
  const [yLog, setYLog] = useState(true);
  const [model, setModel] = useState<"none" | "linear" | "quadratic">("quadratic");
  const [focus, setFocus] = useState("Canada");

  const countries = useMemo(() => [...new Set(rows.map((r) => r.c))].sort(), [rows]);
  const sample = useMemo(
    () => rows.filter((r) => r.y === year && r[xv] !== null && r[yv] !== null && (!xLog || (r[xv] as number) > 0) && (!yLog || (r[yv] as number) > 0)),
    [rows, year, xv, yv, xLog, yLog],
  );
  const tx = (v: number) => (xLog ? Math.log(v) : v);
  const ty = (v: number) => (yLog ? Math.log(v) : v);
  const inv = (v: number) => (yLog ? Math.exp(v) : v);

  const stats = useMemo(() => {
    const X = sample.map((r) => tx(r[xv] as number));
    const Y = sample.map((r) => ty(r[yv] as number));
    const fit = model === "none" ? null : polyfit(X, Y, model === "linear" ? 1 : 2);
    const r = sample.length > 2 ? pearson(X, Y) : NaN;
    let line: { x: number; y: number }[] = [];
    let turning: number | null = null;
    if (fit) {
      const lo = Math.min(...X), hi = Math.max(...X);
      line = Array.from({ length: 60 }, (_, i) => {
        const x = lo + ((hi - lo) * i) / 59;
        return { x: xLog ? Math.exp(x) : x, y: inv(fit.predict(x)) };
      });
      if (model === "quadratic" && fit.coef[2] < 0) {
        const t = -fit.coef[1] / (2 * fit.coef[2]);
        if (t > lo && t < hi) turning = xLog ? Math.exp(t) : t;
      }
    }
    const f = sample.find((s) => s.c === focus);
    const resid = fit && f ? ty(f[yv] as number) - fit.predict(tx(f[xv] as number)) : null;
    return { fit, r, line, turning, focusRow: f, resid };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sample, model, xLog, yLog, focus, xv, yv]);

  const X = variables[xv];
  const Y = variables[yv];
  const xName = xLog ? `ln(${X.label})` : X.label;
  const yName = yLog ? `ln(${Y.label})` : Y.label;
  const fmtAxis = (k: VarKey) => (v: number) => (k === "gdppc" ? `$${fmtCompact(v)}` : k === "energypc" ? fmtCompact(v) : fmt(v, v < 0.1 ? 2 : v < 10 ? 1 : 0));

  const setVar = (axis: "x" | "y", k: VarKey) => {
    if (axis === "x") { setXv(k); setXLog(variables[k].log); } else { setYv(k); setYLog(variables[k].log); }
  };

  const fit = stats.fit;
  const eq = fit
    ? model === "linear"
      ? `${yName} = ${fmt(fit.coef[0], 3)} ${fit.coef[1] < 0 ? "−" : "+"} ${fmt(Math.abs(fit.coef[1]), 3)} × ${xName}`
      : `${yName} = ${fmt(fit.coef[0], 2)} ${fit.coef[1] < 0 ? "−" : "+"} ${fmt(Math.abs(fit.coef[1]), 3)} × ${xName} ${fit.coef[2] < 0 ? "−" : "+"} ${fmt(Math.abs(fit.coef[2]), 4)} × ${xName}²`
    : "";

  return (
    <ChartFrame
      title={`${Y.label} against ${X.label}, ${year}`}
      subtitle={`${sample.length} countries with at least 1 million people. Axes are on a ${xLog || yLog ? "log" : "linear"} scale${xLog && yLog ? " (both)" : ""}; the model is fitted to the transformed values.`}
      source={{ label: meta.source, url: meta.url }}
      rows={sample}
      columns={[
        { key: "c", label: "Country" }, { key: "iso", label: "ISO" }, { key: "y", label: "Year" }, { key: "pop", label: "Population", format: (v) => fmt(v as number, 0) },
        { key: xv, label: `${X.label} (${X.unit})`, format: (v) => fmt(v as number, 2) }, { key: yv, label: `${Y.label} (${Y.unit})`, format: (v) => fmt(v as number, 2) },
      ]}
      csvName={`lab_${xv}_${yv}_${year}`}
    >
      <div className="controls">
        <label className="control">Year
          <select value={year} onChange={(e) => setYear(Number(e.target.value))}>{years.map((y) => <option key={y} value={y}>{y}</option>)}</select>
        </label>
        <label className="control">x
          <select value={xv} onChange={(e) => setVar("x", e.target.value as VarKey)}>{Object.entries(variables).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select>
        </label>
        <label className="control"><input type="checkbox" checked={xLog} onChange={(e) => setXLog(e.target.checked)} /> log x</label>
        <label className="control">y
          <select value={yv} onChange={(e) => setVar("y", e.target.value as VarKey)}>{Object.entries(variables).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select>
        </label>
        <label className="control"><input type="checkbox" checked={yLog} onChange={(e) => setYLog(e.target.checked)} /> log y</label>
        <div className="segmented" role="group" aria-label="Model">
          {(["none", "linear", "quadratic"] as const).map((m) => (
            <button key={m} type="button" aria-pressed={model === m} onClick={() => setModel(m)}>{m === "none" ? "No fit" : m === "linear" ? "Linear" : "Quadratic (EKC)"}</button>
          ))}
        </div>
        <label className="control">Highlight
          <select value={focus} onChange={(e) => setFocus(e.target.value)}>{countries.map((c) => <option key={c} value={c}>{c}</option>)}</select>
        </label>
      </div>

      <ScatterPlot height={440} xLog={xLog} yLog={yLog}
        points={sample.map((r) => ({ x: r[xv] as number, y: r[yv] as number, label: r.c, highlight: r.c === focus }))}
        fit={stats.line} xLabel={`${X.label} (${X.unit})`} yLabel={`${Y.label} (${Y.unit})`} xFormat={fmtAxis(xv)} yFormat={fmtAxis(yv)} />

      <div className="lab-stats" aria-live="polite">
        <div className="lab-stat"><b>{sample.length}</b><span>observations</span></div>
        <div className="lab-stat"><b>{Number.isFinite(stats.r) ? fmt(stats.r, 2) : "–"}</b><span>correlation r ({xLog ? "log " : ""}x, {yLog ? "log " : ""}y)</span></div>
        <div className="lab-stat"><b>{fit ? fmt(fit.r2, 2) : "–"}</b><span>R² of the {model === "none" ? "model" : model} fit</span></div>
        <div className="lab-stat"><b>{stats.turning ? (xv === "gdppc" ? `$${fmt(stats.turning, 0)}` : fmt(stats.turning, 1)) : "–"}</b><span>turning point of the curve{model === "quadratic" && !stats.turning ? " (none in range)" : ""}</span></div>
        <div className="lab-stat"><b>{stats.resid !== null ? (yLog ? `${fmtSigned((Math.exp(stats.resid) - 1) * 100, 0)}%` : fmtSigned(stats.resid, 2)) : "–"}</b><span>{focus} vs the fitted value</span></div>
      </div>
      {fit && (
        <div className="eq">
          <div>{eq}</div>
          <div style={{ marginTop: 6, color: "var(--ink-2)", fontSize: "var(--step--1)" }}>
            Standard errors: {fit.se.map((s, i) => `b${i} ± ${fmt(s, i === 2 ? 4 : 3)}`).join(", ")}. A coefficient more than about twice its standard error is conventionally ‘significant’ at the 5% level.
          </div>
        </div>
      )}
    </ChartFrame>
  );
}
