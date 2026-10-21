"use client";
import { CartesianGrid, LabelList, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis } from "recharts";
import { useChartColors } from "@/lib/useScheme";
import { fmt } from "@/lib/format";

export interface Pt { x: number; y: number; label: string; size?: number; highlight?: boolean; group?: number }

interface Props {
  points: Pt[];
  fit?: { x: number; y: number }[];
  xLabel: string;
  yLabel: string;
  xLog?: boolean;
  yLog?: boolean;
  height?: number;
  xFormat?: (v: number) => string;
  yFormat?: (v: number) => string;
  labelAll?: boolean; // direct-label every point (only for small n)
  sizeRange?: [number, number];
}

export default function ScatterPlot({ points, fit, xLabel, yLabel, xLog, yLog, height = 420, xFormat, yFormat, labelAll, sizeRange = [40, 400] }: Props) {
  const c = useChartColors();
  const xf = xFormat ?? ((v: number) => fmt(v, 0));
  const yf = yFormat ?? ((v: number) => fmt(v, 1));
  const valid = points.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y) && (!xLog || p.x > 0) && (!yLog || p.y > 0));
  const base = valid.filter((p) => !p.highlight);
  const hi = valid.filter((p) => p.highlight);
  const hasSize = valid.some((p) => p.size !== undefined);
  const xT = xLog ? logTicks(valid.map((p) => p.x)) : undefined;
  const yT = yLog ? logTicks(valid.map((p) => p.y)) : undefined;

  const TooltipBody = ({ active, payload }: { active?: boolean; payload?: any[] }) => {
    if (!active || !payload?.length) return null;
    const p = payload[0].payload as Pt;
    if (!p.label) return null;
    return (
      <div className="tooltip">
        <div className="tooltip-title">{p.label}</div>
        <div className="tooltip-row"><span>{xLabel}</span><strong>{xf(p.x)}</strong></div>
        <div className="tooltip-row"><span>{yLabel}</span><strong>{yf(p.y)}</strong></div>
      </div>
    );
  };

  return (
    <ResponsiveContainer width="100%" height={height}>
      <ScatterChart margin={{ top: 16, right: 24, bottom: 28, left: 8 }}>
        <CartesianGrid stroke={c.grid} />
        <XAxis type="number" dataKey="x" name={xLabel} scale={xLog ? "log" : "auto"} domain={xT ? [xT[0], xT[xT.length - 1]] : PAD} ticks={xT}
          tickLine={false} axisLine={{ stroke: c.axis }} tick={{ fill: c.muted, fontSize: 12 }} tickFormatter={xf} allowDataOverflow
          label={{ value: xLabel, position: "insideBottom", offset: -16, fill: c.muted, fontSize: 12 }} />
        <YAxis type="number" dataKey="y" name={yLabel} scale={yLog ? "log" : "auto"} domain={yT ? [yT[0], yT[yT.length - 1]] : PAD} ticks={yT}
          tickLine={false} axisLine={false} width={56} tick={{ fill: c.muted, fontSize: 12 }} tickFormatter={yf} allowDataOverflow
          label={{ value: yLabel, angle: -90, position: "insideLeft", offset: 4, fill: c.muted, fontSize: 12, style: { textAnchor: "middle" } }} />
        <ZAxis type="number" dataKey="size" range={hasSize ? sizeRange : [64, 64]} />
        <Tooltip content={<TooltipBody />} cursor={{ stroke: c.axis, strokeWidth: 1 }} />
        <Scatter data={base} fill={c.series[0]} fillOpacity={hi.length ? 0.45 : 0.75} stroke={c.ring} strokeWidth={1} isAnimationActive={false}>
          {labelAll && <LabelList dataKey="label" position="top" style={{ fill: c.text, fontSize: 11, fontWeight: 600 }} />}
        </Scatter>
        {fit && fit.length > 1 && (
          <Scatter data={fit} line={{ stroke: c.series[1], strokeWidth: 2 }} shape={() => <g />} legendType="none" isAnimationActive={false} tooltipType="none" />
        )}
        {hi.length > 0 && (
          <Scatter data={hi} fill={c.series[1]} stroke={c.ring} strokeWidth={2} isAnimationActive={false}>
            <LabelList dataKey="label" position="top" style={{ fill: c.text, fontSize: 12, fontWeight: 700 }} />
          </Scatter>
        )}
      </ScatterChart>
    </ResponsiveContainer>
  );
}

/** Linear axes: pad 8% beyond the data so edge points and their labels aren't clipped. */
const PAD: [(min: number) => number, (max: number) => number] = [
  (min) => Math.floor(min - Math.abs(min) * 0.08),
  (max) => Math.ceil(max + Math.abs(max) * 0.08),
];

/** 1-2-5 ticks spanning the data, for log axes. */
function logTicks(values: number[]): number[] | undefined {
  const v = values.filter((x) => x > 0);
  if (!v.length) return undefined;
  const lo = Math.min(...v), hi = Math.max(...v);
  const out: number[] = [];
  for (let e = Math.floor(Math.log10(lo)); e <= Math.ceil(Math.log10(hi)); e++) {
    for (const m of [1, 2, 5]) out.push(m * 10 ** e);
  }
  const first = out.filter((t) => t <= lo).pop() ?? out[0];
  const last = out.find((t) => t >= hi) ?? out[out.length - 1];
  return out.filter((t) => t >= first && t <= last);
}
