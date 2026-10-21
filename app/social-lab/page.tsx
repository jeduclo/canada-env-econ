import type { Metadata } from "next";
import data from "@/public/data/social_lab.json";
import { Concept, Exercises, PageHeader, Section, Sources } from "@/components/Teaching";
import SocialLab from "./SocialLab";

export const metadata: Metadata = { title: "Stats lab: provinces" };

export default function SocialLabPage() {
  return (
    <div className="page">
      <PageHeader
        kicker="Social conditions: Stats lab"
        title="How do poverty, housing and food insecurity move together?"
        dek="Put any two provincial indicators on the axes, fit a line, and judge what the relationship can and cannot tell you. With ten provinces, this is also a lesson in how fragile small samples are."
      />
      <Section id="lab" title="The lab">
        <SocialLab rows={data.rows as any} variables={data.variables} />
      </Section>

      <Section id="method" title="Method notes">
        <div className="two-col-even">
          <Concept title="Ecological inference">
            <p>Every dot is a province average. A strong provincial correlation between poverty and food insecurity does not prove that poor <em>people</em> are food insecure; that claim needs individual data. Inferring individual behaviour from group averages is the <em>ecological fallacy</em>.</p>
            <p>The indicators also come from different years (2022 to 2025) and different sources, so treat the lab as exploration, not proof.</p>
          </Concept>
          <Concept title="Small samples and influential points">
            <p>With n = 10, the critical t-value at the 5% level is about 2.31, not 1.96, because there are only eight degrees of freedom. A single unusual province, or adding the territories, can flip a result.</p>
            <p>Good practice: report the slope with its standard error, show the scatter, and check whether the conclusion survives dropping each observation in turn.</p>
          </Concept>
        </div>
      </Section>

      <Section id="exercises" title="Exercises">
        <Exercises items={[
          { level: "Warm-up", skill: "Reading output", q: "With the defaults (poverty on x, food insecurity on y), report r, R² and the slope. Interpret the slope in plain words.",
            hint: "The slope tells you how many percentage points of food insecurity go with one more point of poverty, across provinces." },
          { level: "Core", skill: "Influence", q: "Turn on the territories. What happens to the slope and R²? Which territory drives the change, and why might it be different?",
            answer: "Nunavut, with very high poverty and food insecurity, pulls the line steeply upward and raises R². Its costs of food and housing, remoteness and demographic profile differ greatly from the provinces, so it may follow a different relationship." },
          { level: "Core", skill: "Omitted variables", q: "Plot food insecurity against median after-tax income. Then against core housing need. Which explains more of the variation, and what does that suggest about the role of housing costs?",
            answer: "Compare the R² values. If housing need explains more than income, it suggests that what is left after rent matters more than income itself, consistent with research that renters and high-cost cities face more food insecurity." },
          { level: "Stretch", skill: "Replication", q: "Download the CSV and fit a multiple regression of food insecurity on poverty and core housing need in Python. Do both stay significant? Discuss collinearity.",
            hint: "import statsmodels.formula.api as smf; smf.ols('food_insecurity_pct_2024 ~ poverty_pct_2024 + core_housing_need_pct_2022', data=df).fit().summary()" },
        ]} />
      </Section>

      <Sources items={[
        { label: "Statistics Canada — Canadian Income Survey, 2024", url: "https://www150.statcan.gc.ca/n1/daily-quotidien/260429/dq260429a-eng.htm" },
        { label: "CMHC — 2022 Canadian Housing Survey", url: "https://www.cmhc-schl.gc.ca/observer/2024/2022-canadian-housing-survey" },
        { label: "HICC — Shelter Capacity Report 2024", url: "https://housing-infrastructure.canada.ca/homelessness-sans-abri/reports-rapports/shelter-cap-hebergement-2024-eng.html" },
        { label: "Food Banks Canada — HungerCount 2025", url: "https://content.foodbankscanada.ca/wordpress/2025/10/FBC_HungerCount_EN_2025.pdf" },
      ]} />
    </div>
  );
}
