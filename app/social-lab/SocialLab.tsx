"use client";
import { useMemo, useState } from "react";
import ChartFrame from "@/components/ChartFrame";
import ScatterPlot from "@/components/charts/ScatterPlot";
import { PROVINCES, fmt, fmtFixed, fmtSigned } from "@/lib/format";
import { pearson, polyfit } from "@/lib/stats";

type Row = Record<string, number | string | null> & { code: string; pop: number };
type Vars = Record<string, { label: string; unit: string }>;

export default function SocialLab({ rows, variables }: { rows: Row[]; variables: Vars }) {
  const keys = Object.keys(variables);
  const [xv, setXv] = useState("poverty");
  const [yv, setYv] = useState("foodInsecurity");
  const [terr, setTerr] = useState(false);
  const [focus, setFocus] = useState("ON");

  const sample = useMemo(
    () => rows.filter((r) => (terr || !["YT", "NT", "NU"].includes(r.code)) && r[xv] !== null && r[yv] !== null && r[xv] !== undefined && r[yv] !== undefined),
    [rows, xv, yv, terr],
  );
  const X = sample.map((r) => r[xv] as number);
  const Y = sample.map((r) => r[yv] as number);
  const fit = sample.length > 2 ? polyfit(X, Y, 1) : null;
  const r = sample.length > 2 ? pearson(X, Y) : NaN;
  const lo = Math.min(...X), hi = Math.max(...X);
  const line = fit ? [lo, hi].map((x) => ({ x, y: fit.predict(x) })) : [];
  const f = sample.find((s) => s.code === focus);
  const resid = fit && f ? (f[yv] as number) - fit.predict(f[xv] as number) : null;
  const vx = variables[xv];
  const vy = variables[yv];
  const fmtAxis = (k: string) => (v: number) => (k === "medianIncome" ? `$${fmt(v / 1000, 0)}k` : fmt(v, v < 10 ? 1 : 0));
  const t = fit ? fit.coef[1] / fit.se[1] : NaN;

  return (
    <ChartFrame
      title={`${vy.label} against ${vx.label}`}
      subtitle={`Each dot is a province${terr ? " or territory" : ""}, sized by population. Line: ordinary least squares fit, unweighted.`}
      source={{ label: "Statistics Canada; CMHC; Housing, Infrastructure and Communities Canada; Food Banks Canada; ECCC", url: "https://www150.statcan.gc.ca/n1/daily-quotidien/260429/dq260429a-eng.htm" }}
      rows={rows}
      columns={[{ key: "code", label: "Province or territory", format: (v) => PROVINCES[v as string] },
        ...keys.map((k) => ({ key: k, label: `${variables[k].label} (${variables[k].unit})`, format: (v: unknown) => (v === null || v === undefined ? "–" : fmt(v as number, 1)) }))]}
      csvName="social_indicators_by_province"
    >
      <div className="controls">
        <label className="control">x
          <select value={xv} onChange={(e) => setXv(e.target.value)}>{keys.map((k) => <option key={k} value={k}>{variables[k].label}</option>)}</select>
        </label>
        <label className="control">y
          <select value={yv} onChange={(e) => setYv(e.target.value)}>{keys.map((k) => <option key={k} value={k}>{variables[k].label}</option>)}</select>
        </label>
        <label className="control"><input type="checkbox" checked={terr} onChange={(e) => setTerr(e.target.checked)} /> Include territories</label>
        <label className="control">Highlight
          <select value={focus} onChange={(e) => setFocus(e.target.value)}>{rows.map((r) => <option key={r.code} value={r.code}>{PROVINCES[r.code]}</option>)}</select>
        </label>
      </div>
      <ScatterPlot labelAll height={420} sizeRange={[60, 700]}
        points={sample.map((s) => ({ x: s[xv] as number, y: s[yv] as number, label: s.code, size: s.pop, highlight: s.code === focus }))}
        fit={line} xLabel={`${vx.label} (${vx.unit})`} yLabel={`${vy.label} (${vy.unit})`} xFormat={fmtAxis(xv)} yFormat={fmtAxis(yv)} />
      <div className="lab-stats" aria-live="polite">
        <div className="lab-stat"><b>{sample.length}</b><span>observations</span></div>
        <div className="lab-stat"><b>{Number.isFinite(r) ? fmtFixed(r, 2) : "–"}</b><span>correlation r</span></div>
        <div className="lab-stat"><b>{fit ? fmtFixed(fit.r2, 2) : "–"}</b><span>R²</span></div>
        <div className="lab-stat"><b>{fit ? fmtFixed(t, 1) : "–"}</b><span>t-statistic of the slope (|t| above about 2.3 is significant at 5% with ten observations)</span></div>
        <div className="lab-stat"><b>{resid !== null ? fmtSigned(resid, 1) : "–"}</b><span>{PROVINCES[focus]}: actual minus fitted ({vy.unit})</span></div>
      </div>
      {fit && (
        <p className="eq">
          {vy.label} = {fmt(fit.coef[0], 2)} {fit.coef[1] < 0 ? "−" : "+"} {fmt(Math.abs(fit.coef[1]), xv === "medianIncome" ? 5 : 3)} × {vx.label}
          <span style={{ display: "block", marginTop: 6, color: "var(--ink-2)", fontSize: "var(--step--1)" }}>
            Slope standard error: {fmt(fit.se[1], xv === "medianIncome" ? 5 : 3)}. With so few observations, one province can change the result: toggle the territories and watch.
          </span>
        </p>
      )}
    </ChartFrame>
  );
}
