"use client";
import { Bar, BarChart, CartesianGrid, Cell, LabelList, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useChartColors } from "@/lib/useScheme";
import { fmt, fmtCompact, fmtFixed } from "@/lib/format";

export interface BarSeries { key: string; label: string; slot?: number }

interface Props {
  data: Record<string, any>[];
  category: string;
  categoryLabel?: (v: string) => string;
  series: BarSeries[];
  /** "horizontal" draws category on the y-axis (ranked list), "vertical" draws columns. */
  orientation?: "horizontal" | "vertical";
  height?: number;
  unit?: string;
  digits?: number;
  diverging?: boolean; // colour single-series bars by sign
  highlight?: string | null; // category value to emphasise
  refLine?: { value: number; label: string };
  directLabels?: boolean;
  xTicks?: (string | number)[];
}

export default function Bars({
  data, category, categoryLabel, series, orientation = "horizontal", height, unit = "", digits = 1,
  diverging = false, highlight = null, refLine, directLabels = false, xTicks,
}: Props) {
  const c = useChartColors();
  const horiz = orientation === "horizontal";
  const h = height ?? (horiz ? Math.max(220, data.length * (series.length > 1 ? 34 : 26) + 40) : 320);
  const label = (v: string) => (categoryLabel ? categoryLabel(v) : v);
  const fmtV = (v: number) => `${fmtFixed(v, digits)}${unit}`;

  const fillFor = (row: Record<string, any>, s: BarSeries, i: number) => {
    if (diverging) return (row[s.key] as number) < 0 ? c.diverging.cool : c.diverging.warm;
    if (highlight && row[category] !== highlight) return series.length > 1 && i > 0 ? c.deemph : c.deemph;
    return c.series[(s.slot ?? i) % 8];
  };

  const TooltipBody = ({ active, payload, label: l }: { active?: boolean; payload?: any[]; label?: string }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="tooltip">
        <div className="tooltip-title">{label(String(l))}</div>
        {payload.map((p, i) => (
          <div className="tooltip-row" key={p.dataKey}>
            <span>
              {series.length > 1 && <i className="swatch" style={{ background: c.series[(series[i]?.slot ?? i) % 8] }} />}
              {series.find((s) => s.key === p.dataKey)?.label}
            </span>
            <strong>{fmtV(p.value)}</strong>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div>
      {series.length > 1 && (
        <ul className="legend">
          {series.map((s, i) => (
            <li key={s.key}><i className="swatch" style={{ background: c.series[(s.slot ?? i) % 8] }} />{s.label}</li>
          ))}
        </ul>
      )}
      <ResponsiveContainer width="100%" height={h}>
        <BarChart data={data} layout={horiz ? "vertical" : "horizontal"} margin={{ top: refLine ? 22 : 8, right: directLabels ? 48 : 16, bottom: 4, left: 0 }}
          barCategoryGap={horiz ? 6 : 2} barGap={2}>
          <CartesianGrid horizontal={!horiz} vertical={horiz} stroke={c.grid} />
          {horiz ? (
            <>
              <XAxis type="number" tickLine={false} axisLine={false} tick={{ fill: c.muted, fontSize: 12 }} tickFormatter={(v: number) => (Math.abs(v) >= 10000 ? fmtCompact(v) : fmt(v, 0))} />
              <YAxis type="category" dataKey={category} tickLine={false} axisLine={{ stroke: c.axis }} width={150} interval={0}
                tick={{ fill: c.text, fontSize: 12 }} tickFormatter={label} />
            </>
          ) : (
            <>
              <XAxis dataKey={category} tickLine={false} axisLine={{ stroke: c.axis }} tick={{ fill: c.muted, fontSize: 12 }}
                ticks={xTicks as any} interval={xTicks ? 0 : "preserveStartEnd"} tickFormatter={label} />
              <YAxis tickLine={false} axisLine={false} width={52} tick={{ fill: c.muted, fontSize: 12 }}
                tickFormatter={(v: number) => (Math.abs(v) >= 10000 ? fmtCompact(v) : fmt(v, 1))} />
            </>
          )}
          <Tooltip content={<TooltipBody />} cursor={{ fill: c.grid, fillOpacity: 0.5 }} />
          {refLine && (
            <ReferenceLine {...(horiz ? { x: refLine.value } : { y: refLine.value })} stroke={c.text} strokeDasharray="4 4"
              label={{ value: refLine.label, position: horiz ? "top" : "insideTopLeft", fill: c.muted, fontSize: 11 }} />
          )}
          {series.map((s, i) => (
            <Bar key={s.key} dataKey={s.key} name={s.label} isAnimationActive={false}
              radius={horiz ? [0, 4, 4, 0] : [4, 4, 0, 0]} maxBarSize={horiz ? 22 : 28}>
              {data.map((row, j) => <Cell key={j} fill={fillFor(row, s, i)} />)}
              {directLabels && (
                <LabelList dataKey={s.key} position={horiz ? "right" : "top"} formatter={(v: any) => fmtV(Number(v))}
                  style={{ fill: c.text, fontSize: 11, fontWeight: 600 }} />
              )}
            </Bar>
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
