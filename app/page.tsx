import Link from "next/link";
import emissions from "@/public/data/emissions.json";
import decoupling from "@/public/data/decoupling.json";
import energy from "@/public/data/energy.json";
import air from "@/public/data/air.json";
import climate from "@/public/data/climate.json";
import green from "@/public/data/green.json";
import pricing from "@/public/data/pricing.json";
import lab from "@/public/data/lab.json";
import { LEARN, REFERENCE, SOCIAL } from "@/lib/nav";
import food from "@/public/data/food.json";
import poverty from "@/public/data/poverty.json";
import housing from "@/public/data/housing.json";
import homeless from "@/public/data/homelessness.json";
import foodbanks from "@/public/data/foodbanks.json";
import { fmt, fmtFixed, fmtSigned, pctChange } from "@/lib/format";
import SectorChart from "./emissions/SectorChart";

export default function Home() {
  const nat = emissions.national;
  const latest = nat[nat.length - 1];
  const y2005 = nat.find((d) => d.year === 2005)!;
  const sec = emissions.sectorRows;
  const s05 = sec.find((r) => r.year === 2005)!;
  const sLast = sec[sec.length - 1];
  const elecChange = pctChange(s05.Electricity, sLast.Electricity);
  const ogChange = pctChange(s05["Oil and gas"], sLast["Oil and gas"]);
  const ogShare = (sLast["Oil and gas"] / latest.ghg) * 100;

  const k = decoupling.kaya[decoupling.kaya.length - 1];
  const elec = energy.electricity[energy.electricity.length - 1];
  const sox = air.change[air.change.length - 1].SOx;
  const price2026 = pricing.rows.find((r) => r.year === 2026)?.industrial;
  const countries = new Set(lab.rows.map((r) => r.iso)).size;

  const figs: Record<string, { v: string; n: string }> = {
    "/emissions": { v: `${fmtSigned(pctChange(y2005.ghg, latest.ghg), 1)}%`, n: `total GHG, 2005–${latest.year}` },
    "/decoupling": { v: `GDP ×${fmt(k.gdpIdx / 100, 1)}`, n: `CO₂ ×${fmt(k.co2MtIdx / 100, 2)}, 1990–${k.year}` },
    "/carbon-pricing": { v: `$${price2026}/t`, n: "industrial benchmark, 2026" },
    "/electricity": { v: `${fmt(elec.lowCarbonShare, 0)}%`, n: `low-carbon power, ${elec.year}` },
    "/air": { v: `${fmtSigned(sox, 0)}%`, n: "sulphur oxides since 1990" },
    "/climate": { v: `+${fmt(climate.totalChange, 1)} °C`, n: "warming trend since 1948" },
    "/green-economy": { v: `${fmt(green.cleantech.share_of_gdp_pct, 1)}%`, n: "of GDP from clean tech, 2024" },
    "/lab": { v: `${countries}`, n: "countries to compare" },
    "/food-insecurity": { v: `${fmtFixed(food.family.rows["All persons"].pct.slice(-1)[0], 1)}%`, n: "of people food insecure, 2024" },
    "/poverty": { v: `${fmtFixed(poverty.age.rows["All persons"].pct.slice(-1)[0], 1)}%`, n: "below the poverty line, 2024" },
    "/inequality": { v: fmt(poverty.gini.slice(-1)[0].gini, 3), n: "after-tax Gini, 2024" },
    "/housing": { v: `${fmtFixed(housing.core.canada["2022"], 1)}%`, n: "of households in core housing need, 2022" },
    "/homelessness": { v: fmt(homeless.shelter.slice(-1)[0].users, 0), n: "shelter users, 2024" },
    "/food-banks": { v: `${fmt(foodbanks.series.slice(-1)[0].visits / 1e6, 2)}M`, n: "visits in March 2025" },
    "/social-lab": { v: "13", n: "provinces and territories" },
  };
  const row = (m: { href: string; label: string; question: string }) => (
    <li key={m.href}>
      <Link className="module-row" href={m.href}>
        <span className="module-name">{m.label}</span>
        <span className="module-q">{m.question}</span>
        <span className="module-fig">{figs[m.href]?.v}<small>{figs[m.href]?.n}</small></span>
      </Link>
    </li>
  );

  return (
    <div className="page">
      <section className="hero" aria-labelledby="hero-title">
        <p className="kicker">A teaching atlas of Canada’s environment, economy and society</p>
        <h1 className="hero-title" id="hero-title">
          Canada emits {latest.ghg} megatonnes a year. What produces them has changed.
        </h1>
        <p className="hero-dek">
          Since 2005, emissions from electricity have fallen {fmt(Math.abs(elecChange), 0)}% as coal plants closed, while oil and
          gas rose {fmt(ogChange, 0)}% and now account for {fmt(ogShare, 0)}% of the total. Explore the official data behind
          these shifts, read the economics that explains them, and test your own ideas in the stats lab.
        </p>
      </section>

      <SectorChart rows={emissions.sectorRows} sectors={emissions.sectors} meta={emissions.sectorMeta} compact />

      <section className="section" aria-labelledby="modules-h">
        <div className="section-head">
          <h2 className="section-title" id="modules-h">Environment and economy</h2>
          <p className="section-lede">Each module asks one question, answers it with data, explains the concept, and ends with exercises you can use in class.</p>
        </div>
        <ul className="modules">{LEARN.map(row)}</ul>
      </section>

      <section className="section" aria-labelledby="social-h">
        <div className="section-head">
          <h2 className="section-title" id="social-h">Social conditions</h2>
          <p className="section-lede">Food insecurity, poverty, inequality, housing, homelessness and food banks, for a second course in social and public policy.</p>
        </div>
        <ul className="modules">{SOCIAL.map(row)}</ul>
      </section>

      <section className="section" aria-labelledby="ref-h">
        <div className="section-head">
          <h2 className="section-title" id="ref-h">Reference</h2>
        </div>
        <ul className="modules">{REFERENCE.map(row)}</ul>
      </section>

      <footer className="site-foot">
        <span>Built on open data from Statistics Canada, Environment and Climate Change Canada, CMHC, Housing, Infrastructure and Communities Canada, the Canada Energy Regulator, Food Banks Canada and Our World in Data.</span>
        <span>Data vintage {emissions.vintage}</span>
      </footer>
    </div>
  );
}
