"use client";
import { useMemo, useState } from "react";
import ChartFrame from "@/components/ChartFrame";
import Bars from "@/components/charts/Bars";
import ProvinceMap from "@/components/charts/ProvinceMap";
import { PROVINCES, fmtFixed, fmtSigned } from "@/lib/format";

export interface CompareRow { code: string; a: number | null; b: number | null }

interface Props {
  title: string;
  subtitle: string;
  rows: CompareRow[];
  labelA: string; // earlier year label, e.g. "2023"
  labelB: string; // latest year label
  unit: string; // e.g. "%"
  measure: string; // legend title for the map, e.g. "Food insecurity, 2024 (% of persons)"
  thresholds: number[];
  source: { label: string; url: string };
  csvName: string;
  digits?: number;
  note?: string;
}

/** Map of the latest value beside a ranked bar chart comparing two years. */
export default function ProvinceCompare({ title, subtitle, rows, labelA, labelB, unit, measure, thresholds, source, csvName, digits = 1, note }: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const sorted = useMemo(() => [...rows].filter((r) => r.b !== null).sort((x, y) => (y.b as number) - (x.b as number)), [rows]);
  const values = Object.fromEntries(rows.map((r) => [r.code, r.b]));
  const sel = rows.find((r) => r.code === selected);
  const f = (v: number | null) => (v === null ? "no data" : `${fmtFixed(v, digits)}${unit}`);
  return (
    <ChartFrame
      title={title}
      subtitle={subtitle}
      source={source}
      rows={rows}
      columns={[
        { key: "code", label: "Province or territory", format: (v) => PROVINCES[v as string] },
        { key: "a", label: `${labelA} (${unit.trim() || "value"})`, format: (v) => (v === null || v === undefined ? "–" : fmtFixed(v as number, digits)) },
        { key: "b", label: `${labelB} (${unit.trim() || "value"})`, format: (v) => (v === null || v === undefined ? "–" : fmtFixed(v as number, digits)) },
      ]}
      csvName={csvName}
    >
      <div className="two-col-even">
        <div>
          <ProvinceMap mode="sequential" values={values} thresholds={thresholds} legendTitle={measure} format={f}
            selected={selected} onSelect={setSelected}
            extra={(code) => { const r = rows.find((x) => x.code === code); return r && r.a !== null && r.b !== null ? `${labelA}: ${f(r.a)} (${fmtSigned((r.b as number) - (r.a as number), digits)} points)` : null; }} />
          {sel && (
            <p className="callout" style={{ marginTop: 12 }}>
              <strong>{PROVINCES[sel.code]}</strong>: {f(sel.b)} in {labelB}
              {sel.a !== null && sel.b !== null ? <>, {fmtSigned((sel.b as number) - (sel.a as number), digits)} points from {labelA} ({f(sel.a)})</> : null}.
            </p>
          )}
          {note && <p className="chart-sub" style={{ marginTop: 12 }}>{note}</p>}
        </div>
        <Bars data={sorted} category="code" categoryLabel={(c) => PROVINCES[c]} unit={unit} digits={digits} highlight={selected}
          series={[{ key: "b", label: labelB }, { key: "a", label: labelA }]} />
      </div>
    </ChartFrame>
  );
}
