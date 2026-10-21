import type { Metadata } from "next";
import data from "@/public/data/pricing.json";
import { Concept, Exercises, Figures, PageHeader, Section, Sources } from "@/components/Teaching";
import { AbatementChart, ObpsCalculator, PriceChart } from "./PricingCharts";

export const metadata: Metadata = { title: "Carbon pricing" };

export default function PricingPage() {
  const r = (y: number) => data.rows.find((x) => x.year === y)!;
  return (
    <div className="page">
      <PageHeader
        kicker="Module: Carbon pricing"
        title="How does Canada price carbon now?"
        dek="Canada priced carbon in two ways: a charge on fuels paid by households and businesses, and output-based systems for large industrial emitters. The consumer fuel charge ended on April 1, 2025. Industrial pricing remains, on a slower path announced in May 2026."
      />
      <Figures items={[
        { label: "Benchmark price, 2025", value: `$${r(2025).benchmark}`, unit: "per t", note: "Up from $20 in 2019" },
        { label: "Consumer fuel charge", value: "$0", note: "Since April 1, 2025" },
        { label: "Industrial path, 2030", value: `$${r(2030).industrial}`, unit: "per t", note: `Previously $${r(2030).previous}` },
        { label: "Industrial path, 2040", value: `$${r(2040).industrial}`, unit: "per t", note: "Updated trajectory, May 2026" },
      ]} />

      <Section id="schedule" title="Price schedules">
        <div className="two-col">
          <PriceChart rows={data.rows as any} source={{ label: data.sources[1].label, url: data.sources[1].url }} />
          <Concept title="Why put a price on carbon?">
            <p>Greenhouse gases are a textbook <em>negative externality</em>: emitters do not pay for the damage their emissions cause. A Pigouvian tax equal to the marginal damage makes them face that cost, so they cut emissions wherever doing so is cheaper than paying.</p>
            <p>A price does not tell anyone <em>how</em> to cut. That is its strength: the regulator does not need to know each firm’s costs, yet the cheapest cuts happen first.</p>
            <p>The <em>social cost of carbon</em> estimates the marginal damage. Comparing it with the price path is a good class debate.</p>
          </Concept>
        </div>
      </Section>

      <Section id="obps" title="Output-based pricing: paying only above the line"
        lede="Large emitters face a limit based on how much they produce. They pay for emissions above it and earn credits below it.">
        <ObpsCalculator />
      </Section>

      <Section id="mac" title="Where does abatement stop?">
        <div className="two-col">
          <AbatementChart />
          <Concept title="Marginal abatement cost">
            <p>Each tonne of emissions can be avoided at some cost. Sorted from cheapest to most expensive, those costs form the marginal abatement cost (MAC) curve.</p>
            <p>A profit-maximising firm abates up to the point where the MAC equals the carbon price. A steeper curve means each extra tonne is harder to cut, so the same price buys less abatement.</p>
            <p>Under output-based pricing, the firm’s payments are smaller than under a full tax, but the abatement point is the same, because the marginal incentive is the same.</p>
          </Concept>
        </div>
      </Section>

      <Section id="systems" title="Three kinds of system">
        <div className="two-col-even">
          <Concept title="Output-based pricing systems">
            <p>Used in most provinces, either the federal Output-Based Pricing System or a provincial equivalent approved against the federal benchmark. Limits are output × a performance standard, so a growing firm gets a growing limit.</p>
            <p>This design guards against <em>carbon leakage</em>: production moving to places without a carbon price, which would cost Canadian jobs without cutting global emissions.</p>
          </Concept>
          <Concept title="Cap-and-trade and direct levies">
            <p>Quebec runs a cap-and-trade system linked with California. The government fixes total allowances, and the market sets the price.</p>
            <p>The Northwest Territories applies a direct carbon levy to large emitters. A tax fixes the price and lets quantity adjust; a cap fixes the quantity and lets the price adjust. Which is better depends on how uncertain abatement costs are.</p>
          </Concept>
        </div>
      </Section>

      <Section id="exercises" title="Exercises">
        <Exercises items={[
          { level: "Warm-up", skill: "OBPS arithmetic", q: "In the calculator, a facility produces 1 million tonnes with a standard of 0.80 and an actual intensity of 0.85, at $95 per tonne. What does it pay, and what is its average cost per tonne emitted?",
            answer: "Excess emissions are 1,000,000 × (0.85 − 0.80) = 50,000 t, so it pays $4.75 million. Average cost is $4.75M ÷ 850,000 t ≈ $5.59 per tonne emitted, but the marginal value of avoiding a tonne is still $95." },
          { level: "Core", skill: "Incidence", q: "Who bore the cost of the consumer fuel charge, and what was done with the revenue? Why did the government argue most households came out ahead?",
            hint: "Look up the Canada Carbon Rebate and think about how its payments related to household energy use.",
            answer: "Fuel suppliers remitted the charge but most of it was passed on to consumers through prices. Most revenue was returned as equal lump-sum rebates, so households that used less fuel than average received more than they paid; the price signal at the margin was kept while the average burden was offset." },
          { level: "Core", skill: "Tax versus cap", q: "Use the MAC chart: at $95/t with a slope of 4, how much is abated? If the true slope is 8, how much is abated at the same price? What does that imply about choosing a tax over a cap when costs are uncertain?",
            answer: "About 23.8 Mt at slope 4, about 11.9 Mt at slope 8. A tax fixes the cost per tonne but the quantity is uncertain; a cap fixes the quantity but the price is uncertain. Weitzman (1974) shows the better choice depends on whether the damage curve or the cost curve is steeper." },
          { level: "Stretch", skill: "Policy evaluation", q: "The updated industrial path reaches $130 in 2035 instead of $170 in 2030. Using the MAC logic, describe the expected effect on abatement and on the credibility of future targets.",
            answer: "A lower price means firms stop abating at a lower point on their MAC curves, so less abatement for the same technology. Long-lived investments (carbon capture, electrification) depend on expected future prices, so revisions can also reduce investment by making future prices less credible." },
        ]} />
      </Section>

      <Sources items={data.sources} />
    </div>
  );
}
