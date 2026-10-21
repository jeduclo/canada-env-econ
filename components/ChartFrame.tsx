"use client";
import { useId, useState, type ReactNode } from "react";
import { downloadCsv } from "@/lib/csv";

export interface Column { key: string; label: string; format?: (v: unknown) => string }

interface Props {
  title: string;
  subtitle?: ReactNode;
  source: { label: string; url: string };
  rows: object[];
  columns: Column[];
  csvName: string;
  tools?: ReactNode;
  children: ReactNode;
  summary?: string;
}

/** Chart container: title, tools, chart/table toggle, CSV download and source line. */
export default function ChartFrame({ title, subtitle, source, rows: rawRows, columns, csvName, tools, children, summary }: Props) {
  const rows = rawRows as Record<string, unknown>[];
  const [view, setView] = useState<"chart" | "table">("chart");
  const id = useId();
  return (
    <figure className="chart" aria-labelledby={`${id}-t`} style={{ margin: 0 }}>
      <div className="chart-head">
        <div className="chart-titles">
          <h3 className="chart-title" id={`${id}-t`}>{title}</h3>
          {subtitle && <p className="chart-sub">{subtitle}</p>}
        </div>
        <div className="chart-tools">
          {tools}
          <div className="segmented" role="group" aria-label="View">
            <button type="button" aria-pressed={view === "chart"} onClick={() => setView("chart")}>Chart</button>
            <button type="button" aria-pressed={view === "table"} onClick={() => setView("table")}>Table</button>
          </div>
          <button
            type="button"
            className="btn"
            onClick={() => downloadCsv(csvName, rows.map((r) => Object.fromEntries(columns.map((c) => [c.label, r[c.key]]))), columns.map((c) => c.label))}
          >
            Download CSV
          </button>
        </div>
      </div>
      <div className="chart-body">
        {view === "chart" ? (
          <>
            {children}
            {summary && <p className="visually-hidden">{summary}</p>}
          </>
        ) : (
          <div className="table-wrap" tabIndex={0} aria-label={`${title} — data table`}>
            <table className="data">
              <thead>
                <tr>{columns.map((c) => <th key={c.key} scope="col">{c.label}</th>)}</tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}>
                    {columns.map((c) => (
                      <td key={c.key}>{c.format ? c.format(r[c.key]) : r[c.key] === null || r[c.key] === undefined ? "–" : String(r[c.key])}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <figcaption className="chart-foot">
        <span>Source: <a href={source.url} target="_blank" rel="noreferrer">{source.label}</a></span>
        <span>Hover or focus the chart for values</span>
      </figcaption>
    </figure>
  );
}
