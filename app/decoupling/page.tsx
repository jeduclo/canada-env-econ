import type { Metadata } from "next";
import data from "@/public/data/decoupling.json";
import { Concept, Exercises, Figures, PageHeader, Section, Sources } from "@/components/Teaching";
import { fmt, fmtSigned } from "@/lib/format";
import { DecouplingChart, Decomposition, KayaChart, PeersChart, type KayaRow } from "./KayaCharts";

export const metadata: Metadata = { title: "Decoupling" };

export default function DecouplingPage() {
  const rows = data.kaya as KayaRow[];
  const a = rows[0];
  const b = rows[rows.length - 1];
  const canada = data.peerRows.filter((r) => r.Canada !== null);
  const caLast = canada[canada.length - 1];
  const caPeak = canada.reduce((m, r) => ((r.Canada as number) > (m.Canada as number) ? r : m));

  return (
    <div className="page">
      <PageHeader
        kicker="Module: Decoupling"
        title="Can the economy grow while emissions fall?"
        dek={<>Between {a.year} and {b.year} Canada’s real GDP grew {fmt(b.gdpIdx - 100, 0)}% while fossil CO₂ grew {fmt(b.co2MtIdx - 100, 0)}%. That is <em>relative</em> decoupling. <em>Absolute</em> decoupling means emissions actually fall while output rises. The Kaya identity shows which forces pull each way.</>}
      />
      <Figures items={[
        { label: `GDP, ${a.year}–${b.year}`, value: `${fmtSigned(b.gdpIdx - 100, 0)}%`, note: "Constant international dollars" },
        { label: `Fossil CO₂, ${a.year}–${b.year}`, value: `${fmtSigned(b.co2MtIdx - 100, 0)}%`, note: `${fmt(a.co2Mt, 0)} → ${fmt(b.co2Mt, 0)} Mt` },
        { label: "Energy used per dollar", value: `${fmtSigned(b.energyPerGdpIdx - 100, 0)}%`, note: "Energy intensity of GDP" },
        { label: "CO₂ per person", value: fmt(caLast.Canada as number, 1), unit: "t", note: `${caLast.year}; peak ${fmt(caPeak.Canada as number, 1)} t in ${caPeak.year}` },
      ]} />

      <Section id="decoupling" title="Relative decoupling: the gap between the lines">
        <div className="two-col">
          <DecouplingChart rows={rows} meta={data.meta} />
          <Concept title="Two kinds of decoupling">
            <dl>
              <dt>Relative decoupling</dt>
              <dd>Emissions grow more slowly than GDP, so emissions intensity falls. Canada has done this since at least 1990.</dd>
              <dt>Absolute decoupling</dt>
              <dd>Emissions fall while GDP grows. This is what climate targets require, and Canada has only managed it in some periods.</dd>
            </dl>
            <p style={{ marginTop: 12 }}>This module uses fossil-fuel CO₂ from Our World in Data so that it can be paired with consistent long-run GDP and energy series. It is smaller than the national inventory total, which also counts methane, nitrous oxide and other gases.</p>
          </Concept>
        </div>
      </Section>

      <Section id="kaya" title="The Kaya identity"
        lede="An accounting identity, not a theory: it is true by definition, which makes it a clean way to sort the forces behind emissions.">
        <div className="two-col">
          <KayaChart rows={rows} meta={data.meta} />
          <Concept title="Four multiplied factors">
            <span className="formula">CO₂ = Population × (GDP / Population) × (Energy / GDP) × (CO₂ / Energy)</span>
            <p>Population and income growth push emissions up. Falling energy intensity (doing more with each unit of energy) and falling carbon intensity (cleaner energy) pull them down.</p>
            <p>Taking logs turns the product into a sum, so each factor’s log change is its contribution to the log change in emissions. That is what the decomposition below does.</p>
          </Concept>
        </div>
      </Section>

      <Section id="decomposition" title="Decompose any period yourself"
        lede="Choose two years. The bars show how much each factor contributed to the change in emissions between them.">
        <Decomposition rows={rows} meta={data.meta} />
      </Section>

      <Section id="peers" title="How Canada compares">
        <PeersChart rows={data.peerRows} peers={data.peers} meta={data.meta} />
      </Section>

      <Section id="exercises" title="Exercises">
        <Exercises items={[
          { level: "Warm-up", skill: "Indexing", q: "Why do we index both series to 1990 = 100 instead of plotting GDP in dollars and CO₂ in tonnes on the same chart?",
            answer: "They have different units and scales. A chart with two y-axes lets the designer choose any alignment, which can invent or hide a relationship. Indexing puts both on the same unit (percentage of a base year) so growth rates compare directly." },
          { level: "Core", skill: "Decomposition", q: "Run the decomposition for 1990–2005 and for 2005–2022. Which factor changed sign or size the most between the two periods?",
            hint: "Compare the income and carbon-intensity bars across the two runs.",
            answer: "Population pushes up by a similar amount in both periods and energy intensity falls in both. Two things changed: income per person grew far less after 2005 (about 29 log points before, 12 after, with the 2008–09 recession and the 2020 pandemic inside the window), and carbon intensity fell much faster (about −1 before, −8 after) as Ontario closed its coal plants. Together they turned a 22-point rise into a 4-point decline." },
          { level: "Core", skill: "Interpretation", q: "Energy intensity fell substantially. Name two different reasons this could happen and say which one a climate policy should aim for.",
            answer: "Efficiency gains (better engines, buildings, processes) and structural change (the economy shifting toward services that use less energy per dollar). Structural change can also mean energy-intensive production moved abroad, which reduces domestic emissions without reducing global ones; efficiency gains do not have that problem." },
          { level: "Stretch", skill: "Rebound effect", q: "Explain the rebound (Jevons) effect and how it could make energy-intensity gains overstate the true emissions saving.",
            answer: "Efficiency lowers the effective price of energy services, so people use more of them (driving further, heating larger homes). Part of the saving is ‘taken back’. The Kaya decomposition records the net result, so it cannot by itself separate the engineering saving from the behavioural response." },
        ]} />
      </Section>

      <Sources items={[
        { label: "Our World in Data — CO₂ and Greenhouse Gas Emissions dataset (GitHub)", url: data.meta.url },
        { label: "IPCC AR6 Working Group III — Mitigation of Climate Change (uses Kaya-style decompositions of emission drivers)", url: "https://www.ipcc.ch/report/ar6/wg3/" },
      ]} />
    </div>
  );
}
