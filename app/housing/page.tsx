import type { Metadata } from "next";
import data from "@/public/data/housing.json";
import { Concept, Exercises, Figures, PageHeader, Section, Sources } from "@/components/Teaching";
import ProvinceCompare from "@/components/ProvinceCompare";
import { fmtFixed, fmtMoney } from "@/lib/format";
import { AffordabilityCalculator, CitiesChart, TenureChart } from "./HousingCharts";

export const metadata: Metadata = { title: "Housing affordability" };

export default function HousingPage() {
  const core = data.core;
  const rm = data.rental;
  const renters = data.tenure.find((t) => t.group === "Renters")!;
  const owners = data.tenure.find((t) => t.group === "Owners")!;
  const src = { label: core.source, url: core.url };
  const rmSrc = { label: rm.source, url: rm.url };
  const all = ["NL", "PE", "NS", "NB", "QC", "ON", "MB", "SK", "AB", "BC", "YT", "NT", "NU"];

  return (
    <div className="page">
      <PageHeader
        kicker="Social conditions: Housing affordability"
        title="Who is in core housing need, and is the rental market easing?"
        dek={<>In 2022, {fmtFixed(core.canada["2022"], 1)}% of households in the provinces were in core housing need. Renters were {fmtFixed(renters.y2022 / owners.y2022, 1)} times as likely as owners to be affected. Since then, more rental supply has pushed the national vacancy rate up to {fmtFixed(rm.vacancy_pct["2025"], 1)}% in 2025, but rents are still rising faster than inflation.</>}
      />
      <Figures items={[
        { label: "Households in core housing need, 2022", value: `${fmtFixed(core.canada["2022"], 1)}%`, note: `${fmtFixed(core.canada["2018"], 1)}% in 2018` },
        { label: "Renters vs owners, 2022", value: `${fmtFixed(renters.y2022, 1)}%`, unit: `vs ${fmtFixed(owners.y2022, 1)}%`, note: "Share in core housing need" },
        { label: "Rental vacancy rate, 2025", value: `${fmtFixed(rm.vacancy_pct["2025"], 1)}%`, note: `Record low ${fmtFixed(rm.vacancy_pct["2023"], 1)}% in 2023` },
        { label: "Average two-bedroom rent, 2025", value: fmtMoney(rm.two_bed_rent_2025), note: `+${fmtFixed(rm.two_bed_growth_pct["2025"], 1)}% in a year (purpose-built)` },
      ]} />

      <Section id="provinces" title="Core housing need by province">
        <ProvinceCompare title="Core housing need by province" subtitle="% of households in core housing need. The survey does not cover the territories."
          rows={all.map((c) => ({ code: c, a: (data.province.find((p) => p.code === c)?.chn2018 ?? null), b: (data.province.find((p) => p.code === c)?.chn2022 ?? null) }))}
          labelA="2018" labelB="2022" unit="%" measure="Core housing need, 2022 (% of households)" thresholds={[7, 9.5, 11, 13, 15]}
          source={src} csvName="core_housing_need_by_province" />
      </Section>

      <Section id="who" title="Renters and Indigenous households carry most of the burden">
        <div className="two-col">
          <TenureChart rows={data.tenure} source={src} />
          <Concept title="What core housing need means">
            <p>A household is in <em>core housing need</em> if its home fails at least one of three standards and it couldn’t afford an acceptable home nearby:</p>
            <dl>
              <dt>Affordable</dt><dd>Shelter costs are less than 30% of before-tax household income.</dd>
              <dt>Adequate</dt><dd>The home doesn’t need major repairs.</dd>
              <dt>Suitable</dt><dd>There are enough bedrooms for the household’s size and makeup.</dd>
            </dl>
            <p style={{ marginTop: 12 }}>Social housing tenants show high rates because people are placed there precisely when they can’t afford the market.</p>
          </Concept>
        </div>
      </Section>

      <Section id="cities" title="The largest cities are the least affordable">
        <div className="two-col">
          <CitiesChart rows={data.cities} source={src} />
          <Concept title="Vacancy rates and rents">
            <p>A vacancy rate around 3% is often treated as a balanced rental market. Canada’s fell to {fmtFixed(rm.vacancy_pct["2023"], 1)}% in 2023, giving landlords strong pricing power, then rose to {fmtFixed(rm.vacancy_pct["2025"], 1)}% in 2025 as new purpose-built rentals were completed and population growth slowed.</p>
            <p>Even so, the average two-bedroom rent rose {fmtFixed(rm.two_bed_growth_pct["2025"], 1)}% in 2025. Rents on existing tenancies adjust slowly, especially where provinces cap annual increases for sitting tenants.</p>
          </Concept>
        </div>
      </Section>

      <Section id="calculator" title="Try the 30% rule">
        <AffordabilityCalculator defaultRent={rm.two_bed_rent_2025} defaultIncome={40000} />
      </Section>

      <Section id="exercises" title="Exercises">
        <Exercises items={[
          { level: "Warm-up", skill: "Using the calculator", q: `At the national average two-bedroom rent of ${fmtMoney(rm.two_bed_rent_2025)}, what before-tax income does a household need to stay under 30%? What hourly wage is that for one full-time earner?`,
            answer: `${fmtMoney(rm.two_bed_rent_2025 * 12 / 0.3)} a year, or about ${fmtMoney(rm.two_bed_rent_2025 * 12 / 0.3 / 2000, 2)} an hour for 2,000 hours of work.` },
          { level: "Core", skill: "Spatial patterns", q: "Quebec has the lowest rate of core housing need (5.5%) and British Columbia the highest (16.0%). Give two economic reasons for the gap.",
            answer: "Rents are much lower relative to incomes in Quebec (more rental stock, slower land-price growth, rent tribunal rules), while British Columbia, especially Vancouver, has very high land and housing costs from constrained land supply and strong demand." },
          { level: "Core", skill: "Supply and demand", q: "Vacancy rose from 1.5% to 3.1% between 2023 and 2025, yet rents still grew about 5% a year. Use a supply-and-demand diagram and the idea of sticky prices to explain why.",
            answer: "Rising supply and slower demand shift the market toward balance, but posted rents adjust gradually: leases are annual, sitting tenants are protected by caps, and landlords hold out before cutting asking rents. Higher vacancy slows rent growth first; prices fall only if it persists." },
          { level: "Stretch", skill: "Policy evaluation", q: "Compare rent control, housing allowances paid to tenants, and building non-market housing as responses to core housing need. Who benefits from each in the short and long run?",
            answer: "Rent control protects sitting tenants now but can reduce new supply and mobility. Housing allowances help targeted households quickly but can push rents up when supply is fixed. Non-market housing adds permanent affordable units but is slow and costly up front. Good answers discuss incidence and time horizons." },
        ]} />
      </Section>

      <Sources items={[
        { label: core.source, url: core.url },
        { label: rm.source, url: rm.url },
      ]} />
    </div>
  );
}
