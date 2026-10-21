import type { Metadata } from "next";
import data from "@/public/data/foodbanks.json";
import food from "@/public/data/food.json";
import { Concept, Exercises, Figures, PageHeader, Section, Sources } from "@/components/Teaching";
import { fmtFixed } from "@/lib/format";
import { ClientsChart, ProvinceVisits, VisitsChart } from "./FoodBankCharts";

export const metadata: Metadata = { title: "Food banks" };

export default function FoodBanksPage() {
  const s = data.series;
  const last = s[s.length - 1];
  const first = s[0];
  const src = { label: data.meta.source, url: data.meta.url };
  const clients = Object.entries(data.clients).map(([group, pct]) => ({ group, pct: pct as number }));
  const income = Object.entries(data.income).map(([group, pct]) => ({ group, pct: pct as number })).sort((a, b) => b.pct - a.pct);
  const fiPeople = food.family.rows["All persons"].thousands!.slice(-1)[0] * 1000;

  return (
    <div className="page">
      <PageHeader
        kicker="Social conditions: Food banks"
        title="Why have food bank visits doubled since 2019?"
        dek={<>Food banks recorded {fmtFixed(last.visits, 0)} visits in March {last.year}, almost twice as many as in March {first.year}. One in five clients now has a job. Food banks are a visible signal of need, but they reach only part of the {fmtFixed(fiPeople / 1e6, 1)} million people in food-insecure households.</>}
      />
      <Figures items={[
        { label: `Visits in March ${last.year}`, value: fmtFixed(last.visits, 0), note: `About ${fmtFixed(data.children, 0)} by children` },
        { label: `Change since ${first.year}`, value: `+${fmtFixed(((last.visits - first.visits) / first.visits) * 100, 0)}%`, note: "Roughly doubled" },
        { label: "Clients with a job", value: `${fmtFixed(data.clients["Employed (job is main income)"], 1)}%`, note: "Up from 12.1% in 2019" },
        { label: "Clients renting at market rates", value: `${fmtFixed(data.clients["Renting at market rates"], 1)}%`, note: "Housing costs come first" },
      ]} />

      <Section id="trend" title="A rise that hasn’t stopped">
        <div className="two-col">
          <VisitsChart rows={s} source={src} />
          <Concept title="What HungerCount measures">
            <p>Each March, Food Banks Canada surveys its network (2,725 food banks and agencies reported in 2025) and counts every visit. Someone who visits three times counts three times, so this is a measure of demand on the system, not of how many people are hungry.</p>
            <p>The 2026 HungerCount is due in late October 2026; add it to the data file when it is published.</p>
          </Concept>
        </div>
      </Section>

      <Section id="provinces" title="Pressure differs by province">
        <ProvinceVisits rows={data.province} source={src} />
      </Section>

      <Section id="clients" title="Who uses food banks">
        <div className="two-col-even">
          <ClientsChart rows={clients} title="Client profile, March 2025" subtitle="% of clients. Categories overlap." source={src} csvName="food_bank_clients_2025" />
          <ClientsChart rows={income} title="Main source of income, March 2025" subtitle="% of clients by their main income source." source={src} csvName="food_bank_income_sources_2025" />
        </div>
      </Section>

      <Section id="concepts" title="Concepts">
        <div className="two-col-even">
          <Concept title="Charity and the welfare state">
            <p>Food banks began in Canada in the early 1980s as an emergency response to a recession. They were expected to be temporary. They now form a permanent, volunteer-run system that fills gaps left by income support.</p>
            <p>About 40% of clients rely mainly on provincial social assistance or disability support, whose rates are set by governments and in most provinces are below the poverty line.</p>
          </Concept>
          <Concept title="A signal, not a measure">
            <p>Food bank use rises and falls with prices, wages and benefit levels, but also with how many food banks exist, their opening hours and stigma. Use HungerCount as a signal of pressure, and the Canadian Income Survey as the measure of food insecurity.</p>
          </Concept>
        </div>
      </Section>

      <Section id="exercises" title="Exercises">
        <Exercises items={[
          { level: "Warm-up", skill: "Reading charts", q: "Which province had the fastest growth in food bank visits between 2024 and 2025, and which had a decline?",
            answer: "Alberta grew fastest among provinces (+21.8%); British Columbia (−1.0%) and Prince Edward Island (−1.6%) declined. The territories combined grew 22.9%." },
          { level: "Core", skill: "Comparing sources", q: `About ${fmtFixed(fiPeople / 1e6, 1)} million people lived in food-insecure households, and food banks recorded about ${fmtFixed(last.visits / 1e6, 1)} million visits in one month. Why can’t you divide one by the other to get the share of food-insecure people who use food banks?`,
            answer: "Visits are not people: some visit several times a month, others once a year. The two sources also cover different periods and populations. Estimating the share requires asking food-insecure households directly whether they used a food bank." },
          { level: "Core", skill: "Labour markets", q: "The share of food bank clients with a job rose from 12.1% in 2019 to 19.4% in 2025. Give two economic explanations.",
            answer: "Rents and food prices rose faster than wages for low-paid workers, so employment no longer guarantees enough income; and part-time or precarious work leaves many workers with low annual earnings and no access to benefits." },
          { level: "Stretch", skill: "Policy debate", q: "Should governments fund food banks or raise social assistance rates? Write a short argument for each, using the income-source chart and the Food insecurity module.",
            answer: "Funding food banks gives fast, visible help and uses volunteer capacity, but treats symptoms and depends on donations. Raising benefits addresses the cause (low income), lets people choose what they need, and reaches food-insecure people who never use food banks, but costs more and is politically harder." },
        ]} />
      </Section>

      <Sources items={[
        { label: "Food Banks Canada — HungerCount 2025 report", url: data.meta.url },
        { label: "Food Banks Canada — HungerCount 2024 release", url: data.meta.url2 },
        { label: "Statistics Canada — Canadian Income Survey, 2024 (food insecurity)", url: food.family.url },
      ]} />
    </div>
  );
}
