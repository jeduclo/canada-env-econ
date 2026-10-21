"use client";
import { useState } from "react";
import ChartFrame from "@/components/ChartFrame";
import Bars from "@/components/charts/Bars";
import ScatterPlot from "@/components/charts/ScatterPlot";
import { PROVINCES, fmt } from "@/lib/format";
import { pearson, polyfit } from "@/lib/stats";

interface Src { label: string; url: string }

export function GrowthChart({ rows, source }: { rows: { year: number; "ECT sector": number; "Whole economy": number }[]; source: Src }) {
  return (
    <ChartFrame
      title="Real GDP growth: clean-tech sector versus the whole economy"
      subtitle="Annual % change in real GDP. 2023 and 2024 are preliminary."
      source={source}
      rows={rows}
      columns={[{ key: "year", label: "Year" }, { key: "ECT sector", label: "ECT sector (%)" }, { key: "Whole economy", label: "Whole economy (%)" }]}
      csvName="ect_growth"
    >
      <Bars data={rows.map((r) => ({ ...r, year: String(r.year) }))} category="year" orientation="vertical" unit="%" digits={1} directLabels height={260}
        series={[{ key: "ECT sector", label: "Environmental & clean tech" }, { key: "Whole economy", label: "Whole economy" }]} />
    </ChartFrame>
  );
}

type P = { code: string; gdpPerCapita: number; perCapita: number; pop: number; perGdp: number };

export function ProvinceScatter({ rows, source }: { rows: P[]; source: Src }) {
  const [withTerritories, setWithTerritories] = useState(false);
  const pts = rows.filter((r) => withTerritories || !["YT", "NT", "NU"].includes(r.code));
  const xs = pts.map((p) => p.gdpPerCapita / 1000);
  const ys = pts.map((p) => p.perCapita);
  const fit = polyfit(xs, ys, 1);
  const r = pearson(xs, ys);
  const lo = Math.min(...xs), hi = Math.max(...xs);
  const line = fit ? [lo, hi].map((x) => ({ x: x * 1000, y: fit.predict(x) })) : [];
  return (
    <ChartFrame
      title="Are richer provinces dirtier? GDP and emissions per person, 2024"
      subtitle="Each dot is a province, sized by population. The line is a least-squares fit across the points shown."
      source={source}
      rows={pts}
      columns={[{ key: "code", label: "Province", format: (v) => PROVINCES[v as string] }, { key: "gdpPerCapita", label: "GDP per person ($)", format: (v) => fmt(v as number, 0) }, { key: "perCapita", label: "GHG per person (t)" }, { key: "pop", label: "Population", format: (v) => fmt(v as number, 0) }]}
      csvName="province_gdp_ghg_per_capita"
      tools={
        <button type="button" className="btn" aria-pressed={withTerritories} onClick={() => setWithTerritories((v) => !v)}>
          {withTerritories ? "Hide territories" : "Include territories"}
        </button>
      }
    >
      <ScatterPlot labelAll height={400}
        points={pts.map((p) => ({ x: p.gdpPerCapita, y: p.perCapita, label: p.code, size: p.pop }))}
        fit={line} xLabel="GDP per person (current $)" yLabel="t CO₂e per person"
        xFormat={(v) => `$${fmt(v / 1000, 0)}k`} yFormat={(v) => fmt(v, 0)} sizeRange={[60, 900]} />
      <p className="eq">
        Correlation r = <strong>{fmt(r, 2)}</strong>{fit && <>; slope = <strong>{fmt(fit.coef[1], 2)} t per $1,000</strong> of GDP per person; R² = <strong>{fmt(fit.r2, 2)}</strong>; n = {fit.n}</>}
      </p>
    </ChartFrame>
  );
}
