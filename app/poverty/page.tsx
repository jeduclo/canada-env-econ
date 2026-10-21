import type { Metadata } from "next";
import data from "@/public/data/poverty.json";
import { Concept, Exercises, Figures, PageHeader, Section, Sources } from "@/components/Teaching";
import ProvinceCompare from "@/components/ProvinceCompare";
import { fmtFixed } from "@/lib/format";
import { PovertyTrend } from "./PovertyCharts";

export const metadata: Metadata = { title: "Poverty" };

export default function PovertyPage() {
  const rows = data.age.rows as Record<string, { pct: number[]; thousands?: number[] }>;
  const all = rows["All persons"];
  const i = all.pct.length - 1;
  const keys = Object.keys(rows);
  const provs = data.province;
  const src = { label: data.age.source, url: data.age.url };

  return (
    <div className="page">
      <PageHeader
        kicker="Social conditions: Poverty"
        title="Who lives below the official poverty line?"
        dek={<>In 2024, {fmtFixed(all.pct[i], 1)}% of Canadians, {fmtFixed(all.thousands![i] / 1000, 2)} million people, had incomes below Canada’s official poverty line. The rate fell to a record low of {fmtFixed(all.pct[0], 1)}% in 2020, when pandemic benefits were paid, then rose as they ended and prices climbed.</>}
      />
      <Figures items={[
        { label: "Poverty rate, 2024", value: `${fmtFixed(all.pct[i], 1)}%`, note: `${fmtFixed(all.pct[0], 1)}% in 2020` },
        { label: "Children under 18", value: `${fmtFixed(rows["Children under 18"].pct[i], 1)}%`, note: `${fmtFixed(rows["Children in one-parent families (parent a woman+)"].pct[i], 1)}% in one-parent families led by a woman+` },
        { label: "Working-age adults living alone", value: `${fmtFixed(rows["Adults 18–64 not in a family"].pct[i], 1)}%`, note: "The highest-risk group" },
        { label: "Seniors 65+", value: `${fmtFixed(rows["Seniors 65+"].pct[i], 1)}%`, note: "Lowest of any age group" },
      ]} />

      <Section id="trend" title="The pandemic dip and the rebound">
        <div className="two-col">
          <PovertyTrend rows={data.trend} keys={keys} source={src} />
          <Concept title="Canada’s official poverty line">
            <p>Since 2019, the <em>Market Basket Measure</em> (MBM) is Canada’s official poverty line. A family is poor if its disposable income can’t buy a modest basket of food, clothing, shelter, transportation and other necessities in its own region.</p>
            <p>The basket is priced separately for more than 60 regions, so the line is higher in Toronto than in rural New Brunswick. Statistics Canada rebased it in 2023 to reflect current spending, which is why this series starts in 2020.</p>
            <p>The 2020 low is a natural experiment: temporary benefits such as the CERB raised incomes at the bottom faster than jobs were lost.</p>
          </Concept>
        </div>
      </Section>

      <Section id="provinces" title="Poverty across the country">
        <ProvinceCompare title="Poverty rate by province and territory" subtitle="% of persons below the Market Basket Measure. Click a province for its change."
          rows={provs.map((r) => ({ code: r.code, a: r.pov2023, b: r.pov2024 }))} labelA="2023" labelB="2024" unit="%"
          measure="Poverty rate, 2024 (% of persons)" thresholds={[8, 10, 11, 12, 15]}
          source={{ label: data.provinceMeta.source, url: data.provinceMeta.url }} csvName="poverty_by_province"
          note="2023 values for Prince Edward Island and Yukon were not published in the release." />
      </Section>

      <Section id="concepts" title="Concepts">
        <div className="two-col-even">
          <Concept title="Absolute and relative poverty lines">
            <p>The MBM is an <em>absolute</em> line: it moves with the cost of a fixed basket. The <em>Low Income Measure</em> (half of median income) is <em>relative</em>: it moves with typical incomes, and it is used for international comparisons.</p>
            <p>The choice matters. In a recession, absolute poverty can rise while relative poverty falls, because median income falls too.</p>
          </Concept>
          <Concept title="Why seniors are less poor">
            <p>In the 1970s, seniors had the highest poverty rates in Canada. Old Age Security, the Guaranteed Income Supplement and the Canada Pension Plan changed that. No equivalent income floor exists for working-age adults without children, which is why their rate is now the highest.</p>
          </Concept>
        </div>
      </Section>

      <Section id="exercises" title="Exercises">
        <Exercises items={[
          { level: "Warm-up", skill: "Reading charts", q: "By how many percentage points did the overall poverty rate rise between 2020 and 2023?",
            answer: `From ${fmtFixed(all.pct[0], 1)}% to ${fmtFixed(all.pct[3], 1)}%, an increase of ${fmtFixed(all.pct[3] - all.pct[0], 1)} points.` },
          { level: "Core", skill: "Natural experiments", q: "Explain why 2020 can be used as a natural experiment on income support. What are the limits of that comparison?",
            answer: "Large temporary transfers arrived suddenly and then ended, so changes in poverty around them reflect the transfers more than slow-moving factors. Limits: 2020 also had job losses, lockdowns and changes in spending, so other things were not held constant." },
          { level: "Core", skill: "Regional prices", q: "Quebec’s poverty rate (7.0%) is well below Ontario’s (12.5%) even though Ontario’s median income is higher. Give two reasons.",
            hint: "Think about what the MBM compares income against, and about provincial programs.",
            answer: "The MBM basket costs less where rents are lower, and Quebec’s rents are generally lower than Ontario’s. Quebec also has more generous family policies (subsidized childcare, provincial child benefits), which raise disposable income at the bottom." },
          { level: "Stretch", skill: "Target evaluation", q: "Canada’s Poverty Reduction Strategy targets a 50% cut in poverty from 2015 by 2030. Find the 2015 baseline in Statistics Canada table 11-10-0135-01 and assess whether the target is on track.",
            answer: "The 2015 rate on the 2018 base was about 14.5%, so the target is about 7.25%. The 2020 rate met it, but the rebound to about 11% in 2023–2024 puts it off track. Note that base revisions affect comparisons." },
        ]} />
      </Section>

      <Sources items={[
        { label: data.age.source, url: data.age.url },
        { label: data.provinceMeta.source, url: data.provinceMeta.url },
      ]} />
    </div>
  );
}
