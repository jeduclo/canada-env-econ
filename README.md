# Northern Ledger — Canada’s environment, economy and society, in data

A teaching dashboard on Canada, built with **Next.js + Recharts** and deployed on **Vercel**. Fifteen modules in two sections each ask one question, answer it with official open data, explain the concepts, and finish with exercises (hints and model answers included).

**Environment and economy**

| Module | Question | Main data |
|---|---|---|
| Emissions & the economy | Where do Canada’s greenhouse gases come from? | ECCC National Inventory Report 2026 (1990–2024), StatCan population & GDP |
| Decoupling | Can the economy grow while emissions fall? (Kaya identity) | Our World in Data CO₂ / GDP / energy |
| Carbon pricing | How does Canada price carbon after the fuel charge ended? | Federal benchmark, May 2026 industrial path; OBPS calculator; MAC model |
| Electricity | How clean is the grid, and why does it vary? | OWID / Ember generation; CER provincial profiles |
| Air pollution | Which pollutants fell, who emits more than their share? | ECCC CESI air pollutant & air quality indicators |
| Climate change | How fast is Canada warming? | ECCC CESI temperature change (1948–2024) |
| Green economy | How big is clean tech; are richer provinces dirtier? | StatCan ECT account 2024 |
| Stats lab | Does the environmental Kuznets curve hold? | OWID cross-country panel, in-browser OLS |

**Social conditions** (second course)

| Module | Question | Main data |
|---|---|---|
| Food insecurity | How many Canadians can’t reliably afford food? | StatCan Canadian Income Survey 2024 (tables 13-10-0834/0835) |
| Poverty | Who lives below the official poverty line? | Market Basket Measure, tables 11-10-0135/0093 |
| Inequality | What do taxes and transfers change? | Gini (11-10-0134), income by family type (11-10-0190) |
| Housing affordability | Who is in core housing need? | CMHC 2022 Canadian Housing Survey; Rental Market Survey 2025 |
| Homelessness | How many people use shelters, and why are counts hard? | National Shelter Study 2024; Everyone Counts 2024; Shelter Capacity Report 2024 |
| Food banks | Why have visits doubled since 2019? | Food Banks Canada HungerCount 2025 |
| Stats lab: provinces | How do these indicators move together? | All of the above, by province |

Plus two **teaching guides**, one per course (course mapping to the *Introduction to Environmental Data Science* chapters, lesson plan, assessments) and a **Data & sources** page with every dataset as a CSV. A companion Jupyter notebook in `notebooks/` reproduces the analyses in Python.

Every chart has a **Table** view and **Download CSV**, works in light and dark mode, and is usable by keyboard.

---

## Run it on Windows (VS Code)

1. Install **Node.js 20 LTS or newer** and **Git** (and Python 3.10+ if you want to rebuild data). The quickest way is:
   ```powershell
   winget install OpenJS.NodeJS.LTS
   winget install Git.Git
   winget install Python.Python.3.12
   ```
   Close and reopen PowerShell after installing.
2. Unzip the project, open the folder in VS Code (**File → Open Folder**), and open a terminal (**Terminal → New Terminal**).
3. Install and start:
   ```powershell
   npm install
   npm run dev
   ```
4. Open <http://localhost:3000>.

The site ships with all data pre-built in `public/data/`, so Python is **not** needed to run or deploy it. Optionally, run `scripts\setup-windows.ps1` to set up everything including the Python pipeline:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\setup-windows.ps1
```

Useful commands:

| Command | What it does |
|---|---|
| `npm run dev` | Local development server with hot reload |
| `npm run build` | Production build (run this before deploying to catch errors) |
| `npm run typecheck` | TypeScript check only |
| `npm run data` | Rebuild `public/data` from the seed file and raw downloads |

---

## Deploy to Vercel

**Option A — GitHub (recommended, enables automatic data refresh)**

1. Create an empty repository on GitHub, then from the project folder:
   ```powershell
   git init
   git add .
   git commit -m "Northern Ledger dashboard"
   git branch -M main
   git remote add origin https://github.com/<you>/canada-env-econ.git
   git push -u origin main
   ```
2. On <https://vercel.com/new>, import the repository. Vercel detects Next.js; keep the defaults and click **Deploy**. No environment variables are needed.
3. Every push to `main` redeploys. Pull requests get their own preview URL, a safe place to test changes before class.

**Option B — Vercel CLI**

```powershell
npm i -g vercel
vercel        # first time: link the project, then preview deploy
vercel --prod # production deploy
```

After deploying, replace `YOUR-SITE.vercel.app` in `app/teaching/page.tsx` with your real address so the starter code points at your CSVs.

---

## Data

All figures come from published sources, listed on every page and on **Data & sources**.

- **Social figures** (food insecurity, poverty, income, housing need, rents, shelters, point-in-time counts, food banks) are in `data-pipeline/seed/social.json`, each block with its source URL, verified in October 2026.
- **Official Canadian figures** (GHG inventory, air pollutants, air quality, temperature, population, GDP, clean-tech account, carbon price schedule, electricity profiles) are transcribed with their source URLs into `data-pipeline/seed/official.json`. These were verified against canada.ca and statcan.gc.ca in October 2026.
- **Long-run national and cross-country series** (fossil CO₂, GDP, energy, electricity by source) come from Our World in Data (CC BY 4.0), downloaded by `fetch_owid.py`.

### Refresh

```powershell
python data-pipeline\fetch_owid.py      # Our World in Data + province outline
python data-pipeline\fetch_official.py  # optional: full CESI CSVs + NPRI facility locations
python data-pipeline\build.py           # rebuild public\data\*.json and CSVs
```

The pipeline uses only the Python standard library. When a new release comes out (inventory in April, Canadian Income Survey in spring, HungerCount in October, CMHC rents in December), update the matching block in `seed/official.json` or `seed/social.json` (each block has its source URL), rebuild, and commit.

A GitHub Action (`.github/workflows/refresh-data.yml`) re-downloads Our World in Data on the 3rd of each month and commits only if the numbers changed; Vercel then redeploys automatically. You can also run it by hand from the repository’s **Actions** tab.

### Known limits

- Provincial electricity shares are from the CER’s 2021 profiles (Quebec 2018). For a consistent year, swap in Statistics Canada table 25-10-0020-01.
- National inventory GHG (all gases) and OWID fossil CO₂ are different measures; the decoupling module and stats lab use the latter on purpose. Don’t combine them in one calculation.
- Province outlines are simplified for display. For spatial analysis, use the Statistics Canada 2021 cartographic boundary files.

---

## Project structure

```
app/                 one folder per module (page.tsx + its chart components)
components/          ChartFrame (table/CSV/source), teaching panels, charts/
lib/                 palette (colour-blind-checked), theme hook, stats (OLS), formatting
public/data/         generated JSON + CSV (do not edit by hand)
public/geo/          simplified province TopoJSON
data-pipeline/       seed/official.json, fetch_*.py, build.py
notebooks/           companion.ipynb (pandas + statsmodels)
scripts/             setup-windows.ps1
```

To add a module: create `app/<name>/page.tsx`, add it to `lib/nav.ts`, and add any new data to `build.py`.

## Licence

Government of Canada data: Open Government Licence – Canada. Our World in Data: CC BY 4.0. Code: use freely for teaching.
