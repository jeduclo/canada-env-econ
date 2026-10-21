"use client";
import { useState } from "react";
import { Bar, CartesianGrid, Cell, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import ChartFrame from "@/components/ChartFrame";
import Bars from "@/components/charts/Bars";
import { useChartColors } from "@/lib/useScheme";
import { fmt, fmtSigned } from "@/lib/format";

type T = { year: number; departure: number; trend: number; rolling5: number | null };
interface Meta { source: string; url: string; unit: string }

export function TemperatureChart({ rows, slope, meta }: { rows: T[]; slope: number; meta: Meta }) {
  const c = useChartColors();
  const [overlay, setOverlay] = useState<"trend" | "rolling" | "none">("trend");
  const TooltipBody = ({ active, payload, label }: { active?: boolean; payload?: any[]; label?: number }) => {
    if (!active || !payload?.length) return null;
    const r = rows.find((x) => x.year === label)!;
    return (
      <div className="tooltip">
        <div className="tooltip-title">{label}</div>
        <div className="tooltip-row"><span>Departure</span><strong>{fmtSigned(r.departure, 1)} °C</strong></div>
        <div className="tooltip-row"><span>Linear trend</span><strong>{fmtSigned(r.trend, 2)} °C</strong></div>
        {r.rolling5 !== null && <div className="tooltip-row"><span>5-year average</span><strong>{fmtSigned(r.rolling5, 2)} °C</strong></div>}
      </div>
    );
  };
  return (
    <ChartFrame
      title="Annual temperature departure from the 1961–1990 average, Canada"
      subtitle={`°C. Blue years were colder than the reference, red years warmer. The fitted trend is +${fmt(slope, 2)} °C per decade.`}
      source={{ label: meta.source, url: meta.url }}
      rows={rows}
      columns={[{ key: "year", label: "Year" }, { key: "departure", label: "Departure (°C)" }, { key: "trend", label: "Linear trend (°C)" }, { key: "rolling5", label: "5-year average (°C)" }]}
      csvName="temperature_departures"
      tools={
        <div className="segmented" role="group" aria-label="Overlay">
          <button type="button" aria-pressed={overlay === "trend"} onClick={() => setOverlay("trend")}>Trend</button>
          <button type="button" aria-pressed={overlay === "rolling"} onClick={() => setOverlay("rolling")}>5-yr avg</button>
          <button type="button" aria-pressed={overlay === "none"} onClick={() => setOverlay("none")}>None</button>
        </div>
      }
    >
      <ul className="legend">
        <li><i className="swatch" style={{ background: c.diverging.cool }} />Colder than 1961–1990</li>
        <li><i className="swatch" style={{ background: c.diverging.warm }} />Warmer than 1961–1990</li>
        {overlay !== "none" && <li><i className="swatch-line" style={{ background: c.text }} />{overlay === "trend" ? "Linear trend" : "5-year average"}</li>}
      </ul>
      <ResponsiveContainer width="100%" height={360}>
        <ComposedChart data={rows} margin={{ top: 12, right: 16, bottom: 4, left: 0 }} barCategoryGap={1}>
          <CartesianGrid vertical={false} stroke={c.grid} />
          <XAxis dataKey="year" tickLine={false} axisLine={{ stroke: c.axis }} tick={{ fill: c.muted, fontSize: 12 }} ticks={[1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020]} />
          <YAxis tickLine={false} axisLine={false} width={44} tick={{ fill: c.muted, fontSize: 12 }} tickFormatter={(v) => fmtSigned(v, 0)} domain={[-2, 3.5]} ticks={[-2, -1, 0, 1, 2, 3]} />
          <Tooltip content={<TooltipBody />} cursor={{ fill: c.grid, fillOpacity: 0.5 }} />
          <ReferenceLine y={0} stroke={c.axis} />
          <Bar dataKey="departure" isAnimationActive={false} radius={2}>
            {rows.map((r) => <Cell key={r.year} fill={r.departure < 0 ? c.diverging.cool : c.diverging.warm} />)}
          </Bar>
          {overlay === "trend" && <Line dataKey="trend" stroke={c.text} strokeWidth={2} dot={false} isAnimationActive={false} />}
          {overlay === "rolling" && <Line dataKey="rolling5" stroke={c.text} strokeWidth={2} dot={false} isAnimationActive={false} connectNulls />}
        </ComposedChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

export function SeasonChart({ seasonal, meta }: { seasonal: Record<string, number>; meta: Meta }) {
  const rows = Object.entries(seasonal).map(([season, change]) => ({ season, change }));
  return (
    <ChartFrame
      title="Warming by season, 1948–2024"
      subtitle="Linear trend in seasonal mean temperature, °C over the full period."
      source={{ label: meta.source, url: meta.url }}
      rows={rows}
      columns={[{ key: "season", label: "Season" }, { key: "change", label: "Trend change (°C)" }]}
      csvName="seasonal_warming"
    >
      <Bars data={rows} category="season" series={[{ key: "change", label: "Warming (°C)" }]} unit=" °C" digits={1} directLabels height={200} />
    </ChartFrame>
  );
}
