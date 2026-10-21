"use client";
import { useState } from "react";
import ChartFrame from "@/components/ChartFrame";
import Bars from "@/components/charts/Bars";
import { fmt, fmtMoney } from "@/lib/format";

interface Src { label: string; url: string }

export function TenureChart({ rows, source }: { rows: { group: string; y2018: number; y2022: number }[]; source: Src }) {
  return (
    <ChartFrame
      title="Core housing need by tenure and Indigenous identity"
      subtitle="% of households in core housing need, 2018 and 2022."
      source={source}
      rows={rows}
      columns={[{ key: "group", label: "Group" }, { key: "y2018", label: "2018 (%)" }, { key: "y2022", label: "2022 (%)" }]}
      csvName="core_housing_need_by_tenure"
    >
      <Bars data={rows} category="group" unit="%" digits={1} series={[{ key: "y2022", label: "2022" }, { key: "y2018", label: "2018" }]} />
    </ChartFrame>
  );
}

export function CitiesChart({ rows, source }: { rows: { city: string; pct: number }[]; source: Src }) {
  return (
    <ChartFrame
      title="Core housing need in selected cities, 2022"
      subtitle="% of households."
      source={source}
      rows={rows}
      columns={[{ key: "city", label: "City" }, { key: "pct", label: "% of households" }]}
      csvName="core_housing_need_cities_2022"
    >
      <Bars data={rows} category="city" unit="%" digits={1} series={[{ key: "pct", label: "Core housing need" }]} directLabels />
    </ChartFrame>
  );
}

export function AffordabilityCalculator({ defaultRent, defaultIncome }: { defaultRent: number; defaultIncome: number }) {
  const [rent, setRent] = useState(defaultRent);
  const [income, setIncome] = useState(defaultIncome);
  const share = (rent * 12) / income * 100;
  const affordableRent = (income * 0.3) / 12;
  const incomeNeeded = (rent * 12) / 0.3;
  const ok = share < 30;
  return (
    <div className="chart">
      <div className="chart-head">
        <div className="chart-titles">
          <h3 className="chart-title">Is this rent affordable?</h3>
          <p className="chart-sub">The housing standard treats shelter costs of 30% or more of before-tax household income as unaffordable. Try your own numbers.</p>
        </div>
      </div>
      <div className="calc">
        <div className="calc-inputs">
          <div className="field">
            <label htmlFor="aff-rent">Monthly rent <output>{fmtMoney(rent)}</output></label>
            <input id="aff-rent" type="range" min={500} max={3500} step={25} value={rent} onChange={(e) => setRent(Number(e.target.value))} />
            <span className="help">Default: average two-bedroom purpose-built rent in Canada, October 2025 (CMHC).</span>
          </div>
          <div className="field">
            <label htmlFor="aff-inc">Annual household income before tax <output>{fmtMoney(income)}</output></label>
            <input id="aff-inc" type="range" min={15000} max={200000} step={1000} value={income} onChange={(e) => setIncome(Number(e.target.value))} />
            <span className="help">Default: full-time work at about $20 an hour (2,000 hours a year).</span>
          </div>
        </div>
        <div className="calc-result" aria-live="polite">
          <span className="result-label">Share of income spent on rent</span>
          <span className="result-big">{fmt(share, 1)}%</span>
          <table className="ledger">
            <tbody>
              <tr><td>Annual rent</td><td>{fmtMoney(rent * 12)}</td></tr>
              <tr><td>Highest affordable rent at 30%</td><td>{fmtMoney(affordableRent)} a month</td></tr>
              <tr><td>Income needed for this rent at 30%</td><td>{fmtMoney(incomeNeeded)} a year</td></tr>
              <tr><td>Equivalent hourly wage (2,000 hours)</td><td>{fmtMoney(incomeNeeded / 2000, 2)}</td></tr>
            </tbody>
          </table>
          <p className="callout">
            {ok ? <>Below the 30% threshold: affordable by the standard measure.</> : <>At or above 30%: <strong>unaffordable</strong> by the standard measure. If no cheaper adequate unit is available locally, this household would be in core housing need.</>}
          </p>
        </div>
      </div>
    </div>
  );
}
