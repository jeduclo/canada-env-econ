"use client";
import { useState } from "react";
import ChartFrame from "@/components/ChartFrame";
import TimeSeries from "@/components/charts/TimeSeries";
import Bars from "@/components/charts/Bars";
import ProvinceMap from "@/components/charts/ProvinceMap";
import { PROVINCES, fmt } from "@/lib/format";

interface Src { label: string; url: string }
type Shelter = { year: number; users: number; occupancy: number; beds: number };

export function ShelterUsers({ rows, source }: { rows: Shelter[]; source: Src }) {
  const [view, setView] = useState<"users" | "occupancy" | "beds">("users");
  const conf = {
    users: { key: "users", label: "People who used an emergency shelter during the year", unit: "people", digits: 0, domain: [0, 170000] as [number, number] },
    occupancy: { key: "occupancy", label: "Average occupancy of permanent beds (%)", unit: "%", digits: 1, domain: [70, 100] as [number, number] },
    beds: { key: "beds", label: "Permanent emergency shelter beds", unit: "beds", digits: 0, domain: [0, 24000] as [number, number] },
  }[view];
  return (
    <ChartFrame
      title="Emergency shelter use, 2005–2024"
      subtitle={`${conf.label}. Shelter capacity was cut in 2020–2021 for pandemic distancing.`}
      source={source}
      rows={rows}
      columns={[{ key: "year", label: "Year" }, { key: "users", label: "Unique shelter users", format: (v) => fmt(v as number, 0) }, { key: "occupancy", label: "Occupancy (%)" }, { key: "beds", label: "Permanent beds", format: (v) => fmt(v as number, 0) }]}
      csvName="shelter_use_national"
      tools={
        <div className="segmented" role="group" aria-label="Measure">
          <button type="button" aria-pressed={view === "users"} onClick={() => setView("users")}>People</button>
          <button type="button" aria-pressed={view === "occupancy"} onClick={() => setView("occupancy")}>Occupancy</button>
          <button type="button" aria-pressed={view === "beds"} onClick={() => setView("beds")}>Beds</button>
        </div>
      }
    >
      <TimeSeries data={rows} series={[{ key: conf.key, label: conf.label }]} unit={conf.unit} digits={conf.digits} yDomain={conf.domain} dots height={320}
        refLines={view === "occupancy" ? [{ y: 90, label: "90%: shelters effectively full" }] : []} toggleable={false} />
    </ChartFrame>
  );
}

export function ChronicChart({ rows, source }: { rows: { year: number; pct: number; count: number }[]; source: Src }) {
  return (
    <ChartFrame
      title="Chronic homelessness among shelter users, 2017–2024"
      subtitle="Estimated number of shelter users who were chronically homeless (six months or more in the past year, or 18 months over three years)."
      source={source}
      rows={rows}
      columns={[{ key: "year", label: "Year" }, { key: "count", label: "Estimated people", format: (v) => fmt(v as number, 0) }, { key: "pct", label: "% of shelter users" }]}
      csvName="chronic_homelessness"
    >
      <Bars data={rows.map((r) => ({ ...r, year: String(r.year) }))} category="year" orientation="vertical" series={[{ key: "count", label: "People chronically homeless" }]} digits={0} height={280} />
    </ChartFrame>
  );
}

type Pit = { total: number; by_location: Record<string, number>; change_pct_vs_2020_22: Record<string, number>; source: string; url: string; communities: number };

export function PitCharts({ pit }: { pit: Pit }) {
  const loc = Object.entries(pit.by_location).map(([k, v]) => ({ where: k, people: v, share: (v / pit.total) * 100 }));
  const chg = Object.entries(pit.change_pct_vs_2020_22).map(([k, v]) => ({ group: k, change: v }));
  const src = { label: pit.source, url: pit.url };
  return (
    <div className="two-col-even">
      <ChartFrame
        title={`Where people were on the night of the count, ${pit.communities} communities`}
        subtitle={`${fmt(pit.total, 0)} people counted in total.`}
        source={src}
        rows={loc}
        columns={[{ key: "where", label: "Location" }, { key: "people", label: "People", format: (v) => fmt(v as number, 0) }, { key: "share", label: "% of total", format: (v) => fmt(v as number, 1) }]}
        csvName="pit_2024_by_location"
      >
        <Bars data={loc} category="where" series={[{ key: "people", label: "People counted" }]} digits={0} directLabels height={200} />
      </ChartFrame>
      <ChartFrame
        title="Change since the 2020–2022 counts"
        subtitle="% change in the 56 communities that counted in both rounds."
        source={src}
        rows={chg}
        columns={[{ key: "group", label: "Group" }, { key: "change", label: "% change" }]}
        csvName="pit_change_vs_2020_22"
      >
        <Bars data={chg} category="group" series={[{ key: "change", label: "% change" }]} unit="%" digits={0} directLabels height={200} />
      </ChartFrame>
    </div>
  );
}

type Cap = { code: string; emergency_shelters: number; emergency_beds: number; transitional_beds: number; dv_beds: number; emergencyPer10k: number; allBedsPer10k: number };

export function CapacityMap({ rows, source }: { rows: Cap[]; source: Src }) {
  const [measure, setMeasure] = useState<"emergencyPer10k" | "allBedsPer10k">("emergencyPer10k");
  const values = Object.fromEntries(rows.map((r) => [r.code, r[measure]]));
  const sorted = [...rows].sort((a, b) => b[measure] - a[measure]);
  const label = measure === "emergencyPer10k" ? "Emergency shelter beds per 10,000 people" : "All shelter beds per 10,000 people";
  return (
    <ChartFrame
      title="Shelter capacity by province and territory, 2024"
      subtitle="Beds on December 31, 2024, per 10,000 residents. ‘All beds’ adds transitional housing and domestic violence shelters."
      source={source}
      rows={rows}
      columns={[
        { key: "code", label: "Province or territory", format: (v) => PROVINCES[v as string] },
        { key: "emergency_shelters", label: "Emergency shelters" },
        { key: "emergency_beds", label: "Emergency beds", format: (v) => fmt(v as number, 0) },
        { key: "transitional_beds", label: "Transitional beds", format: (v) => fmt(v as number, 0) },
        { key: "dv_beds", label: "Domestic violence beds", format: (v) => fmt(v as number, 0) },
        { key: "emergencyPer10k", label: "Emergency beds per 10,000" },
        { key: "allBedsPer10k", label: "All beds per 10,000" },
      ]}
      csvName="shelter_capacity_by_province_2024"
      tools={
        <div className="segmented" role="group" aria-label="Beds counted">
          <button type="button" aria-pressed={measure === "emergencyPer10k"} onClick={() => setMeasure("emergencyPer10k")}>Emergency</button>
          <button type="button" aria-pressed={measure === "allBedsPer10k"} onClick={() => setMeasure("allBedsPer10k")}>All beds</button>
        </div>
      }
    >
      <div className="two-col-even">
        <ProvinceMap mode="sequential" values={values} thresholds={measure === "emergencyPer10k" ? [3, 4.5, 6, 8, 12] : [8, 10, 12, 15, 25]}
          legendTitle={label} format={(v) => (v === null ? "–" : `${fmt(v, 1)} per 10,000`)}
          extra={(code) => { const r = rows.find((x) => x.code === code); return r ? `${fmt(r.emergency_beds, 0)} emergency beds in ${r.emergency_shelters} shelters` : null; }} />
        <Bars data={sorted} category="code" categoryLabel={(c) => PROVINCES[c]} series={[{ key: measure, label }]} digits={1} directLabels />
      </div>
    </ChartFrame>
  );
}

export function ProfileChart({ profile, indigenousPop, source }: { profile: Record<string, number>; indigenousPop: number; source: Src }) {
  const rows = Object.entries(profile).map(([k, v]) => ({ group: k, pct: v }));
  return (
    <ChartFrame
      title="Who uses shelters, 2024"
      subtitle={`% of shelter users. Indigenous Peoples are about ${indigenousPop}% of Canada’s population.`}
      source={source}
      rows={rows}
      columns={[{ key: "group", label: "Group" }, { key: "pct", label: "% of shelter users" }]}
      csvName="shelter_users_profile_2024"
    >
      <Bars data={rows} category="group" series={[{ key: "pct", label: "% of shelter users" }]} unit="%" digits={1} directLabels />
    </ChartFrame>
  );
}
