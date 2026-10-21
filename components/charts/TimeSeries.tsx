"use client";
import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useChartColors } from "@/lib/useScheme";
import { fmt } from "@/lib/format";

export interface SeriesDef { key: string; label: string; slot?: number; dashed?: boolean; points?: boolean }
export interface RefLine { y?: number; x?: number; label: string; slot?: number }
export interface RefBand { x1: number; x2: number; label?: string }

interface Props {
  data: Record<string, number | null | boolean | string>[];
  series: SeriesDef[];
  kind?: "line" | "stacked" | "share";
  height?: number;
  unit?: string;
  digits?: number;
  yDomain?: [number | "auto" | "dataMin" | "dataMax", number | "auto" | "dataMin" | "dataMax"];
  refLines?: RefLine[];
  refBands?: RefBand[];
  emphasis?: string | null;
  toggleable?: boolean;
  showTotal?: boolean;
  xTicks?: number[];
  dots?: boolean;
  yTickDigits?: number;
}

export default function TimeSeries({
  data, series, kind = "line", height = 340, unit = "", digits = 1, yDomain, refLines = [], refBands = [],
  emphasis = null, toggleable = true, showTotal = false, xTicks, dots = false, yTickDigits = 0,
}: Props) {
  const c = useChartColors();
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const colorOf = (s: SeriesDef, i: number) => c.series[(s.slot ?? i) % 8];
  const visible = series.filter((s) => !hidden.has(s.key));
  const ticks = useMemo(() => {
    if (xTicks) return xTicks;
    const ys = data.map((d) => d.year as number).filter((y) => typeof y === "number");
    const lo = Math.min(...ys), hi = Math.max(...ys);
    const step = hi - lo > 40 ? 10 : 5;
    const out: number[] = [lo];
    for (let y = Math.ceil((lo + 1) / step) * step; y < hi - 1; y += step) out.push(y);
    out.push(hi);
    return [...new Set(out)];
  }, [data, xTicks]);
  const isShare = kind === "share";
  const fmtV = (v: number) => (isShare ? `${fmt(v * 100, 0)}%` : `${fmt(v, digits)}${unit ? ` ${unit}` : ""}`);

  // For 100% stacked view, precompute shares so tooltips show real numbers too.
  const plotData = useMemo(() => {
    if (!isShare) return data;
    return data.map((d) => {
      const total = visible.reduce((s, v) => s + ((d[v.key] as number) ?? 0), 0);
      const row: Record<string, unknown> = { ...d };
      visible.forEach((v) => (row[v.key] = total ? ((d[v.key] as number) ?? 0) / total : null));
      row.__total = total;
      return row as Record<string, number>;
    });
  }, [data, isShare, visible]);

  const toggle = (k: string) =>
    setHidden((h) => {
      const n = new Set(h);
      if (n.has(k)) n.delete(k);
      else if (series.length - n.size > 1) n.add(k);
      return n;
    });

  const TooltipBody = ({ active, payload, label }: { active?: boolean; payload?: any[]; label?: number }) => {
    if (!active || !payload?.length) return null;
    const rows = [...payload].filter((p) => p.value !== null && p.value !== undefined).reverse();
    const raw = data.find((d) => d.year === label) ?? {};
    const total = rows.reduce((s, p) => s + ((raw[p.dataKey] as number) ?? 0), 0);
    return (
      <div className="tooltip">
        <div className="tooltip-title">{label}</div>
        {rows.map((p) => {
          const def = series.find((s) => s.key === p.dataKey);
          const i = series.findIndex((s) => s.key === p.dataKey);
          const rawV = raw[p.dataKey] as number;
          return (
            <div className="tooltip-row" key={p.dataKey}>
              <span><i className="swatch" style={{ background: def ? colorOf(def, i) : p.color }} />{def?.label ?? p.name}</span>
              <strong>{isShare ? `${fmt(rawV, digits)} (${fmt((p.value as number) * 100, 0)}%)` : fmtV(p.value)}</strong>
            </div>
          );
        })}
        {(showTotal || isShare) && rows.length > 1 && (
          <div className="tooltip-row tooltip-sum"><span>Total</span><strong>{fmt(total, digits)}{unit ? ` ${unit}` : ""}</strong></div>
        )}
      </div>
    );
  };

  const common = (
    <>
      <CartesianGrid vertical={false} stroke={c.grid} />
      <XAxis dataKey="year" type="number" domain={["dataMin", "dataMax"]} ticks={ticks} interval="preserveStartEnd" minTickGap={14} tickLine={false} axisLine={{ stroke: c.axis }}
        tick={{ fill: c.muted, fontSize: 12 }} allowDecimals={false} />
      <YAxis tickLine={false} axisLine={false} width={isShare ? 44 : 56} domain={yDomain ?? (isShare ? [0, 1] : ["auto", "auto"])}
        tick={{ fill: c.muted, fontSize: 12 }} tickFormatter={(v: number) => (isShare ? `${Math.round(v * 100)}%` : fmt(v, yTickDigits))} />
      <Tooltip content={<TooltipBody />} cursor={{ stroke: c.axis, strokeWidth: 1 }} />
      {refBands.map((b) => (
        <ReferenceArea key={b.x1} x1={b.x1} x2={b.x2} fill={c.grid} fillOpacity={0.6} stroke="none"
          label={b.label ? { value: b.label, position: "insideTop", fill: c.muted, fontSize: 11 } : undefined} />
      ))}
      {refLines.map((r) =>
        r.y !== undefined ? (
          <ReferenceLine key={r.label} y={r.y} stroke={r.slot !== undefined ? c.series[r.slot] : c.text} strokeWidth={1} strokeDasharray="4 4"
            label={{ value: r.label, position: "insideTopLeft", fill: c.muted, fontSize: 11 }} />
        ) : (
          <ReferenceLine key={r.label} x={r.x} stroke={c.axis} strokeWidth={1}
            label={{ value: r.label, position: "insideTopRight", fill: c.muted, fontSize: 11 }} />
        ),
      )}
    </>
  );

  return (
    <div>
      {series.length > 1 && (
        <ul className="legend" aria-label="Series">
          {series.map((s, i) => (
            <li key={s.key}>
              {toggleable ? (
                <button type="button" aria-pressed={!hidden.has(s.key)} onClick={() => toggle(s.key)}>
                  <i className={kind === "line" && !s.points ? "swatch-line" : "swatch"}
                    style={{ background: emphasis && emphasis !== s.key ? c.deemph : colorOf(s, i) }} />
                  {s.label}
                </button>
              ) : (
                <>
                  <i className={kind === "line" ? "swatch-line" : "swatch"} style={{ background: colorOf(s, i) }} />
                  {s.label}
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      <ResponsiveContainer width="100%" height={height}>
        {kind === "line" ? (
          <LineChart data={plotData} margin={{ top: 12, right: 16, bottom: 4, left: 0 }}>
            {common}
            {series.map((s, i) =>
              hidden.has(s.key) ? null : (
                <Line key={s.key} dataKey={s.key} name={s.label} type="linear" connectNulls
                  stroke={emphasis && emphasis !== s.key ? c.deemph : colorOf(s, i)}
                  strokeWidth={s.points ? 0 : emphasis === s.key ? 2.5 : 2} strokeDasharray={s.dashed ? "5 4" : undefined}
                  dot={s.points ? { r: 5, strokeWidth: 2, stroke: c.ring, fill: colorOf(s, i) } : dots ? { r: 3, strokeWidth: 0, fill: emphasis && emphasis !== s.key ? c.deemph : colorOf(s, i) } : false}
                  activeDot={{ r: 4.5, stroke: c.ring, strokeWidth: 2 }} isAnimationActive={false} />
              ),
            )}
          </LineChart>
        ) : (
          <AreaChart data={plotData} margin={{ top: 12, right: 16, bottom: 4, left: 0 }}>
            {common}
            {series.map((s, i) =>
              hidden.has(s.key) ? null : (
                <Area key={s.key} dataKey={s.key} name={s.label} type="linear" stackId="a"
                  stroke={c.surface} strokeWidth={1.5}
                  fill={emphasis && emphasis !== s.key ? c.deemph : colorOf(s, i)} fillOpacity={0.92}
                  activeDot={false} isAnimationActive={false} />
              ),
            )}
          </AreaChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
