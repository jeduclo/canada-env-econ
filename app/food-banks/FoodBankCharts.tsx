"use client";
import { useState } from "react";
import ChartFrame from "@/components/ChartFrame";
import Bars from "@/components/charts/Bars";
import { PROVINCES, fmt } from "@/lib/format";

interface Src { label: string; url: string }
const NAME = (c: string) => (c === "TERR" ? "Territories (combined)" : PROVINCES[c]);

export function VisitsChart({ rows, source }: { rows: { year: number; visits: number; derived: boolean }[]; source: Src }) {
  const data = rows.map((r) => ({ year: r.derived ? `${r.year}*` : String(r.year), visits: r.visits, derived: r.derived ? "yes" : "" }));
  return (
    <ChartFrame
      title="Food bank visits in March"
      subtitle="Total visits to food banks in the month of March. * Derived from published percentage changes. Years without a verified national total are not shown."
      source={source}
      rows={data}
      columns={[{ key: "year", label: "Year" }, { key: "visits", label: "Visits in March", format: (v) => fmt(v as number, 0) }, { key: "derived", label: "Derived" }]}
      csvName="food_bank_visits"
    >
      <Bars data={data} category="year" orientation="vertical" series={[{ key: "visits", label: "Visits in March" }]} digits={0} height={300} />
    </ChartFrame>
  );
}

type Prov = { code: string; visits: number; change2024: number; change2019: number | null; per1000: number };

export function ProvinceVisits({ rows, source }: { rows: Prov[]; source: Src }) {
  const [measure, setMeasure] = useState<"per1000" | "change2019" | "change2024">("per1000");
  const conf = {
    per1000: { label: "Visits per 1,000 residents, March 2025", unit: "", digits: 1 },
    change2019: { label: "Change in visits since 2019 (%)", unit: "%", digits: 1 },
    change2024: { label: "Change in visits since 2024 (%)", unit: "%", digits: 1 },
  }[measure];
  const sorted = rows.filter((r) => r[measure] !== null).sort((a, b) => (b[measure] as number) - (a[measure] as number));
  return (
    <ChartFrame
      title="Food bank use by province, 2025"
      subtitle={`${conf.label}. Visits count each visit, not unique people; per-resident rates use 2024 population.`}
      source={source}
      rows={rows}
      columns={[
        { key: "code", label: "Province", format: (v) => NAME(v as string) },
        { key: "visits", label: "Visits, March 2025", format: (v) => fmt(v as number, 0) },
        { key: "per1000", label: "Per 1,000 residents" },
        { key: "change2024", label: "Change vs 2024 (%)" },
        { key: "change2019", label: "Change vs 2019 (%)" },
      ]}
      csvName="food_bank_visits_by_province_2025"
      tools={
        <select aria-label="Measure" value={measure} onChange={(e) => setMeasure(e.target.value as typeof measure)}>
          <option value="per1000">Visits per 1,000 residents</option>
          <option value="change2019">Change since 2019</option>
          <option value="change2024">Change since 2024</option>
        </select>
      }
    >
      <Bars data={sorted} category="code" categoryLabel={NAME} series={[{ key: measure, label: conf.label }]} unit={conf.unit} digits={conf.digits}
        diverging={measure === "change2024"} directLabels />
      {measure === "change2019" && <p className="chart-sub" style={{ marginTop: 8 }}>Manitoba and the territories have no comparable 2019 figure.</p>}
    </ChartFrame>
  );
}

export function ClientsChart({ rows, title, subtitle, source, csvName }: { rows: { group: string; pct: number }[]; title: string; subtitle: string; source: Src; csvName: string }) {
  return (
    <ChartFrame title={title} subtitle={subtitle} source={source} rows={rows}
      columns={[{ key: "group", label: "Group" }, { key: "pct", label: "% of clients" }]} csvName={csvName}>
      <Bars data={rows} category="group" series={[{ key: "pct", label: "% of clients" }]} unit="%" digits={1} directLabels />
    </ChartFrame>
  );
}
