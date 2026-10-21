import type { Metadata } from "next";
import catalogue from "@/public/data/catalogue.json";
import { PageHeader, Section } from "@/components/Teaching";
import { fmt } from "@/lib/format";

export const metadata: Metadata = { title: "Data & sources" };

export default function DataPage() {
  return (
    <div className="page">
      <PageHeader kicker="Reference" title="Data & sources"
        dek={<>Every number in the atlas comes from a published source listed here. Data were built on {catalogue.vintage}. Download any dataset as a tidy CSV for your own analysis.</>} />

      <Section id="files" title="Downloads">
        <div className="table-wrap" style={{ maxHeight: "none" }}>
          <table className="data">
            <thead><tr><th>Dataset</th><th className="left">Unit</th><th>Rows</th><th className="left">Source</th><th className="left">Licence</th><th>File</th></tr></thead>
            <tbody>
              {catalogue.datasets.map((d) => (
                <tr key={d.file}>
                  <td style={{ whiteSpace: "normal", textAlign: "left", minWidth: 220 }}>{d.title}</td>
                  <td style={{ whiteSpace: "normal", textAlign: "left" }}>{d.unit}</td>
                  <td>{fmt(d.rows, 0)}</td>
                  <td style={{ whiteSpace: "normal", textAlign: "left", minWidth: 240 }}><a href={d.url} target="_blank" rel="noreferrer">{d.source}</a></td>
                  <td style={{ whiteSpace: "normal", textAlign: "left" }}>{d.licence}</td>
                  <td><a className="btn" href={d.file} download>CSV</a></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="notes" title="What to know before you use the data">
        <div className="prose">
          <ul>
            <li><strong>Two emission measures.</strong> National, sector and provincial greenhouse gases come from Canada’s official National Inventory Report (all seven gases, excluding land use). The decoupling module and stats lab use Our World in Data’s fossil CO₂ so they can be paired with long-run GDP and energy for every country. Don’t mix them in one calculation.</li>
            <li><strong>Revisions.</strong> The inventory recalculates the full series every April. Always cite the edition (here: NIR 2026, covering 1990–2024).</li>
            <li><strong>Years.</strong> Provincial per-person and per-GDP values use July 1, 2024 population and 2024 nominal GDP. Provincial electricity profiles are from the Canada Energy Regulator’s 2021 data (Quebec 2018).</li>
            <li><strong>Carbon price path.</strong> Stated values: 2026 $95, 2027–2029 $100, 2030 $115, 2035 $130, 2040 $140. Years in between are interpolated for plotting.</li>
            <li><strong>Food insecurity years.</strong> Statistics Canada labels Canadian Income Survey results by reference year: the “2024” food insecurity rate (24.0%) comes from interviews in early 2025 about the previous 12 months. PROOF and some advocacy groups label the same figures 2025.</li>
            <li><strong>Hand-entered social data.</strong> Homelessness, shelter capacity, core housing need, rents and food bank figures are typed in from official reports into <code>data-pipeline/seed/social.json</code>. The 2019 and 2022 food bank totals are derived from published percentage changes.</li>
            <li><strong>Different years in the provinces lab.</strong> Indicators range from 2022 (core housing need) to 2025 (food bank visits).</li>
            <li><strong>Rounding.</strong> Official tables are rounded; sector sums may differ from the national total by a few tenths.</li>
          </ul>
        </div>
      </Section>

      <Section id="refresh" title="Refreshing the data">
        <div className="prose">
          <p>The data pipeline lives in <code>data-pipeline/</code>. It uses only the Python standard library.</p>
          <pre><code>{`python data-pipeline/fetch_owid.py      # download Our World in Data CSVs
python data-pipeline/fetch_official.py  # optional: download full CESI CSVs from canada.ca
python data-pipeline/build.py           # rebuild public/data/*.json and CSVs`}</code></pre>
          <p>Hand-verified official figures are stored in <code>data-pipeline/seed/official.json</code> with their source links. Edit that file when a new inventory or census release comes out, then rebuild.</p>
        </div>
      </Section>

      <Section id="licence" title="Licences">
        <div className="prose">
          <p>Government of Canada data are used under the <a href="https://open.canada.ca/en/open-government-licence-canada" target="_blank" rel="noreferrer">Open Government Licence – Canada</a>. Our World in Data content is licensed <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>; underlying sources include the Global Carbon Budget, the Energy Institute, Ember and the Maddison Project. Province outlines are simplified from the open-source click_that_hood project for display only; use the Statistics Canada 2021 cartographic boundary files for spatial analysis.</p>
        </div>
      </Section>
    </div>
  );
}
