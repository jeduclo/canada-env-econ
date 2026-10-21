import type { Metadata } from "next";
import data from "@/public/data/climate.json";
import { Concept, Exercises, Figures, PageHeader, Section, Sources } from "@/components/Teaching";
import { fmt, fmtSigned } from "@/lib/format";
import { SeasonChart, TemperatureChart } from "./ClimateCharts";

export const metadata: Metadata = { title: "Climate change" };

export default function ClimatePage() {
  const t = data.temperature;
  const last = t[t.length - 1];
  const warmest = [...t].sort((a, b) => b.departure - a.departure).slice(0, 3);
  const firstDecade = t.slice(0, 10).reduce((s, r) => s + r.departure, 0) / 10;
  const lastDecade = t.slice(-10).reduce((s, r) => s + r.departure, 0) / 10;
  const meta = { ...data.meta };

  return (
    <div className="page">
      <PageHeader
        kicker="Module: Climate change"
        title="How fast is Canada warming?"
        dek={<>Canada’s annual average temperature has risen by about {fmt(data.totalChange, 1)} °C since 1948, roughly twice the global rate. Warming is fastest in winter and in the North, which matters for permafrost, ice roads, fisheries, agriculture and wildfire.</>}
      />
      <Figures items={[
        { label: "Trend since 1948", value: `+${fmt(data.totalChange, 1)}`, unit: "°C", note: `+${fmt(data.slopePerDecade, 2)} °C per decade` },
        { label: `${last.year} departure`, value: fmtSigned(last.departure, 1), unit: "°C", note: "Relative to 1961–1990" },
        { label: "Warmest years", value: warmest.map((w) => w.year).join(", "), note: warmest.map((w) => `${fmtSigned(w.departure, 1)} °C`).join(", ") },
        { label: "Last decade vs first", value: `+${fmt(lastDecade - firstDecade, 1)}`, unit: "°C", note: "Mean of 10 most recent vs 1948–1957" },
      ]} />

      <Section id="series" title="Year-to-year noise around a clear trend">
        <TemperatureChart rows={t} slope={data.slopePerDecade} meta={meta} />
      </Section>

      <Section id="seasons" title="Winters are warming fastest">
        <div className="two-col">
          <SeasonChart seasonal={data.seasonal} meta={meta} />
          <Concept title="Signal and noise">
            <p>Any single year can be cold or warm because of weather patterns such as El Niño. A trend estimated over decades separates the slow signal from that noise.</p>
            <p>The trend line here is an ordinary least squares fit of departure on year. Its slope, in °C per year, multiplied by the number of years gives the total change the trend implies.</p>
            <p>Try the 5-year average overlay: smoothing reveals the trend without assuming it is a straight line.</p>
          </Concept>
        </div>
      </Section>

      <Section id="economics" title="Why economists care">
        <div className="two-col-even">
          <Concept title="Damages and adaptation">
            <p>Warming changes the productivity of land, labour and capital. Some effects are gains (longer growing seasons in parts of the Prairies), many are losses (wildfire, flooding, infrastructure on thawing permafrost, heat stress).</p>
            <p><em>Adaptation</em> spending, such as flood defences or fire-resistant building codes, reduces damages but competes with other uses of public money. Benefit–cost analysis compares the two.</p>
          </Concept>
          <Concept title="Discounting the future">
            <p>Most climate damages arrive decades after the emissions that cause them. The discount rate used to compare future damages with today’s costs is one of the most debated numbers in economics: a higher rate makes future damages look smaller and justifies less action today.</p>
          </Concept>
        </div>
      </Section>

      <Section id="exercises" title="Exercises">
        <Exercises items={[
          { level: "Warm-up", skill: "Reading charts", q: "How many of the last 20 years were colder than the 1961–1990 average? Use the table view.",
            answer: `Count the negative departures from ${last.year - 19} to ${last.year}. In this series there are none: every year since 2005 is at or above the reference.` },
          { level: "Core", skill: "Regression", q: "Download the CSV and fit departure = a + b × year in a spreadsheet or Python. Do you get the slope shown on the chart? Then fit it only for 1980 onwards. Is warming speeding up?",
            hint: "In Python: numpy.polyfit(years, departures, 1). The slope is in °C per year; multiply by 10 for per decade.",
            answer: `Over the full period the slope is about ${fmt(data.slopePerDecade, 2)} °C per decade. Fitting from 1980 onward gives a steeper slope, which is consistent with acceleration, although a shorter window also has more uncertainty.` },
          { level: "Core", skill: "Statistics", q: "Why does the chart use departures from a reference period instead of absolute temperatures?",
            answer: "Departures (anomalies) remove the effect of where stations are located. A mountain station and a coastal station have very different absolute temperatures but similar anomalies, so anomalies can be averaged across the country meaningfully." },
          { level: "Stretch", skill: "Economics of adaptation", q: "Pick one Canadian sector (northern transport, Prairie agriculture, or forestry). List one cost and one benefit of a warmer winter, and propose an adaptation investment with how you would evaluate it.",
            answer: "Example: northern transport. Cost: shorter ice-road seasons raise freight costs for remote communities. Benefit: longer ice-free shipping seasons. Adaptation: all-season roads, evaluated by comparing discounted construction and maintenance costs with avoided airfreight costs over the asset life." },
        ]} />
      </Section>

      <Sources items={[
        { label: "ECCC — Temperature change in Canada indicator (CESI), Adjusted and Homogenized Canadian Climate Data", url: data.meta.url },
        { label: "Canada’s Changing Climate Report (2019)", url: "https://changingclimate.ca/CCCR2019/" },
      ]} />
    </div>
  );
}
