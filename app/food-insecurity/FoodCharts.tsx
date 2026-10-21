"use client";
import { useState } from "react";
import ChartFrame from "@/components/ChartFrame";
import TimeSeries from "@/components/charts/TimeSeries";
import Bars from "@/components/charts/Bars";

interface Src { label: string; url: string }

export function FamilyTrend({ rows, keys, source }: { rows: Record<string, number>[]; keys: string[]; source: Src }) {
  const [focus, setFocus] = useState("One-parent families, parent a woman+");
  return (
    <ChartFrame
      title="Food insecurity by family type, 2020–2024"
      subtitle="Share of people living in a household that was food insecure (%). Choose a family type to bring it forward."
      source={source}
      rows={rows}
      columns={[{ key: "year", label: "Reference year" }, ...keys.map((k) => ({ key: k, label: `${k} (%)` }))]}
      csvName="food_insecurity_by_family_type"
      tools={
        <select aria-label="Highlight family type" value={focus} onChange={(e) => setFocus(e.target.value)}>
          {keys.map((k) => <option key={k} value={k}>{k}</option>)}
        </select>
      }
    >
      <TimeSeries data={rows} series={keys.map((k) => ({ key: k, label: k }))} unit="%" digits={1} emphasis={focus} dots
        yDomain={[0, 60]} xTicks={[2020, 2021, 2022, 2023, 2024]} height={360} />
    </ChartFrame>
  );
}

export function WhoBars({ rows, source }: { rows: { group: string; pct: number }[]; source: Src }) {
  return (
    <ChartFrame
      title="Severity and who is affected, 2024"
      subtitle="% of persons. Severity levels add up to the total of 24.0%; group rates are each compared with the rest of the population."
      source={source}
      rows={rows}
      columns={[{ key: "group", label: "Group" }, { key: "pct", label: "% of persons" }]}
      csvName="food_insecurity_who_2024"
    >
      <Bars data={rows} category="group" series={[{ key: "pct", label: "% of persons" }]} unit="%" digits={1} directLabels />
    </ChartFrame>
  );
}
