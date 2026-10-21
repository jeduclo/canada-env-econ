import type { Metadata } from "next";
import data from "@/public/data/green.json";
import { Concept, Exercises, Figures, PageHeader, Section, Sources } from "@/components/Teaching";
import { fmt, fmtMoney } from "@/lib/format";
import { GrowthChart, ProvinceScatter } from "./GreenCharts";

export const metadata: Metadata = { title: "Green economy" };

export default function GreenPage() {
  const ct = data.cleantech;
  const src = { label: ct.source, url: ct.url };
  const premium = (ct.avg_compensation / ct.economy_avg_compensation - 1) * 100;
  return (
    <div className="page">
      <PageHeader
        kicker="Module: Green economy"
        title="How big is Canada’s clean economy, and does prosperity mean more emissions?"
        dek={<>Statistics Canada measures environmental and clean-technology (ECT) products as a satellite account of the national accounts. In 2024 the sector produced {fmt(ct.share_of_gdp_pct, 1)}% of GDP and {fmt(ct.share_of_jobs_pct, 1)}% of jobs, and those jobs paid well above average.</>}
      />
      <Figures items={[
        { label: "ECT real GDP, 2024", value: `$${fmt(ct.real_gdp_billion, 1)}B`, note: `${fmt(ct.share_of_gdp_pct, 1)}% of the economy` },
        { label: "ECT jobs, 2024", value: fmt(ct.jobs, 0), note: `${fmt(ct.share_of_jobs_pct, 1)}% of all jobs` },
        { label: "Average pay per ECT job", value: fmtMoney(ct.avg_compensation), note: `${fmt(premium, 0)}% above the economy-wide ${fmtMoney(ct.economy_avg_compensation)}` },
        { label: "ECT trade balance", value: `−$${fmt(ct.trade_deficit_billion, 1)}B`, note: "Canada imports more than it exports" },
      ]} />

      <Section id="size" title="A small sector that grew faster, then slowed">
        <div className="two-col">
          <GrowthChart rows={data.growth} source={src} />
          <Concept title="What counts as ‘clean’?">
            <p>The account includes <em>environmental products</em> (waste management, remediation, water treatment) and <em>clean-technology products</em> (renewable electricity, efficiency equipment, low-emission vehicles). In 2024 the split was roughly even: {fmt(ct.clean_tech_share_pct, 1)}% clean tech, {fmt(ct.environmental_share_pct, 1)}% environmental.</p>
            <p>Hydroelectricity is a large part of Canada’s clean-tech output, so the sector’s size reflects geography as much as innovation.</p>
            <p style={{ fontSize: "var(--step--1)", color: "var(--ink-3)" }}>{ct.notes.join(" ")}</p>
          </Concept>
        </div>
      </Section>

      <Section id="ekc" title="Income and emissions across provinces"
        lede="The environmental Kuznets curve suggests pollution first rises with income, then falls. Within Canada, the pattern is dominated by resource extraction instead.">
        <div className="two-col">
          <ProvinceScatter rows={data.provinces} source={{ label: "ECCC National Inventory Report 2026; Statistics Canada population and GDP", url: "https://www.canada.ca/en/environment-climate-change/services/environmental-indicators/greenhouse-gas-emissions.html" }} />
          <Concept title="Correlation is not a curve">
            <p>Alberta and Saskatchewan are both high-income and high-emission because their income comes from oil, gas, potash and agriculture. That is a <em>composition</em> effect: what the economy produces, not how rich it is.</p>
            <p>With only ten provinces, one or two points can drive the fit. Toggle the territories and watch the slope change. The Stats lab repeats the exercise across countries, where the sample is large enough to test a curve.</p>
          </Concept>
        </div>
      </Section>

      <Section id="concepts" title="Concepts">
        <div className="two-col-even">
          <Concept title="The Porter hypothesis">
            <p>Michael Porter argued that well-designed environmental regulation can spur innovation that offsets compliance costs, making firms more competitive. Evidence is mixed: the ‘weak’ version (regulation induces innovation) has more support than the ‘strong’ version (it raises profits).</p>
          </Concept>
          <Concept title="Just transition and resource dependence">
            <p>Regions that depend on fossil fuels face concentrated job and tax-base losses as demand shifts, even if the national economy gains. A just transition policy targets retraining, regional diversification and pensions so that the costs of climate policy do not fall on a few communities.</p>
          </Concept>
        </div>
      </Section>

      <Section id="exercises" title="Exercises">
        <Exercises items={[
          { level: "Warm-up", skill: "Ratios", q: "ECT jobs are 1.7% of employment but the sector is 3.0% of GDP. What does that imply about output per worker in the sector compared with the economy?",
            answer: "GDP share above employment share means higher output per worker, roughly 3.0 ÷ 1.7 ≈ 1.8 times the average, consistent with capital-intensive activities like hydroelectric generation." },
          { level: "Core", skill: "Regression", q: "In the province scatter, note the slope and R² with and without the territories. Explain why they change.",
            answer: "The territories have small populations, high living costs and diesel-heavy energy, so they sit away from the provincial pattern. Adding or removing a few influential points changes a small-sample regression a lot, which is why the fit is fragile." },
          { level: "Core", skill: "Composition effects", q: "Quebec and Alberta have very different emissions per person. Name two reasons that are about what is produced, and one about how energy is generated.",
            answer: "Production: Alberta’s oil sands and gas processing; Saskatchewan’s potash and agriculture versus Quebec’s service-heavy economy and aluminium smelting powered by hydro. Energy: Quebec’s grid is about 95% hydro, Alberta’s mostly natural gas." },
          { level: "Stretch", skill: "Policy", q: "The ECT sector runs a trade deficit. Should Canada subsidise domestic clean-tech manufacturing? Give one efficiency argument for and one against.",
            answer: "For: knowledge spillovers and learning-by-doing are positive externalities that private firms under-supply. Against: subsidies can be captured by firms that would have invested anyway, and importing cheaper clean technology can cut emissions faster per dollar." },
        ]} />
      </Section>

      <Sources items={[
        { label: ct.source, url: ct.url },
        { label: "ECCC — National Inventory Report 1990–2024 (provincial emissions)", url: "https://www.canada.ca/en/environment-climate-change/services/environmental-indicators/greenhouse-gas-emissions.html" },
        { label: "Statistics Canada — Provincial and territorial economic accounts, 2024", url: "https://www.princeedwardisland.ca/fr/information/finances/gross-domestic-product-gdp-by-income-and-expenditure" },
      ]} />
    </div>
  );
}
