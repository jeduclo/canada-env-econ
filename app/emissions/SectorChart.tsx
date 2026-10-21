"use client";
import { useState } from "react";
import ChartFrame from "@/components/ChartFrame";
import TimeSeries from "@/components/charts/TimeSeries";
import { fmt } from "@/lib/format";

interface Props {
  rows: Record<string, number>[];
  sectors: string[];
  meta: { unit: string; source: string; url: string };
  compact?: boolean;
}

export default function SectorChart({ rows, sectors, meta, compact }: Props) {
  const [mode, setMode] = useState<"stacked" | "share">("stacked");
  const [focus, setFocus] = useState<string>("");
  return (
    <ChartFrame
      title="Greenhouse gas emissions by economic sector, 1990–2024"
      subtitle={mode === "stacked" ? "Megatonnes of CO₂ equivalent. Select a sector to bring it forward." : "Share of the national total. Select a sector to bring it forward."}
      source={{ label: meta.source, url: meta.url }}
      rows={rows}
      columns={[{ key: "year", label: "Year" }, ...sectors.map((s) => ({ key: s, label: `${s} (Mt)`, format: (v: unknown) => fmt(v as number, 1) }))]}
      csvName="ghg_by_sector"
      summary="Oil and gas and transport are the two largest sectors. Electricity emissions peaked around 2001 and have since fallen by more than half."
      tools={
        <>
          <label className="control">
            <span className="visually-hidden">Highlight sector</span>
            <select value={focus} onChange={(e) => setFocus(e.target.value)}>
              <option value="">All sectors</option>
              {sectors.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          <div className="segmented" role="group" aria-label="Scale">
            <button type="button" aria-pressed={mode === "stacked"} onClick={() => setMode("stacked")}>Mt</button>
            <button type="button" aria-pressed={mode === "share"} onClick={() => setMode("share")}>Share</button>
          </div>
        </>
      }
    >
      <TimeSeries data={rows} series={sectors.map((s) => ({ key: s, label: s }))} kind={mode} unit="Mt" showTotal
        emphasis={focus || null} height={compact ? 380 : 420} xTicks={[1990, 1995, 2000, 2005, 2010, 2015, 2020, 2024]} />
    </ChartFrame>
  );
}
