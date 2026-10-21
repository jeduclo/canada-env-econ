import type { Metadata } from "next";
import data from "@/public/data/lab.json";
import { Concept, Exercises, PageHeader, Section, Sources } from "@/components/Teaching";
import Lab from "./Lab";

export const metadata: Metadata = { title: "Stats lab" };

export default function LabPage() {
  return (
    <div className="page">
      <PageHeader
        kicker="Module: Stats lab"
        title="Test the environmental Kuznets curve yourself"
        dek="The environmental Kuznets curve (EKC) proposes that pollution per person rises with income in early development, peaks, then falls as countries get richer. Fit the model to real cross-country data, change the year and the variables, and see whether the curve survives."
      />
      <Section id="lab" title="The lab">
        <Lab rows={data.rows as any} years={data.years} variables={data.variables as any} meta={data.meta} />
      </Section>

      <Section id="method" title="Method notes">
        <div className="two-col-even">
          <Concept title="Why logs?">
            <p>Income and emissions per person span two orders of magnitude across countries. Taking natural logs spreads out the poor countries, compresses the rich ones, and lets slopes be read as <em>elasticities</em>: in a log–log line, a slope of 0.8 means a 1% higher income is associated with about 0.8% higher emissions.</p>
            <span className="formula">ln(CO₂ per person) = b₀ + b₁ ln(income) + b₂ [ln(income)]²</span>
            <p>An inverted U requires b₁ &gt; 0 and b₂ &lt; 0. The turning point is income = exp(−b₁ / 2b₂).</p>
          </Concept>
          <Concept title="What a cross-section cannot tell you">
            <p>A single year compares different countries, not one country over time. A downward bend among rich countries could reflect cleaner technology, or it could reflect that rich countries import emission-intensive goods (the <em>pollution haven</em> effect).</p>
            <p>The EKC also omits everything else: climate, energy endowments, population density and policy. Those are <em>omitted variables</em>, and they bias the income coefficients if they are correlated with income.</p>
          </Concept>
        </div>
      </Section>

      <Section id="exercises" title="Exercises">
        <Exercises items={[
          { level: "Warm-up", skill: "Reading output", q: "With the defaults (2022, log GDP per person vs log CO₂ per person, quadratic), is there an inverted U? Report b₁, b₂ and the turning point.",
            hint: "Check the signs of the coefficients in the equation box and the turning-point figure." },
          { level: "Core", skill: "Model comparison", q: "Compare the R² of the linear and quadratic fits. Does the extra term add much? Why can R² never fall when you add a variable?",
            answer: "Adding a regressor can only reduce or keep the residual sum of squares, so R² weakly rises. Compare the gain with the coefficient’s standard error: if b₂ is less than about twice its standard error, the evidence for curvature is weak." },
          { level: "Core", skill: "Residuals", q: "How far above or below the fitted line is Canada? List three Canadian characteristics that the model leaves out and that might explain the gap.",
            answer: "Canada typically sits well above the line: cold climate (heating), long distances (transport), and a large oil, gas and mining sector. A low-carbon grid pushes the other way. All are omitted variables." },
          { level: "Core", skill: "Robustness", q: "Change the year to 1990, 2005 and 2022. Does the turning point move? What might that mean?",
            answer: "If the turning point rises or falls over time, the relationship is not stable, which is evidence against a single structural EKC and consistent with technology and trade shifting the curve." },
          { level: "Stretch", skill: "Alternative outcomes", q: "Swap the y variable to the low-carbon share of electricity (switch off log y). Is it related to income? What does the scatter suggest about endowments like hydro and nuclear?",
            answer: "The relationship is weak. Many low- and middle-income countries have high low-carbon shares because of hydro, while some rich countries rely on fossil fuels. Geography and past policy choices matter more than income." },
          { level: "Stretch", skill: "Replication in code", q: "Download the CSV and reproduce the quadratic fit in Python with statsmodels. Add robust standard errors. Do your conclusions change?",
            hint: "import statsmodels.formula.api as smf; smf.ols('np.log(co2) ~ np.log(gdp) + I(np.log(gdp)**2)', data=df).fit(cov_type='HC1').summary()" },
        ]} />
      </Section>

      <Sources items={[
        { label: "Our World in Data — CO₂ and Greenhouse Gas Emissions dataset", url: "https://github.com/owid/co2-data" },
        { label: "Our World in Data — Energy dataset", url: "https://github.com/owid/energy-data" },
        { label: "Grossman, G. and Krueger, A. (1995). Economic growth and the environment. Quarterly Journal of Economics 110(2).", url: "https://doi.org/10.2307/2118443" },
      ]} />
    </div>
  );
}
