import type { Metadata } from "next";
import data from "@/public/data/poverty.json";
import { Concept, Exercises, Figures, PageHeader, Section, Sources } from "@/components/Teaching";
import { fmtFixed, fmtMoney } from "@/lib/format";
import { GiniChart, IncomeComponents, MedianByProvince } from "./InequalityCharts";

export const metadata: Metadata = { title: "Inequality" };

export default function InequalityPage() {
  const g = data.gini;
  const last = g[g.length - 1];
  const g2019 = g.find((r) => r.year === 2019)!;
  const g2020 = g.find((r) => r.year === 2020)!;
  const inc = data.income;
  const seniors = inc.find((r) => r.family === "Unattached seniors")!;
  const nonSeniors = inc.find((r) => r.family === "Unattached non-seniors")!;

  return (
    <div className="page">
      <PageHeader
        kicker="Social conditions: Inequality"
        title="How unequal are incomes, and what do taxes and transfers change?"
        dek={<>Canada’s after-tax Gini coefficient was {fmtFixed(last.gini, 3)} in {last.year}. It fell to {fmtFixed(g2020.gini, 3)} in 2020 as pandemic benefits reached low-income households, then returned to its earlier level. Taxes and transfers matter most for seniors and lone parents; working-age adults living alone get very little.</>}
      />
      <Figures items={[
        { label: `Gini, after tax, ${last.year}`, value: fmtFixed(last.gini, 3), note: `${fmtFixed(g[0].gini, 3)} in ${g[0].year}` },
        { label: "Pandemic low", value: fmtFixed(g2020.gini, 3), note: `2020, down from ${fmtFixed(g2019.gini, 3)} in 2019` },
        { label: "Unattached seniors: transfers", value: fmtMoney(seniors.transfers), note: `vs ${fmtMoney(seniors.market)} market income` },
        { label: "Unattached non-seniors: transfers", value: fmtMoney(nonSeniors.transfers), note: `vs ${fmtMoney(nonSeniors.market)} market income` },
      ]} />

      <Section id="gini" title="Inequality over a decade">
        <div className="two-col">
          <GiniChart rows={g} source={{ label: data.giniMeta.source, url: data.giniMeta.url }} />
          <Concept title="Reading a Gini coefficient">
            <p>Line everyone up from lowest to highest income and plot the cumulative share of income against the cumulative share of people: the <em>Lorenz curve</em>. The Gini is the area between that curve and the line of perfect equality, divided by the whole area under that line.</p>
            <p>Small numbers hide big shifts. A fall from 0.299 to 0.281, as in 2020, is a large change by historical standards.</p>
            <p>Statistics Canada adjusts incomes for household size, so a family of four isn’t compared directly with a person living alone.</p>
          </Concept>
        </div>
      </Section>

      <Section id="components" title="Who relies on transfers"
        lede="Market income is what people earn from work and investments. Transfers include pensions, child benefits, employment insurance and social assistance.">
        <IncomeComponents rows={inc} source={{ label: data.incomeMeta.source, url: data.incomeMeta.url }} />
      </Section>

      <Section id="regions" title="Income across the country">
        <div className="two-col">
          <MedianByProvince rows={data.medianIncome} source={{ label: data.medianMeta.source, url: data.medianMeta.url }} />
          <Concept title="High incomes, high costs">
            <p>The territories have the highest median incomes, partly because of public-sector jobs and northern allowances, but also the highest prices for food, fuel and housing. A dollar of income buys less in Iqaluit than in Halifax.</p>
            <p>This is why poverty lines like the Market Basket Measure are set region by region rather than nationally.</p>
          </Concept>
        </div>
      </Section>

      <Section id="exercises" title="Exercises">
        <Exercises items={[
          { level: "Warm-up", skill: "Reading charts", q: "For which family type do government transfers exceed market income? What explains it?",
            answer: "Unattached seniors ($23,500 in transfers vs $18,500 market income). Most are retired, so pensions (OAS, GIS, CPP/QPP) replace earnings." },
          { level: "Core", skill: "Redistribution", q: "Why did the Gini coefficient fall in 2020 even though many people lost jobs?",
            answer: "Market incomes fell, especially at the bottom, but temporary benefits (CERB and top-ups to existing programs) replaced more than the lost earnings for many low-income workers. After-tax income at the bottom rose relative to the middle, so after-tax inequality fell." },
          { level: "Core", skill: "Measurement", q: "Two countries have the same Gini. Can their income distributions still be very different? Sketch two Lorenz curves to show it.",
            answer: "Yes. Lorenz curves can cross: one country may have a poorer bottom but a more equal top, the other the reverse, and the areas can still be equal. That is why analysts also look at income shares by decile or the ratio of the 90th to 10th percentile." },
          { level: "Stretch", skill: "Policy analysis", q: "Working-age adults living alone receive a median of $1,200 in transfers and have a 33% poverty rate. Propose and cost a targeted benefit for this group, and discuss its effect on work incentives.",
            answer: "Options include expanding the Canada Workers Benefit or a basic income for single adults. A good answer estimates the number of people (about 1.6 million single adults below the line), sets a benefit level, and discusses phase-out rates: a steep clawback creates high effective marginal tax rates that can discourage extra work." },
        ]} />
      </Section>

      <Sources items={[
        { label: data.giniMeta.source, url: data.giniMeta.url },
        { label: data.incomeMeta.source, url: data.incomeMeta.url },
        { label: data.medianMeta.source, url: data.medianMeta.url },
      ]} />
    </div>
  );
}
