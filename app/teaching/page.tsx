import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, Section } from "@/components/Teaching";

export const metadata: Metadata = { title: "Teaching guide: environment" };

const MAP = [
  ["1–3", "Data, programming basics, data abstraction", "Data & sources; every chart’s Table view and CSV", "Read a tidy CSV, identify units, missing values and vintages"],
  ["4", "Visualization", "Emissions, Electricity", "Stacked versus share views, indexing, why there are no dual axes"],
  ["5", "Data transformation (joins, pivots)", "Emissions (province table), Air (shares vs population)", "Join emissions to population and GDP; pivot long ↔ wide"],
  ["6", "Spatial data and maps", "Province maps on Emissions and Electricity", "Choropleths, classification breaks, the ecological fallacy"],
  ["7", "Spatial analysis", "Air pollution, environmental justice exercise", "Buffers and spatial joins with NPRI facilities and census areas"],
  ["8", "Raster analysis", "Climate (gridded anomalies, extension)", "From station anomalies to gridded surfaces"],
  ["9", "Statistical summaries and tests", "Climate trend, Green economy scatter", "Trend estimation, correlation, small-sample fragility"],
  ["10", "Modeling", "Stats lab", "OLS with logs, quadratic EKC, residuals and omitted variables"],
];

export default function TeachingPage() {
  return (
    <div className="page">
      <PageHeader kicker="Reference" title="Teaching guide: environment and economy"
        dek="How to use this atlas in an economics course and an environmental management course, how it maps onto the Introduction to Environmental Data Science chapters, and ideas for assessment." />

      <Section id="map" title="Course mapping">
        <div className="table-wrap" style={{ maxHeight: "none" }}>
          <table className="data">
            <thead><tr><th>Chapter</th><th className="left">Topic</th><th className="left">Where in the atlas</th><th className="left">Skill practised</th></tr></thead>
            <tbody>{MAP.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i} style={{ whiteSpace: "normal", textAlign: "left" }}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </Section>

      <Section id="tracks" title="Two tracks">
        <div className="two-col-even">
          <div className="prose">
            <h3>Environmental economics</h3>
            <ol>
              <li><Link href="/emissions">Emissions & the economy</Link>: externalities, production vs consumption accounting.</li>
              <li><Link href="/decoupling">Decoupling</Link>: Kaya identity, log decomposition, rebound effect.</li>
              <li><Link href="/carbon-pricing">Carbon pricing</Link>: Pigouvian taxes, MAC curves, output-based pricing, tax vs cap.</li>
              <li><Link href="/electricity">Electricity</Link>: endowments, comparative advantage, public goods.</li>
              <li><Link href="/green-economy">Green economy</Link>: satellite accounts, Porter hypothesis, just transition.</li>
              <li><Link href="/lab">Stats lab</Link>: EKC estimation and critique.</li>
            </ol>
          </div>
          <div className="prose">
            <h3>Environmental management</h3>
            <ol>
              <li><Link href="/emissions">Emissions</Link>: targets, baselines and tracking progress.</li>
              <li><Link href="/air">Air pollution</Link>: standards, monitoring, exposure versus emissions.</li>
              <li><Link href="/climate">Climate change</Link>: trends, anomalies, adaptation planning.</li>
              <li><Link href="/electricity">Electricity</Link>: provincial grids and regulation.</li>
              <li><Link href="/carbon-pricing">Carbon pricing</Link>: compliance arithmetic for a facility.</li>
              <li>Spatial project: NPRI facilities and census areas (see the Air exercises).</li>
            </ol>
          </div>
        </div>
      </Section>

      <Section id="class" title="Running a session">
        <div className="prose">
          <p>A 75-minute session works well in three parts: ten minutes reading the module question and figures together, thirty minutes on the charts with students predicting before revealing (use the Table view and hints), and the rest on exercises in pairs. Ask students to write their answer before opening “Check your reasoning”.</p>
          <p>For projection, the dark theme (bottom of the menu) reads better in dim rooms. Every chart has a Table view and a CSV download, so students on screen readers or without the dashboard can work from the same numbers.</p>
        </div>
      </Section>

      <Section id="assessment" title="Assessment ideas">
        <div className="prose">
          <ul>
            <li><strong>Data brief (individual):</strong> pick one chart, download its CSV, recreate it in Python or R, and write 300 words interpreting it for a policymaker.</li>
            <li><strong>Policy memo (pairs):</strong> using the OBPS calculator and the price schedules, advise a provincial ministry on the effect of the 2026 price revision on a cement plant.</li>
            <li><strong>Replication (individual):</strong> reproduce the Stats lab EKC with robust standard errors; add one control variable from another source and discuss how the turning point changes.</li>
            <li><strong>Spatial project (groups):</strong> map NPRI facilities against census income for one metropolitan area and test for an environmental justice gap.</li>
          </ul>
        </div>
      </Section>

      <Section id="code" title="Starter code">
        <div className="prose">
          <p>Every dataset is available as a CSV at a stable path on this site. In Python:</p>
          <pre><code>{`import pandas as pd

BASE = "https://YOUR-SITE.vercel.app/data/csv/"
sectors = pd.read_csv(BASE + "ghg_by_sector.csv")
wide = sectors.pivot(index="year", columns="sector", values="mt_co2e")
print(wide.loc[[2005, 2024]].T.assign(change=lambda d: d[2024] - d[2005]))`}</code></pre>
          <p>In R:</p>
          <pre><code>{`library(tidyverse)
base <- "https://YOUR-SITE.vercel.app/data/csv/"
prov <- read_csv(paste0(base, "ghg_by_province.csv"))
ggplot(prov, aes(t_per_capita_2024, reorder(province, t_per_capita_2024))) + geom_col()`}</code></pre>
        </div>
      </Section>
    </div>
  );
}
