"use client";
import { useMemo, useRef, useState } from "react";
import { geoConicConformal, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import topo from "@/public/geo/provinces.topo.json";
import { useChartColors } from "@/lib/useScheme";
import { PROVINCES } from "@/lib/format";
import { SEQUENTIAL } from "@/lib/palette";

type Props = {
  height?: number;
  format: (v: number | null) => string;
  extra?: (code: string) => string | null;
  onSelect?: (code: string) => void;
  selected?: string | null;
} & (
  | { mode: "sequential"; values: Record<string, number | null>; thresholds: number[]; legendTitle: string }
  | { mode: "classes"; values: Record<string, string>; classes: { key: string; label: string; step: number }[]; legendTitle: string }
);

const W = 760;
const H = 620;
// Small manual nudges so labels for the Maritimes don't collide (projected px).
const NUDGE: Record<string, [number, number]> = { PE: [6, -16], NS: [18, 10], NB: [-14, 6], NL: [-28, -44], NU: [0, 40], NT: [0, 30], QC: [0, 30] };

export default function ProvinceMap(props: Props) {
  const c = useChartColors();
  const ref = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<{ code: string; x: number; y: number } | null>(null);

  const { features, path } = useMemo(() => {
    const t = topo as any;
    const fc = feature(t, t.objects.canada) as unknown as FeatureCollection<Geometry, { code: string }>;
    const projection = geoConicConformal().parallels([49, 77]).rotate([96, 0]).fitExtent([[8, 8], [W - 8, H - 8]], fc);
    return { features: fc.features as Feature<Geometry, { code: string }>[], path: geoPath(projection) };
  }, []);

  const colorFor = (code: string): string => {
    if (props.mode === "sequential") {
      const v = props.values[code];
      if (v === null || v === undefined) return c.deemph;
      let i = props.thresholds.findIndex((t) => v < t);
      if (i === -1) i = props.thresholds.length;
      return binColor(i, props.thresholds.length + 1);
    }
    const k = props.values[code];
    const cls = props.classes.find((x) => x.key === k);
    return cls ? SEQUENTIAL[cls.step] : c.deemph;
  };
  const textOn = (fill: string) => {
    const dark = SEQUENTIAL.indexOf(fill) >= 3;
    return dark ? "#ffffff" : "#14302a";
  };

  const show = (code: string, evt?: { clientX: number; clientY: number }, el?: SVGPathElement) => {
    const box = ref.current?.getBoundingClientRect();
    if (!box) return;
    if (evt) setTip({ code, x: evt.clientX - box.left, y: evt.clientY - box.top });
    else if (el) {
      const b = el.getBoundingClientRect();
      setTip({ code, x: b.left - box.left + b.width / 2, y: b.top - box.top + b.height / 2 });
    }
  };

  const valueText = (code: string) =>
    props.mode === "sequential" ? props.format(props.values[code]) : props.classes.find((x) => x.key === props.values[code])?.label ?? "–";

  const legend =
    props.mode === "sequential"
      ? Array.from({ length: props.thresholds.length + 1 }, (_, i) => {
          const t = props.thresholds;
          const label = i === 0 ? `under ${fmtT(t[0])}` : i === t.length ? `${fmtT(t[t.length - 1])} or more` : `${fmtT(t[i - 1])}–${fmtT(t[i])}`;
          return { color: binColor(i, t.length + 1), label };
        })
      : props.classes.map((k) => ({ color: SEQUENTIAL[k.step], label: k.label }));
  if (props.mode === "sequential" && Object.values(props.values).some((v) => v === null || v === undefined)) {
    legend.push({ color: c.deemph, label: "no data" });
  }

  return (
    <div className="map" ref={ref} style={{ position: "relative" }} onMouseLeave={() => setTip(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Map of Canada: ${props.legendTitle}`}>
        {features.map((f) => {
          const code = f.properties.code;
          const fill = colorFor(code);
          return (
            <path key={code} d={path(f) ?? ""} fill={fill} className={`prov${props.selected === code ? " is-active" : ""}`}
              tabIndex={0} aria-label={`${PROVINCES[code]}: ${valueText(code)}`}
              onMouseMove={(e) => show(code, e)} onFocus={(e) => show(code, undefined, e.currentTarget)} onBlur={() => setTip(null)}
              onClick={() => props.onSelect?.(code)}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); props.onSelect?.(code); } }} />
          );
        })}
        {features.map((f) => {
          const code = f.properties.code;
          const [x, y] = path.centroid(f);
          const [dx, dy] = NUDGE[code] ?? [0, 0];
          const fill = colorFor(code);
          const outside = code === "PE" || code === "NS" || code === "NB";
          return (
            <text key={code} x={x + dx} y={y + dy} textAnchor="middle" dominantBaseline="middle"
              fill={outside ? c.text : textOn(fill)} stroke={outside ? c.surface : fill}>
              {code}
            </text>
          );
        })}
      </svg>
      {tip && (
        <div className="map-tip tooltip" style={{ left: Math.min(tip.x + 14, (ref.current?.clientWidth ?? 400) - 200), top: tip.y + 14 }}>
          <div className="tooltip-title">{PROVINCES[tip.code]}</div>
          <div className="tooltip-row"><span>{props.legendTitle}</span><strong>{valueText(tip.code)}</strong></div>
          {props.extra?.(tip.code) && <div style={{ color: "var(--ink-3)", marginTop: 4 }}>{props.extra(tip.code)}</div>}
        </div>
      )}
      <div className="map-legend" aria-label={`Legend: ${props.legendTitle}`}>
        <span style={{ width: "100%", fontWeight: 600, color: "var(--ink)" }}>{props.legendTitle}</span>
        {legend.map((l) => (
          <span className="bin" key={l.label}><span style={{ background: l.color }} /><span>{l.label}</span></span>
        ))}
      </div>
    </div>
  );
}

function fmtT(v: number) {
  return new Intl.NumberFormat("en-CA", { maximumFractionDigits: 1 }).format(v);
}

/** Spread n bins evenly across the sequential ramp. */
function binColor(i: number, n: number) {
  return SEQUENTIAL[Math.round((i / Math.max(1, n - 1)) * (SEQUENTIAL.length - 1))];
}
