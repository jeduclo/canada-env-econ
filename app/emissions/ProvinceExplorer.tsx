"use client";
import { useMemo, useState } from "react";
import ChartFrame from "@/components/ChartFrame";
import Bars from "@/components/charts/Bars";
import ProvinceMap from "@/components/charts/ProvinceMap";
import { PROVINCES, fmt, fmtSigned } from "@/lib/format";

interface Row { code: string; ghg1990: number | null; ghg2005: number; ghg2024: number; change2005pct: number; perCapita: number; perGdp: number; pop2024: number; gdp2024: number; gdpPerCapita: number }

const METRICS = {
  perCapita: { label: "Tonnes per person, 2024", short: "t per person", digits: 1, thresholds: [10, 15, 20, 30, 45] },
  perGdp: { label: "Tonnes per $1 million of GDP, 2024", short: "t per $1M GDP", digits: 0, thresholds: [150, 200, 300, 450, 600] },
  ghg2024: { label: "Total emissions, 2024 (Mt)", short: "Mt", digits: 1, thresholds: [2, 15, 30, 80, 150] },
  change2005pct: { label: "Change since 2005 (%)", short: "%", digits: 1, thresholds: [] },
} as const;
type Metric = keyof typeof METRICS;

export default function ProvinceExplorer({ rows, meta }: { rows: Row[]; meta: { source: string; url: string; popSource: string; gdpSource: string } }) {
  const [metric, setMetric] = useState<Metric>("perCapita");
  const [selected, setSelected] = useState<string | null>(null);
  const m = METRICS[metric];
  const sorted = useMemo(() => [...rows].sort((a, b) => (b[metric] as number) - (a[metric] as number)), [rows, metric]);
  const values = Object.fromEntries(rows.map((r) => [r.code, r[metric] as number]));
  const fmtV = (v: number | null) => (v === null ? "–" : metric === "change2005pct" ? `${fmtSigned(v, 1)}%` : `${fmt(v, m.digits)} ${m.short}`);
  const sel = rows.find((r) => r.code === selected);

  return (
    <ChartFrame
      title="Emissions by province and territory"
      subtitle="Choose a measure. Totals, per-person and per-dollar views tell very different stories. Click a province for its numbers."
      source={{ label: `${meta.source}; population and GDP: Statistics Canada`, url: meta.url }}
      rows={rows}
      columns={[
        { key: "code", label: "Province", format: (v) => PROVINCES[v as string] },
        { key: "ghg1990", label: "GHG 1990 (Mt)", format: (v) => fmt(v as number, 1) },
        { key: "ghg2005", label: "GHG 2005 (Mt)", format: (v) => fmt(v as number, 1) },
        { key: "ghg2024", label: "GHG 2024 (Mt)", format: (v) => fmt(v as number, 1) },
        { key: "change2005pct", label: "Change since 2005 (%)", format: (v) => fmtSigned(v as number, 1) },
        { key: "perCapita", label: "t per person", format: (v) => fmt(v as number, 1) },
        { key: "perGdp", label: "t per $1M GDP", format: (v) => fmt(v as number, 0) },
        { key: "pop2024", label: "Population 2024", format: (v) => fmt(v as number, 0) },
        { key: "gdp2024", label: "GDP 2024 ($M)", format: (v) => fmt(v as number, 0) },
      ]}
      csvName="ghg_by_province"
      tools={
        <label className="control">
          <span className="visually-hidden">Measure</span>
          <select value={metric} onChange={(e) => setMetric(e.target.value as Metric)}>
            {Object.entries(METRICS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </label>
      }
    >
      <div className="two-col-even">
        <div>
          {metric === "change2005pct" ? (
            <div className="callout" style={{ marginBottom: 12 }}>
              Change is shown as a ranked bar chart: blue bars fell, red bars rose. A map would hide the sign.
            </div>
          ) : (
            <ProvinceMap mode="sequential" values={values} thresholds={[...m.thresholds]} legendTitle={m.label} format={fmtV}
              selected={selected} onSelect={setSelected}
              extra={(code) => { const r = rows.find((x) => x.code === code); return r ? `${fmt(r.ghg2024, 1)} Mt total, ${fmt(r.pop2024 / 1e6, 2)} M people` : null; }} />
          )}
          {sel && (
            <div className="callout" style={{ marginTop: 12 }}>
              <strong>{PROVINCES[sel.code]}</strong>: {fmt(sel.ghg2024, 1)} Mt in 2024 ({fmtSigned(sel.change2005pct, 1)}% since 2005),
              {" "}{fmt(sel.perCapita, 1)} t per person and {fmt(sel.perGdp, 0)} t per $1 million of GDP. GDP per person: ${fmt(sel.gdpPerCapita, 0)}.
            </div>
          )}
        </div>
        <Bars data={sorted} category="code" categoryLabel={(c) => PROVINCES[c]} series={[{ key: metric, label: m.label }]}
          diverging={metric === "change2005pct"} highlight={selected} digits={m.digits} unit={metric === "change2005pct" ? "%" : ""}
          directLabels />
      </div>
    </ChartFrame>
  );
}
