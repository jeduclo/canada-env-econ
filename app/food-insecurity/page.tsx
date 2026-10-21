import type { Metadata } from "next";
import data from "@/public/data/food.json";
import { Concept, Exercises, Figures, PageHeader, Section, Sources } from "@/components/Teaching";
import ProvinceCompare from "@/components/ProvinceCompare";
import { PROVINCES, fmtFixed } from "@/lib/format";
import { FamilyTrend, WhoBars } from "./FoodCharts";

export const metadata: Metadata = { title: "Food insecurity" };

export default function FoodInsecurityPage() {
  const all = data.family.rows["All persons"];
  const last = all.pct.length - 1;
  const keys = Object.keys(data.family.rows);
  const sev = data.severity;
  const who = [
    ...Object.entries(sev.values).map(([k, v]) => ({ group: `${k} food insecurity`, pct: v as number })),
    ...Object.entries(sev.groups).map(([k, v]) => ({ group: k, pct: v as number })),
  ];
  const provs = data.province.filter((r) => r.code !== "CA");
  const top = [...provs].sort((a, b) => b.fi2024 - a.fi2024)[0];
  const low = [...provs].filter((r) => !["YT", "NT", "NU"].includes(r.code)).sort((a, b) => a.fi2024 - b.fi2024)[0];
  const src = { label: data.family.source, url: data.family.url };

  return (
    <div className="page">
      <PageHeader
        kicker="Social conditions: Food insecurity"
        title="How many Canadians can’t reliably afford food?"
        dek={<>In 2024, {fmtFixed(all.pct[last], 1)}% of people in Canada, about {fmtFixed(all.thousands![last] / 1000, 1)} million, lived in a household that worried about or went without food because of a lack of money. It is the first decline after three years of increases, and the level is still far above 2020.</>}
      />
      <Figures items={[
        { label: "People in food-insecure households, 2024", value: `${fmtFixed(all.pct[last], 1)}%`, note: `${fmtFixed(all.pct[0], 1)}% in 2020` },
        { label: "Children under 18", value: `${fmtFixed(sev.children_pct, 1)}%`, note: "About 2.4 million children" },
        { label: "One-parent families led by a woman+", value: `${fmtFixed(data.family.rows["One-parent families, parent a woman+"].pct[last], 1)}%`, note: "Highest of any family type" },
        { label: "Severe food insecurity", value: `${fmtFixed(sev.values.Severe, 1)}%`, note: "Skipping meals or going days without food" },
      ]} />

      <Section id="trend" title="A sharp rise after 2020, and a first decline in 2024">
        <div className="two-col">
          <FamilyTrend rows={data.trend} keys={keys} source={src} />
          <Concept title="How food insecurity is measured">
            <p>Statistics Canada uses the 18-question Household Food Security Survey Module. Questions range from worrying that food will run out to adults not eating for a whole day, and separate questions ask about children.</p>
            <p>Households are classed as <em>marginally</em> food insecure (worry or limited choice), <em>moderately</em> (compromised quality or quantity) or <em>severely</em> (reduced intake, skipped meals). All three are counted here.</p>
            <p>The survey asks about the previous 12 months. Statistics Canada labels the latest figures 2024; the interviews took place in early 2025, so some researchers label them 2025.</p>
          </Concept>
        </div>
      </Section>

      <Section id="provinces" title="Where it is highest"
        lede={<>{PROVINCES[top.code]} has by far the highest rate at {fmtFixed(top.fi2024, 1)}%. Among provinces, {PROVINCES[low.code]} is lowest at {fmtFixed(low.fi2024, 1)}%.</>}>
        <ProvinceCompare title="Food insecurity by province and territory" subtitle="% of persons living in food-insecure households. Click a province for its change."
          rows={provs.map((r) => ({ code: r.code, a: r.fi2023, b: r.fi2024 }))} labelA="2023" labelB="2024" unit="%"
          measure="Food insecurity, 2024 (% of persons)" thresholds={[18, 22, 25, 28, 40]}
          source={{ label: data.provinceMeta.source, url: data.provinceMeta.url }} csvName="food_insecurity_by_province"
          note="The Northwest Territories estimate is less precise; treat its large drop with caution." />
      </Section>

      <Section id="who" title="Who is affected">
        <div className="two-col">
          <WhoBars rows={who} source={{ label: sev.source, url: sev.url }} />
          <Concept title="An income problem, not a food problem">
            <p>Food insecurity tracks income closely. It is highest for one-parent families, people living alone below retirement age, renters and people relying on social assistance.</p>
            <p>Seniors are a useful contrast. Their rate is far lower, largely because Old Age Security and the Guaranteed Income Supplement set an income floor that working-age adults don’t have.</p>
            <p>That is why researchers argue for income-based responses (benefits, minimum wages, social assistance rates) rather than food charity alone.</p>
          </Concept>
        </div>
      </Section>

      <Section id="exercises" title="Exercises">
        <Exercises items={[
          { level: "Warm-up", skill: "Reading charts", q: "Which family type had the largest increase in food insecurity between 2020 and 2023, in percentage points?",
            hint: "Use the table view and subtract the 2020 column from the 2023 column.",
            answer: "One-parent families led by a woman+ rose from 37.0% to 52.7%, an increase of 15.7 points." },
          { level: "Core", skill: "Comparing groups", q: "Senior families have a food insecurity rate of 9.9%, while unattached people under 65 have 30.4%. Use the Poverty module’s income table to explain the gap.",
            answer: "Seniors receive large, stable public transfers (about $23,500 median for unattached seniors) indexed to inflation. Unattached non-seniors receive almost no transfers ($1,200 median) and depend on earnings, so job loss or low wages translate directly into food insecurity." },
          { level: "Core", skill: "Measurement", q: "Why might food insecurity and the poverty rate move differently from year to year?",
            answer: "Poverty compares annual income to a basket cost; food insecurity asks about experiences over the past 12 months. Food prices can rise faster than the basket, people above the poverty line can still face shocks (rent increases, debt), and the two refer to slightly different periods." },
          { level: "Stretch", skill: "Policy design", q: "Design a policy to cut child food insecurity by a third. Who would it target, how would you fund it, and how would you measure success with this data?",
            answer: "A strong answer targets income (for example, a top-up to the Canada Child Benefit for low-income one-parent families), estimates cost from the number of children affected, and proposes tracking the children’s food insecurity rate by family type in the Canadian Income Survey each year." },
        ]} />
      </Section>

      <Sources items={[
        { label: data.family.source, url: data.family.url },
        { label: "Statistics Canada — The Daily, Canadian Income Survey, 2024 (April 29, 2026)", url: sev.url },
        { label: "Right to Food coalition — Highlights from the 2024 Canadian Income Survey (provincial rates)", url: data.provinceMeta.url },
        { label: "PROOF, University of Toronto — New data on household food insecurity", url: data.provinceMeta.url2 },
      ]} />
    </div>
  );
}
