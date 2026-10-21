"use client";
import ChartFrame from "@/components/ChartFrame";
import TimeSeries from "@/components/charts/TimeSeries";
import { fmt } from "@/lib/format";

interface Props {
  national: { year: number; ghg: number }[];
  targets: { base_year: number; items: { year: number; low_pct: number; high_pct: number; label: string }[]; source: string; url: string };
  meta: { source: string; url: string };
}

export default function NationalChart({ national, targets, meta }: Props) {
  const base = national.find((d) => d.year === targets.base_year)!.ghg;
  const t = targets.items.filter((i) => i.year <= 2035);
  const rows: Record<string, number | null>[] = national.map((d) => ({ year: d.year, ghg: d.ghg, upper: null, lower: null }));
  t.forEach((i) => rows.push({ year: i.year, ghg: null, upper: Math.round(base * (1 - i.low_pct / 100)), lower: Math.round(base * (1 - i.high_pct / 100)) }));
  return (
    <ChartFrame
      title="Total emissions and the 2030 and 2035 targets"
      subtitle={`Mt CO₂e. Targets are percentage cuts from the ${targets.base_year} level of ${base} Mt.`}
      source={{ label: meta.source, url: meta.url }}
      rows={rows}
      columns={[
        { key: "year", label: "Year" },
        { key: "ghg", label: "Emissions (Mt)", format: (v) => fmt(v as number, 0) },
        { key: "upper", label: "Target, smaller cut (Mt)", format: (v) => fmt(v as number, 0) },
        { key: "lower", label: "Target, larger cut (Mt)", format: (v) => fmt(v as number, 0) },
      ]}
      csvName="ghg_national_targets"
      summary="Emissions peaked at 779 Mt in 2007 and were 685 Mt in 2024. Reaching the 2030 target requires falling to between 420 and 458 Mt."
    >
      <TimeSeries data={rows as any} kind="line" unit="Mt" digits={0} yDomain={[300, 800]}
        series={[
          { key: "ghg", label: "Emissions" },
          { key: "upper", label: "Target, smaller cut", slot: 1, points: true },
          { key: "lower", label: "Target, larger cut", slot: 2, points: true },
        ]}
        refLines={[{ y: base, label: `${targets.base_year} baseline` }]}
        xTicks={[1990, 2000, 2005, 2010, 2020, 2024, 2030, 2035]} toggleable={false} />
    </ChartFrame>
  );
}
