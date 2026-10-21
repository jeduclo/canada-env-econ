import type { Metadata } from "next";
import data from "@/public/data/emissions.json";
import { Concept, Exercises, Figures, PageHeader, Section, Sources } from "@/components/Teaching";
import { fmt, fmtSigned, pctChange } from "@/lib/format";
import SectorChart from "./SectorChart";
import NationalChart from "./NationalChart";
import ProvinceExplorer from "./ProvinceExplorer";

export const metadata: Metadata = { title: "Emissions & the economy" };

export default function EmissionsPage() {
  const nat = data.national;
  const last = nat[nat.length - 1];
  const b2005 = nat.find((d) => d.year === 2005)!;
  const peak = nat.reduce((a, b) => (b.ghg > a.ghg ? b : a));
  const target2030 = Math.round(b2005.ghg * 0.6);
  const ab = data.provinces.find((p) => p.code === "AB")!;
  const qc = data.provinces.find((p) => p.code === "QC")!;
  const on = data.provinces.find((p) => p.code === "ON")!;
  const yearsLeft = 2030 - last.year;
  const neededPerYear = (last.ghg - target2030) / yearsLeft;
  const histPerYear = (b2005.ghg - last.ghg) / (last.year - 2005);

  return (
    <div className="page">
      <PageHeader
        kicker="Module: Emissions & the economy"
        title="Where do Canada’s greenhouse gases come from?"
        dek={<>Canada emitted {last.ghg} Mt CO₂e in {last.year}, {fmt(Math.abs(pctChange(b2005.ghg, last.ghg)), 1)}% below 2005. The national total hides large differences between sectors and between provinces, and which one you look at depends on what you divide by.</>}
      />
      <Figures items={[
        { label: `Total, ${last.year}`, value: String(last.ghg), unit: "Mt CO₂e", note: `Peak was ${peak.ghg} Mt in ${peak.year}` },
        { label: "Change since 2005", value: `${fmtSigned(pctChange(b2005.ghg, last.ghg), 1)}%`, note: "2030 target is −40% to −45%" },
        { label: "Per person", value: fmt(data.intensity.per_capita_t["2024"], 1), unit: "t", note: `${data.intensity.per_capita_t["1990"]} t in 1990` },
        { label: "Per dollar of GDP", value: fmt(data.intensity.per_gdp_mt_per_billion["2024"], 2), unit: "Mt per $B", note: `Down from ${data.intensity.per_gdp_mt_per_billion["1990"]} in 1990` },
      ]} />

      <Section id="sectors" title="Sectors: what the economy does shapes what it emits"
        lede="The inventory assigns every tonne to the economic activity that released it. Switch to the share view to see how the mix has shifted.">
        <SectorChart rows={data.sectorRows} sectors={data.sectors} meta={data.sectorMeta} />
      </Section>

      <Section id="targets" title="How far is the 2030 target?"
        lede={<>Falling from {last.ghg} Mt to {target2030} Mt by 2030 means cutting about {fmt(neededPerYear, 0)} Mt every year. From 2005 to {last.year}, emissions fell by about {fmt(histPerYear, 1)} Mt a year on average.</>}>
        <div className="two-col">
          <NationalChart national={nat} targets={data.targets} meta={data.nationalMeta} />
          <Concept title="Reading a target as an economist">
            <p>A target is a quantity constraint. The policy question is how to meet it at the lowest total cost, which happens when the <em>marginal</em> cost of the last tonne avoided is equal across all sources.</p>
            <p>That is why economists prefer a uniform carbon price to sector-by-sector rules: firms with cheap abatement cut more, firms with expensive abatement cut less, and the total is reached for less.</p>
            <p>Notice the 2020 dip. It came from the pandemic, not from policy, and most of it rebounded. A single year is weak evidence of a trend.</p>
          </Concept>
        </div>
      </Section>

      <Section id="provinces" title="Provinces: totals, per person, or per dollar?"
        lede={<>Ontario emits {fmt(on.ghg2024, 1)} Mt and Alberta {fmt(ab.ghg2024, 1)} Mt. Per person, Alberta emits {fmt(ab.perCapita, 1)} t and Quebec {fmt(qc.perCapita, 1)} t, a ratio of about {fmt(ab.perCapita / qc.perCapita, 0)} to 1.</>}>
        <ProvinceExplorer rows={data.provinces} meta={data.provinceMeta} />
      </Section>

      <Section id="concepts" title="Concepts">
        <div className="two-col-even">
          <Concept title="Production versus consumption accounting">
            <p>The national inventory counts emissions where they are <em>produced</em>. Oil extracted in Alberta and burned in the United States counts against Alberta; a phone made in China and used in Toronto does not count against Ontario.</p>
            <p>Consumption-based accounts reassign emissions to the final user. For a resource exporter like Canada the two can differ substantially, and they lead to different arguments about who should pay for abatement.</p>
          </Concept>
          <Concept title="Intensity is a ratio, so check both parts">
            <p>Emissions intensity (tonnes per dollar of GDP) can fall because emissions fall, because GDP rises, or both. Canada’s intensity fell about 48% from 1990 to 2024 while total emissions rose about 13%.</p>
            <p>Provincial per-person figures are also ratios. Small populations with energy-intensive industry, such as Saskatchewan and Alberta, have high values even if each household behaves like households elsewhere. Avoid the <em>ecological fallacy</em>: a provincial average says little about any individual resident.</p>
          </Concept>
        </div>
      </Section>

      <Section id="exercises" title="Exercises">
        <Exercises items={[
          { level: "Warm-up", skill: "Reading charts", q: "Which sector had the largest absolute decline in emissions between 2005 and 2024? Use the table view to get the exact numbers.",
            hint: "Switch the sector chart to Table and subtract the 2024 row from the 2005 row for each sector.",
            answer: "Electricity, from 115.9 Mt to 49.6 Mt (about −66 Mt), mainly from Ontario’s coal phase-out (completed in 2014) and later coal retirements in Alberta." },
          { level: "Core", skill: "Ratios and indexing", q: "Rank the provinces by total emissions, then by tonnes per person, then by tonnes per $1 million of GDP. Which provinces move the most between rankings, and why?",
            hint: "Look at small, resource-heavy economies and at large service economies.",
            answer: "Saskatchewan jumps up on per-person and per-GDP measures because a small population hosts coal power, potash, agriculture and oil. Ontario drops sharply on per-person terms because a large population shares a low-carbon grid." },
          { level: "Core", skill: "Policy arithmetic", q: "If emissions fall at their 2005–2024 average pace, in what year would Canada reach its 2030 target level? What does that tell you about the policy gap?",
            hint: `The average decline is about ${fmt(histPerYear, 1)} Mt per year. The 2030 target ceiling is ${target2030} Mt.`,
            answer: `At about ${fmt(histPerYear, 1)} Mt per year it would take roughly ${fmt((last.ghg - target2030) / histPerYear, 0)} years from ${last.year}, far beyond 2030. Meeting the target requires roughly ${fmt(neededPerYear / histPerYear, 0)} times the historical pace.` },
          { level: "Stretch", skill: "Argumentation", q: "Alberta argues that much of its oil-and-gas emissions are ‘embodied’ in exports consumed elsewhere. Write a short argument for and against assigning those emissions to Alberta for policy purposes.",
            answer: "For production accounting: the producing jurisdiction controls the extraction and the methane and combustion at the site, and international agreements are built on it. For consumption accounting: demand drives the emissions and production limits can simply move output elsewhere (leakage). A good answer links this to border carbon adjustments." },
        ]} />
      </Section>

      <Sources items={[
        { label: "ECCC — Greenhouse gas emissions indicator (CESI), National Inventory Report 1990–2024", url: data.sectorMeta.url },
        { label: data.provinceMeta.popSource, url: data.provinceMeta.popUrl },
        { label: data.provinceMeta.gdpSource, url: data.provinceMeta.gdpUrl },
        { label: data.targets.source, url: data.targets.url },
      ]} />
    </div>
  );
}
