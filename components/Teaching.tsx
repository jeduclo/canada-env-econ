import type { ReactNode } from "react";

export function PageHeader({ kicker, title, dek }: { kicker: string; title: string; dek: ReactNode }) {
  return (
    <header className="page-head">
      <p className="kicker">{kicker}</p>
      <h1 className="page-title">{title}</h1>
      <p className="dek">{dek}</p>
    </header>
  );
}

export interface FigureItem { value: string; unit?: string; label: string; note?: string }

export function Figures({ items }: { items: FigureItem[] }) {
  return (
    <dl className="figures">
      {items.map((f) => (
        <div className="figure" key={f.label}>
          <dt className="figure-label">{f.label}</dt>
          <dd style={{ margin: 0 }}>
            <span className="figure-value">{f.value}</span>
            {f.unit && <span className="figure-unit">{f.unit}</span>}
          </dd>
          {f.note && <dd className="figure-note" style={{ margin: 0 }}>{f.note}</dd>}
        </div>
      ))}
    </dl>
  );
}

export function Section({ title, lede, children, id }: { title: string; lede?: ReactNode; children: ReactNode; id?: string }) {
  return (
    <section className="section" id={id} aria-labelledby={id ? `${id}-h` : undefined}>
      <div className="section-head">
        <h2 className="section-title" id={id ? `${id}-h` : undefined}>{title}</h2>
        {lede && <p className="section-lede">{lede}</p>}
      </div>
      {children}
    </section>
  );
}

export function Concept({ title, children }: { title: string; children: ReactNode }) {
  return (
    <aside className="concept" aria-label={title}>
      <h3>{title}</h3>
      {children}
    </aside>
  );
}

export interface Exercise { q: ReactNode; level?: "Warm-up" | "Core" | "Stretch"; skill?: string; hint?: ReactNode; answer?: ReactNode }

export function Exercises({ items }: { items: Exercise[] }) {
  return (
    <ol className="exercises" style={{ listStyle: "none", margin: 0, padding: 0 }}>
      {items.map((e, i) => (
        <li className="exercise" key={i}>
          <div>
            <p className="exercise-q">{e.q}</p>
            {(e.level || e.skill) && <p className="exercise-meta">{[e.level, e.skill].filter(Boolean).join(", ")}</p>}
            {e.hint && (
              <details>
                <summary>Show a hint</summary>
                <p>{e.hint}</p>
              </details>
            )}
            {e.answer && (
              <details>
                <summary>Check your reasoning</summary>
                <p>{e.answer}</p>
              </details>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

export function Sources({ items }: { items: { label: string; url: string }[] }) {
  return (
    <footer className="sources">
      <h2>Sources</h2>
      <ul>
        {items.map((s) => (
          <li key={s.url + s.label}>
            <a href={s.url} target="_blank" rel="noreferrer">{s.label}</a>
          </li>
        ))}
      </ul>
      <p style={{ marginTop: 10 }}>
        Contains information licensed under the Open Government Licence – Canada. Our World in Data content is licensed CC BY 4.0.
      </p>
    </footer>
  );
}
