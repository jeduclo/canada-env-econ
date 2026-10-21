import type { Metadata } from "next";
import data from "@/public/data/energy.json";
import emissions from "@/public/data/emissions.json";
import { Concept, Exercises, Figures, PageHeader, Section, Sources } from "@/components/Teaching";
import { fmt, fmtSigned, pctChange } from "@/lib/format";
import { LowCarbonChart, MixChart, ProfileMap } from "./ElectricityCharts";

export const metadata: Metadata = { title: "Electricity" };

export default function ElectricityPage() {
  const rows = data.electricity;
  const last = rows[rows.length - 1];
  const y2005 = rows.find((r) => r.year === 2005)!;
  const elecGhg = emissions.sectorRows;
  const g05 = elecGhg.find((r) => r.year === 2005)!.Electricity;
  const gLast = elecGhg[elecGhg.length - 1].Electricity;

  return (
    <div className="page">
      <PageHeader
        kicker="Module: Electricity"
        title="How clean is Canada’s grid, and why does it vary so much?"
        dek={<>About {fmt(last.lowCarbonShare, 0)}% of Canada’s electricity came from low-carbon sources in {last.year}, mostly hydro. But the national figure averages provinces that run almost entirely on water with provinces that still burn coal and gas.</>}
      />
      <Figures items={[
        { label: `Low-carbon share, ${last.year}`, value: `${fmt(last.lowCarbonShare, 0)}%`, note: `${fmt(y2005.lowCarbonShare, 0)}% in 2005` },
        { label: `Hydro, ${last.year}`, value: fmt(last.Hydro, 0), unit: "TWh", note: `${fmt(((last.Hydro as number) / (last.total as number)) * 100, 0)}% of generation` },
        { label: "Coal power since 2005", value: `${fmtSigned(pctChange(y2005.Coal as number, last.Coal as number), 0)}%`, note: `${fmt(y2005.Coal, 0)} → ${fmt(last.Coal, 0)} TWh` },
        { label: "Electricity-sector GHG", value: `${fmtSigned(pctChange(g05, gLast), 0)}%`, note: `2005–2024, ${fmt(g05, 0)} → ${fmt(gLast, 0)} Mt` },
      ]} />

      <Section id="mix" title="The national mix">
        <MixChart rows={rows as any} sources={data.sources} meta={data.meta} />
      </Section>

      <Section id="provinces" title="Geography decides the grid">
        <ProfileMap profiles={data.profiles as any} />
      </Section>

      <Section id="trend" title="Cleaner over time, but only if the rivers cooperate"
        lede="The low-carbon share has moved between about 71% and 82% since 1990. Hydro output depends on rainfall and snowpack: dry years from 2023 cut hydro generation, and gas filled part of the gap.">
        <div className="two-col">
          <LowCarbonChart rows={rows as any} meta={data.meta} />
          <Concept title="Endowments and comparative advantage">
            <p>Quebec, Manitoba, British Columbia and Newfoundland and Labrador sit on large river systems; Alberta and Saskatchewan sit on coal and gas. Electricity is costly to move long distances, so each province historically built what its geography offered cheaply.</p>
            <p>This is why a single national carbon price produces very different provincial costs: the marginal abatement cost of cleaning a fossil grid is much higher than one that is already hydro.</p>
          </Concept>
        </div>
      </Section>

      <Section id="concepts" title="Concepts">
        <div className="two-col-even">
          <Concept title="Why the coal phase-out mattered so much">
            <p>Coal emits roughly twice the CO₂ of natural gas per unit of electricity. Ontario closed its last coal plant in 2014, and Alberta completed its coal-to-power phase-out in 2024, years ahead of the federal 2030 deadline.</p>
            <p>Look at the electricity sector line in the emissions module: it is the main reason national emissions fell after 2005.</p>
          </Concept>
          <Concept title="Electrification and the next decade">
            <p>Decarbonising transport and buildings mostly means switching them to electricity. That raises demand just as the grid must get cleaner, which is why transmission between provinces and storage are central policy questions.</p>
            <p>Interties let hydro provinces export clean power, but they require cooperation and long-lived investment, a classic public-good problem.</p>
          </Concept>
        </div>
      </Section>

      <Section id="exercises" title="Exercises">
        <Exercises items={[
          { level: "Warm-up", skill: "Reading stacked charts", q: "Switch the national mix to Share. Roughly what share of generation was coal in 2005, and what is it in the latest year?",
            hint: "Use the table view and divide coal by the total for each year." },
          { level: "Core", skill: "Spatial reasoning", q: "Which provinces would face the highest cost of a 2035 clean-grid requirement? Use the map and explain with marginal abatement costs.",
            answer: "Alberta, Saskatchewan, Nova Scotia and Nunavut, which rely mostly on fossil generation. Hydro provinces have little left to abate, so their marginal cost is low, while fossil-heavy provinces must replace or retrofit large shares of capacity." },
          { level: "Core", skill: "Linking modules", q: "Compare the fall in coal generation (this page) with the fall in electricity-sector emissions (Emissions module). Are they proportional? Why or why not?",
            answer: "Not exactly. Some coal was replaced by natural gas, which still emits (about half as much per kWh), and some by wind, solar and nuclear refurbishment returning to service. Demand growth also changes the total." },
          { level: "Stretch", skill: "Policy design", q: "Design an interprovincial transmission project between a hydro province and a fossil province. Who gains, who pays, and why might it not be built without government involvement?",
            answer: "The fossil province gains cleaner, possibly cheaper power; the hydro province gains export revenue. Costs are upfront and large, benefits are spread over decades and partly external (lower national emissions), so private investors under-provide it — a public-good and coordination problem." },
        ]} />
      </Section>

      <Sources items={[
        { label: "Our World in Data — Energy dataset (Ember; Energy Institute Statistical Review of World Energy)", url: data.meta.url },
        { label: data.profiles.source, url: data.profiles.url },
        { label: "ECCC — Greenhouse gas emissions indicator (electricity sector)", url: emissions.sectorMeta.url },
      ]} />
    </div>
  );
}
