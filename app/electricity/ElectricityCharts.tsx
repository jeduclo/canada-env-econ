"use client";
import { useState } from "react";
import ChartFrame from "@/components/ChartFrame";
import TimeSeries from "@/components/charts/TimeSeries";
import ProvinceMap from "@/components/charts/ProvinceMap";
import { PROVINCES, fmt } from "@/lib/format";

type Row = Record<string, number | null>;
interface Meta { source: string; url: string }

export function MixChart({ rows, sources, meta }: { rows: Row[]; sources: string[]; meta: Meta }) {
  const [mode, setMode] = useState<"stacked" | "share">("stacked");
  const last = rows[rows.length - 1];
  return (
    <ChartFrame
      title={`Electricity generation by source, Canada, 1990–${last.year}`}
      subtitle={mode === "stacked" ? "Terawatt-hours per year. Low-carbon sources are stacked at the bottom, fossil fuels on top." : "Share of total generation."}
      source={{ label: meta.source, url: meta.url }}
      rows={rows}
      columns={[{ key: "year", label: "Year" }, ...sources.map((s) => ({ key: s, label: `${s} (TWh)`, format: (v: unknown) => fmt(v as number, 1) })), { key: "lowCarbonShare", label: "Low-carbon share (%)" }]}
      csvName="electricity_canada"
      tools={
        <div className="segmented" role="group" aria-label="Scale">
          <button type="button" aria-pressed={mode === "stacked"} onClick={() => setMode("stacked")}>TWh</button>
          <button type="button" aria-pressed={mode === "share"} onClick={() => setMode("share")}>Share</button>
        </div>
      }
    >
      <TimeSeries data={rows as any} series={sources.map((s) => ({ key: s, label: s }))} kind={mode} unit="TWh" showTotal height={400}
        xTicks={[1990, 1995, 2000, 2005, 2010, 2015, 2020, last.year as number]} />
    </ChartFrame>
  );
}

export function LowCarbonChart({ rows, meta }: { rows: Row[]; meta: Meta }) {
  return (
    <ChartFrame
      title="Low-carbon share of electricity"
      subtitle="Hydro, nuclear, wind, solar and bioenergy as a share of generation (%)."
      source={{ label: meta.source, url: meta.url }}
      rows={rows}
      columns={[{ key: "year", label: "Year" }, { key: "lowCarbonShare", label: "Low-carbon share (%)" }]}
      csvName="low_carbon_share"
    >
      <TimeSeries data={rows as any} series={[{ key: "lowCarbonShare", label: "Low-carbon share" }]} unit="%" digits={1} yDomain={[50, 100]} height={260} toggleable={false} />
    </ChartFrame>
  );
}

interface Profiles {
  source: string; url: string;
  classes: Record<string, string>;
  assign: Record<string, string>;
  detail: Record<string, { year: number; total_twh: number; shares: Record<string, number> }>;
}

export function ProfileMap({ profiles }: { profiles: Profiles }) {
  const [sel, setSel] = useState<string | null>("AB");
  // Ordered by carbon intensity of the grid, so an ordinal (light→dark) ramp fits.
  const classes = [
    { key: "hydro", label: "Hydro-dominant", step: 1 },
    { key: "wind", label: "Wind-dominant", step: 2 },
    { key: "mixed", label: "Mixed: nuclear, hydro, wind, fossil", step: 4 },
    { key: "fossil", label: "Mostly fossil fuels", step: 6 },
  ];
  const rows = Object.entries(profiles.assign).map(([code, k]) => ({ code, profile: profiles.classes[k] }));
  const d = sel ? profiles.detail[sel] : undefined;
  return (
    <ChartFrame
      title="What powers each province?"
      subtitle="Dominant generation sources, from the Canada Energy Regulator’s provincial profiles (2021 data; Quebec 2018). Darker means more carbon-intensive."
      source={{ label: profiles.source, url: profiles.url }}
      rows={rows}
      columns={[{ key: "code", label: "Province", format: (v) => PROVINCES[v as string] }, { key: "profile", label: "Generation profile" }]}
      csvName="electricity_profiles"
    >
      <div className="two-col">
        <ProvinceMap mode="classes" values={profiles.assign} classes={classes} legendTitle="Generation profile" format={() => ""}
          selected={sel} onSelect={setSel} extra={(code) => (profiles.detail[code] ? "Click for the published shares" : null)} />
        <div>
          <h4 style={{ fontSize: "var(--step-1)", marginBottom: 8 }}>{sel ? PROVINCES[sel] : "Select a province"}</h4>
          {d ? (
            <>
              <p style={{ color: "var(--ink-2)", marginBottom: 8 }}>{fmt(d.total_twh, 1)} TWh generated in {d.year}. Published shares of generation:</p>
              <table className="ledger"><tbody>
                {Object.entries(d.shares).map(([k, v]) => <tr key={k}><td>{k}</td><td>{k === "Hydro" && Object.keys(d.shares).length === 1 ? `over ${v}%` : `${v}%`}</td></tr>)}
              </tbody></table>
            </>
          ) : (
            <p style={{ color: "var(--ink-2)" }}>
              {sel ? <>{profiles.classes[profiles.assign[sel]]}. The CER profile describes this mix qualitatively; see the source for the full breakdown.</> : null}
            </p>
          )}
          <p className="callout" style={{ marginTop: 16 }}>Provincial shares come from different years and are rounded. Run the data pipeline to replace them with Statistics Canada table 25-10-0020-01 for a consistent year.</p>
        </div>
      </div>
    </ChartFrame>
  );
}
