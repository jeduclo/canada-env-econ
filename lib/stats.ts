// Small, dependency-free statistics used by the Stats Lab and trend lines.

export interface Fit {
  coef: number[]; // polynomial coefficients, lowest order first
  r2: number;
  n: number;
  se: number[]; // standard errors of coefficients
  predict: (x: number) => number;
}

/** Ordinary least squares polynomial fit of the given degree (1 = straight line). */
export function polyfit(xs: number[], ys: number[], degree = 1): Fit | null {
  const n = xs.length;
  const k = degree + 1;
  if (n <= k) return null;
  // Build X'X and X'y
  const XtX = Array.from({ length: k }, () => new Array(k).fill(0));
  const Xty = new Array(k).fill(0);
  for (let i = 0; i < n; i++) {
    const pows = Array.from({ length: k }, (_, j) => xs[i] ** j);
    for (let a = 0; a < k; a++) {
      Xty[a] += pows[a] * ys[i];
      for (let b = 0; b < k; b++) XtX[a][b] += pows[a] * pows[b];
    }
  }
  const inv = invert(XtX);
  if (!inv) return null;
  const coef = inv.map((row) => row.reduce((s, v, j) => s + v * Xty[j], 0));
  const predict = (x: number) => coef.reduce((s, c, j) => s + c * x ** j, 0);
  const my = ys.reduce((s, v) => s + v, 0) / n;
  let ssr = 0;
  let sst = 0;
  for (let i = 0; i < n; i++) {
    ssr += (ys[i] - predict(xs[i])) ** 2;
    sst += (ys[i] - my) ** 2;
  }
  const sigma2 = ssr / (n - k);
  const se = inv.map((row, j) => Math.sqrt(Math.max(0, row[j] * sigma2)));
  return { coef, r2: sst === 0 ? 0 : 1 - ssr / sst, n, se, predict };
}

function invert(m: number[][]): number[][] | null {
  const n = m.length;
  const a = m.map((row, i) => [...row, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r;
    if (Math.abs(a[p][c]) < 1e-12) return null;
    [a[c], a[p]] = [a[p], a[c]];
    const div = a[c][c];
    for (let j = 0; j < 2 * n; j++) a[c][j] /= div;
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = a[r][c];
      for (let j = 0; j < 2 * n; j++) a[r][j] -= f * a[c][j];
    }
  }
  return a.map((row) => row.slice(n));
}

export function pearson(xs: number[], ys: number[]): number {
  const n = xs.length;
  const mx = xs.reduce((s, v) => s + v, 0) / n;
  const my = ys.reduce((s, v) => s + v, 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) {
    sxy += (xs[i] - mx) * (ys[i] - my);
    sxx += (xs[i] - mx) ** 2;
    syy += (ys[i] - my) ** 2;
  }
  return sxy / Math.sqrt(sxx * syy);
}
