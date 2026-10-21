# EnviroSocial Canada - Canada’s environment, economy and society, in data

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

### Known limits

- Provincial electricity shares are from the CER’s 2021 profiles (Quebec 2018). For a consistent year, swap in Statistics Canada table 25-10-0020-01.
- National inventory GHG (all gases) and OWID fossil CO₂ are different measures; the decoupling module and stats lab use the latter on purpose. Don’t combine them in one calculation.
- Province outlines are simplified for display. For spatial analysis, use the Statistics Canada 2021 cartographic boundary files.

## Licence

Government of Canada data: Open Government Licence – Canada. Our World in Data: CC BY 4.0. Code: use freely for teaching.
