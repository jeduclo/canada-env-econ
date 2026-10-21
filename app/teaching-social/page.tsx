import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, Section } from "@/components/Teaching";

export const metadata: Metadata = { title: "Teaching guide: social policy" };

const WEEKS = [
  ["1", "Measuring well-being", "Inequality", "Gini, Lorenz curves, household-size adjustment"],
  ["2", "Poverty lines", "Poverty", "Market Basket Measure vs Low Income Measure; regional baskets"],
  ["3", "Income support", "Poverty, Inequality", "Transfers by family type; the 2020 natural experiment"],
  ["4", "Food insecurity", "Food insecurity", "Survey measurement, severity, who is affected"],
  ["5", "Charity and the state", "Food banks", "HungerCount as a signal; social assistance adequacy"],
  ["6", "Housing markets", "Housing affordability", "Core housing need, vacancy and rents, the 30% rule"],
  ["7", "Housing policy", "Housing affordability", "Rent control, allowances and non-market supply"],
  ["8", "Homelessness: counting", "Homelessness", "Stocks and flows; shelter data vs point-in-time counts"],
  ["9", "Homelessness: policy", "Homelessness", "Housing First and the At Home/Chez Soi trial"],
  ["10", "Indigenous overrepresentation", "Homelessness, Food insecurity", "Data, causes and self-determined responses"],
  ["11", "Empirical lab", "Stats lab: provinces", "Cross-province regression, small samples, ecological fallacy"],
  ["12", "Synthesis", "All modules", "Policy brief presentations"],
];

export default function TeachingSocialPage() {
  return (
    <div className="page">
      <PageHeader kicker="Reference" title="Teaching guide: social policy"
        dek="A second course built on the Social conditions modules, for economics, public policy, social work and urban planning students. The same data skills as the environment course apply: tidy CSVs, maps, regression and careful interpretation." />

      <Section id="plan" title="A twelve-week sequence">
        <div className="table-wrap" style={{ maxHeight: "none" }}>
          <table className="data">
            <thead><tr><th>Week</th><th className="left">Topic</th><th className="left">Module</th><th className="left">Concepts</th></tr></thead>
            <tbody>{WEEKS.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i} style={{ whiteSpace: "normal", textAlign: i ? "left" : "right" }}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </Section>

      <Section id="modules" title="The modules">
        <div className="prose">
          <ul>
            <li><Link href="/food-insecurity">Food insecurity</Link>: measurement, trends by family type, provinces.</li>
            <li><Link href="/poverty">Poverty</Link>: the official poverty line, age and family patterns, provinces.</li>
            <li><Link href="/inequality">Inequality</Link>: the Gini coefficient and what transfers do.</li>
            <li><Link href="/housing">Housing affordability</Link>: core housing need, rents, and an affordability calculator.</li>
            <li><Link href="/homelessness">Homelessness</Link>: shelter use since 2005, point-in-time counts, shelter capacity.</li>
            <li><Link href="/food-banks">Food banks</Link>: HungerCount trends and client profile.</li>
            <li><Link href="/social-lab">Stats lab: provinces</Link>: regressions across provinces.</li>
          </ul>
        </div>
      </Section>

      <Section id="ethics" title="Teaching sensitive topics">
        <div className="prose">
          <p>Some students will have lived experience of poverty, food insecurity or homelessness. Frame discussions around systems and policies rather than individual choices, use person-first language (“people experiencing homelessness”), and avoid asking students to disclose their circumstances.</p>
          <p>When discussing Indigenous overrepresentation, pair the numbers with the causes identified by Indigenous organizations and by the Truth and Reconciliation Commission, and with Indigenous-led responses.</p>
        </div>
      </Section>

      <Section id="assessment" title="Assessment ideas">
        <div className="prose">
          <ul>
            <li><strong>Data brief:</strong> recreate one chart in Python or R from its CSV and write 300 words for a city councillor.</li>
            <li><strong>Policy costing:</strong> design a benefit to cut child food insecurity by a third; estimate cost from the number of children affected.</li>
            <li><strong>Measurement memo:</strong> explain to a journalist why the shelter study and the point-in-time count give different numbers.</li>
            <li><strong>Regression report:</strong> extend the provinces lab with one more indicator, test it, and discuss influential observations.</li>
            <li><strong>Local project:</strong> compare your community’s point-in-time count with national results.</li>
          </ul>
        </div>
      </Section>

      <Section id="updates" title="Keeping the data current">
        <div className="prose">
          <p>Most social figures are entered from official reports into <code>data-pipeline/seed/social.json</code>, then rebuilt with <code>python data-pipeline/build.py</code>. Release calendar:</p>
          <ul>
            <li>Canadian Income Survey (poverty, food insecurity, income): each spring.</li>
            <li>HungerCount: each October.</li>
            <li>National Shelter Study and Shelter Capacity Report: usually once a year.</li>
            <li>CMHC Rental Market Report: each December.</li>
            <li>Canadian Housing Survey (core housing need): every two to three years.</li>
          </ul>
        </div>
      </Section>
    </div>
  );
}
