import type { ParsedDataset } from '../../types/dataset';
import type { CorrelationPair } from '../../types/advancedAnalytics';
import { parseStrictNumber } from '../statisticsService';

export function calculatePearsonCorrelationStrict(xs: number[], ys: number[]): { r: number | null; n: number } {
  const n = Math.min(xs.length, ys.length);
  if (n < 3) return { r: null, n };

  const meanX = xs.slice(0, n).reduce((a, b) => a + b, 0) / n;
  const meanY = ys.slice(0, n).reduce((a, b) => a + b, 0) / n;

  let num = 0;
  let dx2 = 0;
  let dy2 = 0;
  for (let i = 0; i < n; i += 1) {
    const dx = xs[i] - meanX;
    const dy = ys[i] - meanY;
    num += dx * dy;
    dx2 += dx * dx;
    dy2 += dy * dy;
  }

  const den = Math.sqrt(dx2 * dy2);
  if (den < 1e-12 || !Number.isFinite(den)) return { r: null, n };
  return { r: num / den, n };
}

/**
 * Assigns average ranks for ties (standard Spearman rank method).
 */
export function assignAverageRanks(values: number[]): number[] {
  const indexed = values.map((v, idx) => ({ v, idx })).sort((a, b) => a.v - b.v);
  const ranks = new Array<number>(values.length).fill(0);

  let i = 0;
  while (i < indexed.length) {
    let j = i;
    while (j + 1 < indexed.length && indexed[j + 1].v === indexed[i].v) {
      j += 1;
    }
    const avgRank = (i + j) / 2 + 1; // 1-based average rank
    for (let k = i; k <= j; k += 1) {
      ranks[indexed[k].idx] = avgRank;
    }
    i = j + 1;
  }
  return ranks;
}

export function calculateSpearmanCorrelation(xs: number[], ys: number[]): { rho: number | null; n: number } {
  const n = Math.min(xs.length, ys.length);
  if (n < 3) return { rho: null, n };
  const rx = assignAverageRanks(xs.slice(0, n));
  const ry = assignAverageRanks(ys.slice(0, n));
  const { r } = calculatePearsonCorrelationStrict(rx, ry);
  return { rho: r, n };
}

export function buildDatasetCorrelationMatrix(
  dataset: ParsedDataset,
  maxColumns = 8
): { columns: string[]; pairs: CorrelationPair[] } {
  const columns = dataset.columnProfiles
    .filter((c) => c.isNumeric)
    .map((c) => c.name)
    .slice(0, maxColumns);

  const pairs: CorrelationPair[] = [];
  for (const xCol of columns) {
    for (const yCol of columns) {
      if (xCol === yCol) {
        pairs.push({ xCol, yCol, n: dataset.rowCount, pearsonR: 1, spearmanRho: 1 });
        continue;
      }
      const xs: number[] = [];
      const ys: number[] = [];
      for (const row of dataset.rawRows) {
        const x = parseStrictNumber(row[xCol]);
        const y = parseStrictNumber(row[yCol]);
        if (x !== null && y !== null) {
          xs.push(x);
          ys.push(y);
        }
      }
      const p = calculatePearsonCorrelationStrict(xs, ys);
      const s = calculateSpearmanCorrelation(xs, ys);
      pairs.push({ xCol, yCol, n: p.n, pearsonR: p.r, spearmanRho: s.rho });
    }
  }

  return { columns, pairs };
}
