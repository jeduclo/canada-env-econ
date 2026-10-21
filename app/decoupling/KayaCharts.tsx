"use client";
import { useMemo, useState } from "react";
import ChartFrame from "@/components/ChartFrame";
import TimeSeries from "@/components/charts/TimeSeries";
import Bars from "@/components/charts/Bars";
import { fmt, fmtSigned } from "@/lib/format";

export interface KayaRow {
  year: number; population: number; gdp: number; energyTwh: number; co2Mt: number; gdpPerCapita: number; energyPerGdp: number; co2PerEnergy: number;
  populationIdx: number; gdpPerCapitaIdx: number; energyPerGdpIdx: number; co2PerEnergyIdx: number; co2MtIdx: number; gdpIdx: number;
}
interface Meta { source: string; url: string }

export function DecouplingChart({ rows, meta }: { rows: KayaRow[]; meta: Meta }) {
  return (
    <ChartFrame
      title="Economic output and CO₂ emissions, indexed to 1990"
      subtitle="1990 = 100. When the lines separate, the economy is growing faster than its emissions."
      source={{ label: meta.source, url: meta.url }}
      rows={rows}
      columns={[{ key: "year", label: "Year" }, { key: "gdpIdx", label: "GDP index" }, { key: "co2MtIdx", label: "CO₂ index" }]}
      csvName="gdp_vs_co2_index"
    >
      <TimeSeries data={rows as any} series={[{ key: "gdpIdx", label: "GDP (constant $)" }, { key: "co2MtIdx", label: "Fossil CO₂" }]}
        refLines={[{ y: 100, label: "1990 level" }]} digits={0} toggleable={false} height={300} />
    </ChartFrame>
  );
}

const FACTORS = [
  { key: "populationIdx", raw: "population", label: "Population" },
  { key: "gdpPerCapitaIdx", raw: "gdpPerCapita", label: "Income (GDP per person)" },
  { key: "energyPerGdpIdx", raw: "energyPerGdp", label: "Energy intensity (energy per $)" },
  { key: "co2PerEnergyIdx", raw: "co2PerEnergy", label: "Carbon intensity (CO₂ per unit energy)" },
] as const;

export function KayaChart({ rows, meta }: { rows: KayaRow[]; meta: Meta }) {
  return (
    <ChartFrame
      title="The four Kaya factors, indexed to 1990"
      subtitle="CO₂ = population × income × energy intensity × carbon intensity. Toggle factors in the legend."
      source={{ label: meta.source, url: meta.url }}
      rows={rows}
      columns={[{ key: "year", label: "Year" }, { key: "co2MtIdx", label: "CO₂" }, ...FACTORS.map((f) => ({ key: f.key, label: f.label }))]}
      csvName="kaya_index"
    >
      <TimeSeries data={rows as any} digits={0}
        series={[{ key: "co2MtIdx", label: "CO₂ (the product)" }, ...FACTORS.map((f) => ({ key: f.key, label: f.label }))]}
        refLines={[{ y: 100, label: "1990" }]} height={360} />
    </ChartFrame>
  );
}

export function Decomposition({ rows, meta }: { rows: KayaRow[]; meta: Meta }) {
  const years = rows.map((r) => r.year);
  const [from, setFrom] = useState(1990);
  const [to, setTo] = useState(years[years.length - 1]);
  const a = rows.find((r) => r.year === from)!;
  const b = rows.find((r) => r.year === to)!;
  const result = useMemo(() => {
    // Log-change decomposition: ln(C1/C0) = sum of ln(f1/f0). Each term is that factor's contribution.
    const total = Math.log(b.co2Mt / a.co2Mt);
    const parts = FACTORS.map((f) => {
      const lnr = Math.log((b[f.raw] as number) / (a[f.raw] as number));
      return { factor: f.label, contribution: lnr * 100, own: (Math.exp(lnr) - 1) * 100 };
    });
    return { total: total * 100, actual: ((b.co2Mt - a.co2Mt) / a.co2Mt) * 100, parts };
  }, [a, b]);

  return (
    <ChartFrame
      title={`What drove the change in CO₂, ${from}–${to}?`}
      subtitle="Contribution of each factor in log points (≈ percentage points). Red pushed emissions up; blue pulled them down. The bars add up to the total."
      source={{ label: meta.source, url: meta.url }}
      rows={result.parts}
      columns={[{ key: "factor", label: "Factor" }, { key: "contribution", label: "Contribution (log points)", format: (v) => fmt(v as number, 1) }, { key: "own", label: "Factor change (%)", format: (v) => fmt(v as number, 1) }]}
      csvName={`kaya_decomposition_${from}_${to}`}
      tools={
        <>
          <label className="control">From
            <select value={from} onChange={(e) => setFrom(Math.min(Number(e.target.value), to - 1))}>
              {years.slice(0, -1).map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </label>
          <label className="control">to
            <select value={to} onChange={(e) => setTo(Math.max(Number(e.target.value), from + 1))}>
              {years.slice(1).map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </label>
        </>
      }
    >
      <Bars data={result.parts} category="factor" series={[{ key: "contribution", label: "Contribution (log points)" }]} diverging directLabels digits={1} />
      <p className="eq">
        Total change in CO₂: <strong>{fmtSigned(result.total, 1)} log points</strong> ({fmtSigned(result.actual, 1)}% from {fmt(a.co2Mt, 0)} Mt to {fmt(b.co2Mt, 0)} Mt).
      </p>
    </ChartFrame>
  );
}

export function PeersChart({ rows, peers, meta }: { rows: Record<string, number | null>[]; peers: string[]; meta: Meta }) {
  const [focus, setFocus] = useState<string>("Canada");
  return (
    <ChartFrame
      title="Fossil CO₂ per person: Canada and peers"
      subtitle="Tonnes of CO₂ per person per year. Select a country to bring it forward."
      source={{ label: meta.source, url: meta.url }}
      rows={rows}
      columns={[{ key: "year", label: "Year" }, ...peers.map((p) => ({ key: p, label: p }))]}
      csvName="co2_per_capita_peers"
      tools={
        <select aria-label="Highlight country" value={focus} onChange={(e) => setFocus(e.target.value)}>
          <option value="">No highlight</option>
          {peers.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      }
    >
      <TimeSeries data={rows as any} series={peers.map((p) => ({ key: p, label: p }))} unit="t" digits={1} emphasis={focus || null} yDomain={[0, "auto"]} />
    </ChartFrame>
  );
}
