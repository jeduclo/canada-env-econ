"use client";
import { useMemo, useState } from "react";
import ChartFrame from "@/components/ChartFrame";
import TimeSeries from "@/components/charts/TimeSeries";
import Bars from "@/components/charts/Bars";
import { PROVINCES, fmt } from "@/lib/format";

interface Meta { source: string; url: string }
const NAMES: Record<string, string> = { SOx: "Sulphur oxides (SOx)", NOx: "Nitrogen oxides (NOx)", VOCs: "Volatile organic compounds", NH3: "Ammonia (NH₃)", CO: "Carbon monoxide (CO)", "PM2.5": "Fine particulate matter (PM2.5)" };

export function ChangeChart({ rows, pollutants, meta }: { rows: Record<string, number>[]; pollutants: string[]; meta: Meta }) {
  const [focus, setFocus] = useState("SOx");
  return (
    <ChartFrame
      title="Air pollutant emissions, change since 1990"
      subtitle="Percentage change from the 1990 level. Pick a pollutant to bring it forward; the others stay for comparison."
      source={{ label: meta.source, url: meta.url }}
      rows={rows}
      columns={[{ key: "year", label: "Year" }, ...pollutants.map((p) => ({ key: p, label: `${p} (% vs 1990)` }))]}
      csvName="air_pollutants_change_since_1990"
      tools={
        <select aria-label="Highlight pollutant" value={focus} onChange={(e) => setFocus(e.target.value)}>
          {pollutants.map((p) => <option key={p} value={p}>{NAMES[p] ?? p}</option>)}
        </select>
      }
    >
      <TimeSeries data={rows} series={pollutants.map((p) => ({ key: p, label: p }))} unit="%" digits={0} emphasis={focus}
        refLines={[{ y: 0, label: "1990 level" }]} height={360} xTicks={[1990, 1995, 2000, 2005, 2010, 2015, 2020, 2024]} />
    </ChartFrame>
  );
}

export function ShareChart({ rows, pollutants, meta }: { rows: Record<string, any>[]; pollutants: string[]; meta: Meta & { notes?: string[] } }) {
  const [pol, setPol] = useState("NOx");
  const sorted = useMemo(() => [...rows].sort((a, b) => b[pol] - a[pol]), [rows, pol]);
  return (
    <ChartFrame
      title="Who emits more than their share?"
      subtitle={`Each province’s share of national ${NAMES[pol] ?? pol} emissions in 2024, next to its share of Canada’s population.`}
      source={{ label: meta.source, url: meta.url }}
      rows={sorted}
      columns={[{ key: "code", label: "Province", format: (v) => PROVINCES[v as string] }, { key: "popShare", label: "Population share (%)" }, ...pollutants.map((p) => ({ key: p, label: `${p} share (%)` }))]}
      csvName="air_pollutants_by_province_2024"
      tools={
        <select aria-label="Pollutant" value={pol} onChange={(e) => setPol(e.target.value)}>
          {pollutants.map((p) => <option key={p} value={p}>{NAMES[p] ?? p}</option>)}
        </select>
      }
    >
      <Bars data={sorted} category="code" categoryLabel={(c) => PROVINCES[c]} unit="%" digits={1}
        series={[{ key: pol, label: `Share of ${pol} emissions` }, { key: "popShare", label: "Share of population" }]} />
    </ChartFrame>
  );
}

export function Pm25Chart({ rows, regions, caaqs, meta }: { rows: Record<string, number>[]; regions: string[]; caaqs: number; meta: Meta }) {
  const [focus, setFocus] = useState("Prairies and northern Ontario");
  return (
    <ChartFrame
      title="Fine particulate matter by region"
      subtitle="Annual average PM2.5 (µg/m³) against the 2020 Canadian Ambient Air Quality Standard. The 2023 spike was wildfire smoke."
      source={{ label: meta.source, url: meta.url }}
      rows={rows}
      columns={[{ key: "year", label: "Year" }, ...regions.map((r) => ({ key: r, label: `${r} (µg/m³)` }))]}
      csvName="pm25_regional"
      tools={
        <select aria-label="Highlight region" value={focus} onChange={(e) => setFocus(e.target.value)}>
          {regions.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
      }
    >
      <TimeSeries data={rows} series={regions.map((r) => ({ key: r, label: r }))} unit="µg/m³" digits={1} emphasis={focus}
        refLines={[{ y: caaqs, label: `Standard: ${caaqs} µg/m³` }]} yDomain={[0, 18]} height={340} />
    </ChartFrame>
  );
}

export function SoxNoxChart({ rows, meta }: { rows: Record<string, number>[]; meta: Meta }) {
  return (
    <ChartFrame
      title="Sulphur and nitrogen oxides, kilotonnes"
      subtitle="National totals for selected years. SOx is the main precursor of acid rain."
      source={{ label: meta.source, url: meta.url }}
      rows={rows}
      columns={[{ key: "year", label: "Year" }, { key: "SOx", label: "SOx (kt)", format: (v) => fmt(v as number, 1) }, { key: "NOx", label: "NOx (kt)", format: (v) => fmt(v as number, 1) }]}
      csvName="sox_nox_kt"
    >
      <TimeSeries data={rows} series={[{ key: "SOx", label: "SOx" }, { key: "NOx", label: "NOx" }]} unit="kt" digits={0} dots height={280} yDomain={[0, 3000]} />
    </ChartFrame>
  );
}
