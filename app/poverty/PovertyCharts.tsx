"use client";
import { useState } from "react";
import ChartFrame from "@/components/ChartFrame";
import TimeSeries from "@/components/charts/TimeSeries";

export function PovertyTrend({ rows, keys, source }: { rows: Record<string, number>[]; keys: string[]; source: { label: string; url: string } }) {
  const [focus, setFocus] = useState("Adults 18–64 not in a family");
  return (
    <ChartFrame
      title="Poverty rate by age and family situation, 2020–2024"
      subtitle="% of persons below the Market Basket Measure (2023 base). Choose a group to bring it forward."
      source={source}
      rows={rows}
      columns={[{ key: "year", label: "Year" }, ...keys.map((k) => ({ key: k, label: `${k} (%)` }))]}
      csvName="poverty_by_age_family"
      tools={
        <select aria-label="Highlight group" value={focus} onChange={(e) => setFocus(e.target.value)}>
          {keys.map((k) => <option key={k} value={k}>{k}</option>)}
        </select>
      }
    >
      <TimeSeries data={rows} series={keys.map((k) => ({ key: k, label: k }))} unit="%" digits={1} emphasis={focus} dots
        yDomain={[0, 40]} xTicks={[2020, 2021, 2022, 2023, 2024]} height={360} />
    </ChartFrame>
  );
}
