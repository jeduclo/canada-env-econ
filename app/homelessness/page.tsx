import type { Metadata } from "next";
import data from "@/public/data/homelessness.json";
import { Concept, Exercises, Figures, PageHeader, Section, Sources } from "@/components/Teaching";
import { fmtFixed, fmtSigned, pctChange } from "@/lib/format";
import { CapacityMap, ChronicChart, PitCharts, ProfileChart, ShelterUsers } from "./HomelessCharts";

export const metadata: Metadata = { title: "Homelessness" };

export default function HomelessnessPage() {
  const s = data.shelter;
  const last = s[s.length - 1];
  const first = s[0];
  const ch = data.chronic;
  const chLast = ch[ch.length - 1];
  const pit = data.pit;
  const shelterSrc = { label: data.shelterMeta.source, url: data.shelterMeta.url };

  return (
    <div className="page">
      <PageHeader
        kicker="Social conditions: Homelessness"
        title="How many people experience homelessness, and why are counts so hard?"
        dek={<>An estimated {fmtFixed(last.users, 0)} people stayed in an emergency shelter at least once in {last.year}, and shelters were {fmtFixed(last.occupancy, 1)}% full on an average night. Fewer people use shelters than in 2005, but those who do stay longer: chronic homelessness has risen to about {fmtFixed(chLast.count, 0)} people.</>}
      />
      <Figures items={[
        { label: `Shelter users, ${last.year}`, value: fmtFixed(last.users, 0), note: `${fmtSigned(pctChange(first.users, last.users), 0)}% since ${first.year}` },
        { label: "Chronically homeless", value: fmtFixed(chLast.count, 0), note: `${fmtFixed(chLast.pct, 1)}% of shelter users, ${fmtSigned(pctChange(ch[0].count, chLast.count), 0)}% since ${ch[0].year}` },
        { label: "Counted on one night, 2024", value: fmtFixed(pit.total, 0), note: `In ${pit.communities} communities` },
        { label: "Unsheltered that night", value: fmtFixed(pit.by_location.Unsheltered, 0), note: `${fmtSigned(pit.change_pct_vs_2020_22.Unsheltered, 0)}% vs 2020–22 (same communities)` },
      ]} />

      <Section id="shelters" title="Two decades of shelter data">
        <div className="two-col">
          <ShelterUsers rows={s} source={shelterSrc} />
          <Concept title="Fewer people, longer stays">
            <p>The number of different people using shelters fell from about 156,000 in 2005 to under 120,000, yet there are more beds than ever and they are still close to 90% full. The reason is length of stay: a growing share of users are chronically homeless, so each bed serves fewer different people over a year.</p>
            <p>Longer stays are costly. A small group of chronically homeless people uses a large share of shelter nights, which is why many programs now prioritise them.</p>
          </Concept>
        </div>
        <div style={{ marginTop: 24 }}>
          <ChronicChart rows={ch} source={shelterSrc} />
        </div>
      </Section>

      <Section id="pit" title="One night in 2024: the point-in-time count"
        lede="Communities count everyone they can find in shelters, transitional housing and outdoors on a single night, and survey them.">
        <PitCharts pit={pit} />
      </Section>

      <Section id="capacity" title="Where the beds are">
        <CapacityMap rows={data.capacity} source={{ label: data.capacityMeta.source, url: data.capacityMeta.url }} />
      </Section>

      <Section id="who" title="Who experiences homelessness">
        <div className="two-col">
          <ProfileChart profile={data.profile} indigenousPop={data.indigenousPop} source={shelterSrc} />
          <Concept title="Overrepresentation">
            <p>Indigenous Peoples make up about 5% of the population but about a third of shelter users. Researchers link this to the legacy of colonial policies, including residential schools and the child welfare system, as well as housing shortages on and off reserve.</p>
            <p>Men are nearly two-thirds of shelter users. Women more often experience <em>hidden</em> homelessness, staying with friends or in unsafe relationships, and use domestic violence shelters, which these figures exclude.</p>
          </Concept>
        </div>
      </Section>

      <Section id="concepts" title="Concepts">
        <div className="two-col-even">
          <Concept title="Why counts differ">
            <dl>
              <dt>Shelter study</dt><dd>Everyone who used a shelter during a year, from shelter records. Misses people who never use shelters.</dd>
              <dt>Point-in-time count</dt><dd>Everyone found on one night. Misses people staying temporarily with others, and depends on volunteers and weather.</dd>
              <dt>Hidden homelessness</dt><dd>Couch surfing and doubling up. Only surveys capture it, and it is likely the largest group.</dd>
            </dl>
          </Concept>
          <Concept title="Housing First">
            <p>Canada’s At Home/Chez Soi trial, launched in 2009 in Vancouver, Winnipeg, Toronto, Montreal and Moncton, randomly assigned over 2,000 homeless people with mental illness to either immediate housing with support, or usual services.</p>
            <p>The Housing First group spent 73% of days stably housed, against 32% for usual services. Housing First has since shaped federal homelessness policy.</p>
          </Concept>
        </div>
      </Section>

      <Section id="exercises" title="Exercises">
        <Exercises items={[
          { level: "Warm-up", skill: "Reading charts", q: "Switch the shelter chart to Occupancy. In which years were shelters at or above 90% full on average?",
            hint: "Use the table view and look down the occupancy column." },
          { level: "Core", skill: "Stocks and flows", q: "Shelter users fell 23% from 2005 to 2024 while beds rose and occupancy stayed high. Use the idea of stocks and flows (people entering, length of stay, people exiting) to explain how both can be true.",
            answer: "The number of people in shelters on a given night (the stock) equals the inflow rate times the average length of stay. If stays get much longer, the stock can rise even as fewer different people pass through in a year." },
          { level: "Core", skill: "Measurement", q: "The 2024 point-in-time count found 59,824 people on one night, while the shelter study estimates 119,574 shelter users over the year. Are these numbers contradictory? Explain.",
            answer: "No. One measures a single night (a stock), the other counts everyone over a year (a cumulative flow). Most people who use shelters stay for short periods, so the annual total is much larger than any one night." },
          { level: "Stretch", skill: "Cost-benefit", q: "Housing First costs more per person per year than shelters for some participants. Design a cost-benefit comparison: what costs and benefits would you include, and which ones are hardest to measure?",
            answer: "Include housing and support costs versus shelter, emergency room, hospital, police and court costs avoided, plus benefits such as health and employment. Hardest to measure: quality of life, long-run outcomes and effects on families. At Home/Chez Soi found that for high-need participants, every $10 spent on Housing First reduced other service costs by about $9.60." },
        ]} />
      </Section>

      <Sources items={[
        { label: data.shelterMeta.source, url: data.shelterMeta.url },
        { label: pit.source, url: pit.url },
        { label: data.capacityMeta.source, url: data.capacityMeta.url },
        { label: "Centre for Public Impact — Canada’s At Home/Chez Soi project (case study)", url: "https://www.centreforpublicimpact.org/case-study/canadas-home-chez-soi-project" },
      ]} />
    </div>
  );
}
