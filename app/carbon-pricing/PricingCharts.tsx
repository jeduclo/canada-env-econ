"use client";
import { useMemo, useState } from "react";
import { CartesianGrid, Line, LineChart, ReferenceArea, ReferenceDot, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import ChartFrame from "@/components/ChartFrame";
import TimeSeries from "@/components/charts/TimeSeries";
import { useChartColors } from "@/lib/useScheme";
import { fmt, fmtMoney } from "@/lib/format";

type PriceRow = { year: number; benchmark: number | null; previous: number | null; industrial: number | null; industrialStated: boolean; fuelCharge: number | null };

export function PriceChart({ rows, source }: { rows: PriceRow[]; source: { label: string; url: string } }) {
  return (
    <ChartFrame
      title="Carbon price schedules, 2019–2040"
      subtitle="Dollars per tonne CO₂e. The consumer fuel charge was set to $0 from April 1, 2025; industrial pricing continues on a revised, lower path."
      source={source}
      rows={rows}
      columns={[
        { key: "year", label: "Year" },
        { key: "benchmark", label: "Benchmark, 2019–2025 ($/t)" },
        { key: "fuelCharge", label: "Consumer fuel charge ($/t)" },
        { key: "previous", label: "Previous schedule ($/t)" },
        { key: "industrial", label: "Updated industrial path ($/t)" },
        { key: "industrialStated", label: "Stated (not interpolated)", format: (v) => (v ? "yes" : "") },
      ]}
      csvName="carbon_price_trajectories"
    >
      <TimeSeries data={rows as any} unit="$/t" digits={0} yDomain={[0, 180]}
        series={[
          { key: "benchmark", label: "Benchmark, 2019–2025" },
          { key: "fuelCharge", label: "Consumer fuel charge" },
          { key: "previous", label: "Previous schedule (to $170)", dashed: true },
          { key: "industrial", label: "Updated industrial path (May 2026)" },
        ]}
        refLines={[{ x: 2025, label: "Fuel charge → $0" }]}
        xTicks={[2019, 2022, 2025, 2027, 2030, 2035, 2040]} />
    </ChartFrame>
  );
}

export function ObpsCalculator() {
  const [output, setOutput] = useState(1_000_000);
  const [standard, setStandard] = useState(0.8);
  const [actual, setActual] = useState(0.85);
  const [price, setPrice] = useState(95);
  const emissions = output * actual;
  const limit = output * standard;
  const excess = emissions - limit;
  const payment = excess * price;
  const avgCost = emissions > 0 ? payment / emissions : 0;
  const saving = output * 0.01 * price;

  return (
    <div className="chart">
      <div className="chart-head">
        <div className="chart-titles">
          <h3 className="chart-title">Output-based pricing calculator</h3>
          <p className="chart-sub">A facility pays only on emissions above its limit (output × standard), but every tonne it avoids is worth the full carbon price.</p>
        </div>
      </div>
      <div className="calc">
        <div className="calc-inputs">
          <div className="field">
            <label htmlFor="obps-out">Annual output <output>{fmt(output, 0)} t of product</output></label>
            <input id="obps-out" type="range" min={100000} max={5000000} step={100000} value={output} onChange={(e) => setOutput(Number(e.target.value))} />
          </div>
          <div className="field">
            <label htmlFor="obps-std">Output-based standard <output>{fmt(standard, 2)} t CO₂e per t</output></label>
            <input id="obps-std" type="range" min={0.3} max={1.5} step={0.01} value={standard} onChange={(e) => setStandard(Number(e.target.value))} />
            <span className="help">Set by regulators from sector average intensity, tightened over time.</span>
          </div>
          <div className="field">
            <label htmlFor="obps-act">Facility’s actual intensity <output>{fmt(actual, 2)} t CO₂e per t</output></label>
            <input id="obps-act" type="range" min={0.3} max={1.5} step={0.01} value={actual} onChange={(e) => setActual(Number(e.target.value))} />
          </div>
          <div className="field">
            <label htmlFor="obps-price">Carbon price <output>{fmtMoney(price)} per t</output></label>
            <input id="obps-price" type="range" min={0} max={200} step={5} value={price} onChange={(e) => setPrice(Number(e.target.value))} />
            <span className="help">$95 in 2026 on the updated federal path; $170 by 2030 under the previous schedule.</span>
          </div>
        </div>
        <div className="calc-result" aria-live="polite">
          <span className="result-label">{excess >= 0 ? "Compliance cost" : "Credits earned (sellable)"}</span>
          <span className="result-big">{fmtMoney(Math.abs(payment))}</span>
          <table className="ledger">
            <tbody>
              <tr><td>Emissions (output × actual intensity)</td><td>{fmt(emissions, 0)} t</td></tr>
              <tr><td>Emissions limit (output × standard)</td><td>{fmt(limit, 0)} t</td></tr>
              <tr><td>{excess >= 0 ? "Excess emissions" : "Emissions below limit"}</td><td>{fmt(Math.abs(excess), 0)} t</td></tr>
              <tr><td>Average cost per tonne emitted</td><td>{fmtMoney(avgCost, 2)}</td></tr>
              <tr><td>Marginal value of avoiding one more tonne</td><td>{fmtMoney(price)}</td></tr>
              <tr><td>Value of cutting intensity by 0.01</td><td>{fmtMoney(saving)}</td></tr>
            </tbody>
          </table>
          <p className="callout">The average cost is low because most emissions fall under the limit, which protects competitiveness. The <strong>marginal</strong> incentive is still the full price — that is what drives abatement.</p>
        </div>
      </div>
    </div>
  );
}

export function AbatementChart() {
  const c = useChartColors();
  const [price, setPrice] = useState(95);
  const [slope, setSlope] = useState(4); // $ per tonne per Mt abated
  const baseline = 60; // Mt
  const abated = Math.min(baseline, price / slope);
  const data = useMemo(() => Array.from({ length: 61 }, (_, i) => ({ a: i, mac: i * slope })), [slope]);
  const abatementCost = 0.5 * abated * (abated * slope); // $M (Mt × $/t)
  const payments = (baseline - abated) * price; // $M

  return (
    <div className="chart">
      <div className="chart-head">
        <div className="chart-titles">
          <h3 className="chart-title">Marginal abatement cost and the carbon price</h3>
          <p className="chart-sub">A stylised industry emitting {baseline} Mt. Firms abate every tonne that costs less than the price, so abatement stops where the price meets the marginal cost curve.</p>
        </div>
      </div>
      <div className="controls">
        <label className="control" htmlFor="mac-p">Price <input id="mac-p" type="range" min={0} max={240} step={5} value={price} onChange={(e) => setPrice(Number(e.target.value))} /> <strong>{fmtMoney(price)}/t</strong></label>
        <label className="control" htmlFor="mac-s">Cost curve slope <input id="mac-s" type="range" min={1} max={10} step={0.5} value={slope} onChange={(e) => setSlope(Number(e.target.value))} /> <strong>${fmt(slope, 1)}/t per Mt</strong></label>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data} margin={{ top: 12, right: 24, bottom: 20, left: 0 }}>
          <CartesianGrid vertical={false} stroke={c.grid} />
          <XAxis dataKey="a" type="number" domain={[0, 60]} tickLine={false} axisLine={{ stroke: c.axis }} tick={{ fill: c.muted, fontSize: 12 }}
            label={{ value: "Emissions abated (Mt)", position: "insideBottom", offset: -10, fill: c.muted, fontSize: 12 }} />
          <YAxis domain={[0, 250]} tickLine={false} axisLine={false} width={48} tick={{ fill: c.muted, fontSize: 12 }} tickFormatter={(v) => `$${v}`} />
          <Tooltip formatter={(v: any) => [`$${fmt(Number(v), 0)}/t`, "Marginal cost"]} labelFormatter={(l) => `${l} Mt abated`}
            contentStyle={{ background: c.surface, border: `1px solid ${c.grid}`, borderRadius: 6 }} />
          <ReferenceArea x1={0} x2={abated} y1={0} y2={price} fill={c.series[0]} fillOpacity={0.12} stroke="none" />
          <Line dataKey="mac" type="linear" stroke={c.series[0]} strokeWidth={2} dot={false} isAnimationActive={false} name="Marginal abatement cost" />
          <ReferenceLine y={price} stroke={c.series[1]} strokeWidth={2} label={{ value: `Carbon price $${price}`, position: "insideTopRight", fill: c.text, fontSize: 12 }} />
          <ReferenceDot x={abated} y={Math.min(price, abated * slope)} r={5} fill={c.series[1]} stroke={c.ring} strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
      <div className="lab-stats" aria-live="polite">
        <div className="lab-stat"><b>{fmt(abated, 1)} Mt</b><span>abated ({fmt((abated / baseline) * 100, 0)}% of baseline)</span></div>
        <div className="lab-stat"><b>${fmt(abatementCost, 0)}M</b><span>total abatement cost (shaded triangle under the curve)</span></div>
        <div className="lab-stat"><b>${fmt(payments, 0)}M</b><span>paid on remaining emissions under a full carbon tax</span></div>
      </div>
    </div>
  );
}
