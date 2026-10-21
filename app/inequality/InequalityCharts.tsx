"use client";
import { useState } from "react";
import ChartFrame from "@/components/ChartFrame";
import TimeSeries from "@/components/charts/TimeSeries";
import Bars from "@/components/charts/Bars";
import { PROVINCES, fmt, fmtMoney } from "@/lib/format";

interface Src { label: string; url: string }

export function GiniChart({ rows, source }: { rows: { year: number; gini: number }[]; source: Src }) {
  return (
    <ChartFrame
      title="Income inequality: Gini coefficient of after-tax income, 2015–2024"
      subtitle="0 means everyone has the same income; 1 means one person has it all. The axis starts at 0.25 to make year-to-year changes visible."
      source={source}
      rows={rows}
      columns={[{ key: "year", label: "Year" }, { key: "gini", label: "Gini (after tax)", format: (v) => fmt(v as number, 3) }]}
      csvName="gini_after_tax"
    >
      <TimeSeries data={rows} series={[{ key: "gini", label: "Gini, after-tax income" }]} digits={3} yDomain={[0.25, 0.33]} yTickDigits={2} dots height={300} toggleable={false} />
    </ChartFrame>
  );
}

type Inc = { family: string; market: number; transfers: number; afterTax: number };

export function IncomeComponents({ rows, source }: { rows: Inc[]; source: Src & { notes?: string[] } }) {
  return (
    <ChartFrame
      title="Market income, transfers and after-tax income by family type, 2024"
      subtitle="Medians in 2024 dollars. Compare the blue (earned) bar with the orange (government transfers) bar for each family type."
      source={source}
      rows={rows}
      columns={[
        { key: "family", label: "Family type" },
        { key: "market", label: "Median market income ($)", format: (v) => fmt(v as number, 0) },
        { key: "transfers", label: "Median transfers ($)", format: (v) => fmt(v as number, 0) },
        { key: "afterTax", label: "Median after-tax income ($)", format: (v) => fmt(v as number, 0) },
      ]}
      csvName="income_by_family_type_2024"
    >
      <Bars data={rows} category="family" digits={0}
        series={[{ key: "market", label: "Market income" }, { key: "transfers", label: "Government transfers" }, { key: "afterTax", label: "After-tax income" }]} />
      <p className="chart-sub" style={{ marginTop: 8 }}>Each concept’s median is calculated separately, so the three bars don’t add up exactly.</p>
    </ChartFrame>
  );
}

export function MedianByProvince({ rows, source }: { rows: Record<string, number>[]; source: Src }) {
  const codes = Object.keys(rows[0]).filter((k) => k !== "year" && k !== "CA");
  const [year, setYear] = useState(rows[rows.length - 1].year);
  const r = rows.find((x) => x.year === year)!;
  const first = rows[0];
  const data = codes.map((c) => ({ code: c, value: r[c], change: ((r[c] - first[c]) / first[c]) * 100 })).sort((a, b) => b.value - a.value);
  return (
    <ChartFrame
      title={`Median after-tax income by province and territory, ${year}`}
      subtitle={`2024 constant dollars, families and unattached individuals. Canada: ${fmtMoney(r.CA)}.`}
      source={source}
      rows={rows.flatMap((x) => codes.map((c) => ({ year: x.year, province: PROVINCES[c], income: x[c] })))}
      columns={[{ key: "year", label: "Year" }, { key: "province", label: "Province or territory" }, { key: "income", label: "Median after-tax income (2024 $)", format: (v) => fmt(v as number, 0) }]}
      csvName="median_after_tax_income_by_province"
      tools={
        <select aria-label="Year" value={year} onChange={(e) => setYear(Number(e.target.value))}>
          {rows.map((x) => <option key={x.year} value={x.year}>{x.year}</option>)}
        </select>
      }
    >
      <Bars data={data} category="code" categoryLabel={(c) => PROVINCES[c]} series={[{ key: "value", label: "Median after-tax income" }]} digits={0}
        refLine={{ value: r.CA, label: "Canada" }} directLabels />
    </ChartFrame>
  );
}
