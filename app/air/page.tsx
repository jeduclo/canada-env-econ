import type { Metadata } from "next";
import data from "@/public/data/air.json";
import { Concept, Exercises, Figures, PageHeader, Section, Sources } from "@/components/Teaching";
import { PROVINCES, fmt, fmtSigned } from "@/lib/format";
import { ChangeChart, Pm25Chart, ShareChart, SoxNoxChart } from "./AirCharts";

export const metadata: Metadata = { title: "Air pollution" };

export default function AirPage() {
  const last = data.change[data.change.length - 1];
  const ab = data.provinceShare.find((r) => r.code === "AB")!;
  const sk = data.provinceShare.find((r) => r.code === "SK")!;
  const pm23 = data.pm25.find((r) => r.year === 2023)!;
  const prairies23 = data.pm25Regional.find((r) => r.year === 2023)!["Prairies and northern Ontario"];

  return (
    <div className="page">
      <PageHeader
        kicker="Module: Air pollution"
        title="Which pollutants have fallen, and who emits more than their share?"
        dek="Air pollutants damage health and ecosystems locally, which makes them a cleaner test of environmental policy than greenhouse gases. Some have fallen dramatically since 1990; one has risen; and the burden is spread unevenly across provinces."
      />
      <Figures items={[
        { label: "Sulphur oxides since 1990", value: `${fmtSigned(last.SOx, 0)}%`, note: "Acid-rain controls and coal closures" },
        { label: "Ammonia since 1990", value: `${fmtSigned(last.NH3, 0)}%`, note: "Mostly agriculture" },
        { label: `Alberta’s share of NOx`, value: `${fmt(ab.NOx, 0)}%`, note: `${fmt(ab.popShare, 0)}% of the population` },
        { label: "National PM2.5, 2023", value: fmt(pm23.average, 1), unit: "µg/m³", note: `Standard ${data.caaqs}; Prairies ${prairies23}` },
      ]} />

      <Section id="trends" title="Four decades of change">
        <div className="two-col">
          <ChangeChart rows={data.change} pollutants={data.pollutants} meta={data.changeMeta} />
          <Concept title="Why SOx fell so far">
            <p>Sulphur dioxide from smelters and coal plants caused acid rain across eastern Canada. Provincial caps, the 1991 Canada–U.S. Air Quality Agreement and, later, coal plant closures and cleaner fuels cut emissions by more than four-fifths.</p>
            <p>Ammonia moves the other way. It comes mostly from fertiliser and livestock, sources that are dispersed, hard to measure and lightly regulated. Diffuse sources are a classic hard case for policy.</p>
          </Concept>
        </div>
      </Section>

      <Section id="share" title="Emissions versus population"
        lede={<>Alberta has {fmt(ab.popShare, 1)}% of Canadians but produces {fmt(ab.NOx, 1)}% of nitrogen oxides. Saskatchewan has {fmt(sk.popShare, 1)}% of the population and {fmt(sk["PM2.5"], 1)}% of fine particulates. Production location, not population, drives the pattern.</>}>
        <ShareChart rows={data.provinceShare} pollutants={data.pollutants} meta={data.provinceShareMeta} />
      </Section>

      <Section id="quality" title="Emissions are not exposure">
        <div className="two-col">
          <Pm25Chart rows={data.pm25Regional} regions={data.regions} caaqs={data.caaqs} meta={data.aqMeta} />
          <Concept title="From emissions to damages">
            <p>What harms health is the concentration people breathe, which depends on where emissions occur, weather, and pollution arriving from elsewhere. In 2023, record wildfires pushed PM2.5 in the Prairies to {prairies23} µg/m³, nearly double the standard, even though industrial emissions barely changed.</p>
            <p>Economists value air quality with <em>damage functions</em>: concentration → health effects → monetary value (for example, the value of a statistical life). That chain is how benefit–cost analyses of air regulations are built.</p>
          </Concept>
        </div>
      </Section>

      <Section id="kt" title="In absolute terms">
        <SoxNoxChart rows={data.soxNox} meta={data.changeMeta} />
      </Section>

      <Section id="exercises" title="Exercises">
        <Exercises items={[
          { level: "Warm-up", skill: "Reading indexed data", q: "Which pollutant has increased since 1990, and by how much? Which has fallen the most?",
            answer: `Ammonia (NH₃) is the only one above its 1990 level, at ${fmtSigned(last.NH3, 0)}%. Sulphur oxides fell the most, ${fmtSigned(last.SOx, 0)}%.` },
          { level: "Core", skill: "Ratios", q: "Compute each province’s ‘pollution-to-population ratio’ for NOx (emission share ÷ population share). Which three provinces are highest? What industries might explain them?",
            hint: "Use the table view, then divide the NOx column by the population column.",
            answer: "Nunavut, the Northwest Territories and Alberta rank highest: Nunavut and the Northwest Territories rely on diesel generation and mining with tiny populations; Alberta hosts oil and gas extraction and processing. A ratio above 1 means more than a per-capita share." },
          { level: "Core", skill: "Externalities", q: "Wildfire smoke raised PM2.5 far above the standard in 2023. Is wildfire smoke an externality? Who could be held responsible, and what policy tools apply?",
            answer: "Partly. Natural ignition is not an externality, but climate change (driven by global emissions) raises fire risk, and land management choices affect fuel loads. Responses are mostly adaptation: forecasting, clean-air shelters, filtration, and forest fuel management, because the source cannot be priced directly." },
          { level: "Stretch", skill: "Environmental justice", q: `Emission shares are provincial. Why is that too coarse to study environmental justice? Describe how you would use NPRI facility locations and census data to do better.`,
            answer: "Exposure is local: two neighbourhoods in one province can differ greatly. A better design geocodes NPRI facility releases, buffers them (for example 5 km), joins to census dissemination areas, and compares income, Indigenous identity or visible-minority shares inside versus outside the buffers — the spatial join workflow from Chapter 7 of the course text." },
        ]} />
      </Section>

      <Sources items={[
        { label: "ECCC — Air pollutant emissions indicator (CESI), Air Pollutant Emissions Inventory", url: data.changeMeta.url },
        { label: "ECCC — Air quality indicator (CESI)", url: data.aqMeta.url },
        { label: "Statistics Canada — Population estimates (province shares, 2024)", url: "https://www150.statcan.gc.ca/n1/daily-quotidien/240925/dq240925d-eng.htm" },
      ]} />
    </div>
  );
}
