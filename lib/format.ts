export const PROVINCES: Record<string, string> = {
  NL: "Newfoundland and Labrador",
  PE: "Prince Edward Island",
  NS: "Nova Scotia",
  NB: "New Brunswick",
  QC: "Quebec",
  ON: "Ontario",
  MB: "Manitoba",
  SK: "Saskatchewan",
  AB: "Alberta",
  BC: "British Columbia",
  YT: "Yukon",
  NT: "Northwest Territories",
  NU: "Nunavut",
  CA: "Canada",
};

const nf = (d: number) => new Intl.NumberFormat("en-CA", { maximumFractionDigits: d, minimumFractionDigits: 0 });

export function fmt(v: number | null | undefined, digits = 1): string {
  if (v === null || v === undefined || Number.isNaN(v)) return "–";
  return nf(digits).format(v);
}

export function fmtSigned(v: number | null | undefined, digits = 1): string {
  if (v === null || v === undefined) return "–";
  const s = fmt(Math.abs(v), digits);
  return v > 0 ? `+${s}` : v < 0 ? `−${s}` : s;
}

export function fmtCompact(v: number | null | undefined): string {
  if (v === null || v === undefined) return "–";
  return new Intl.NumberFormat("en-CA", { notation: "compact", maximumFractionDigits: 1 }).format(v);
}

export function fmtMoney(v: number | null | undefined, digits = 0): string {
  if (v === null || v === undefined) return "–";
  return new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: digits }).format(v);
}

export function pctChange(from: number, to: number): number {
  return ((to - from) / from) * 100;
}

/** Like fmt, but always shows exactly `digits` decimals (24.0 stays "24.0"). */
export function fmtFixed(v: number | null | undefined, digits = 1): string {
  if (v === null || v === undefined || Number.isNaN(v)) return "–";
  return new Intl.NumberFormat("en-CA", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(v);
}
