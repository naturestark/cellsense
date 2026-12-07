import type { ParsedDataset } from '../../types/dataset';
import type { FlaggedOutlierRecord, IqrSummary } from '../../types/advancedAnalytics';
import { parseStrictNumber } from '../statisticsService';

function quantileSorted(sorted: number[], p: number): number {
  const pos = (sorted.length - 1) * p;
  const lower = Math.floor(pos);
  const upper = Math.ceil(pos);
  if (lower === upper) return sorted[lower];
  return sorted[lower] + (pos - lower) * (sorted[upper] - sorted[lower]);
}

/**
 * Transparent 1.5 × IQR outlier detection.
 * Never deletes or mutates raw records; returns flagged records for scientific inspection.
 */
export function analyzeColumnIqrOutliers(
  dataset: ParsedDataset,
  columnName: string,
  cycleColumnName: string | null = null
): { summary: IqrSummary; flagged: FlaggedOutlierRecord[] } {
  const entries: Array<{ rowIndex: number; cycle: number | null; val: number }> = [];
  for (let i = 0; i < dataset.rawRows.length; i += 1) {
    const val = parseStrictNumber(dataset.rawRows[i][columnName]);
    if (val !== null) {
      const cyc = cycleColumnName ? parseStrictNumber(dataset.rawRows[i][cycleColumnName]) : null;
      entries.push({ rowIndex: i + 1, cycle: cyc, val });
    }
  }

  const n = entries.length;
  if (n < 4) {
    return {
      summary: {
        columnName,
        n,
        mean: n > 0 ? entries.reduce((s, e) => s + e.val, 0) / n : null,
        stdDev: null,
        q1: null,
        median: null,
        q3: null,
        iqr: null,
        lowerFence: null,
        upperFence: null,
        outlierCount: 0,
      },
      flagged: [],
    };
  }

  const sorted = entries.map((e) => e.val).sort((a, b) => a - b);
  const mean = sorted.reduce((a, b) => a + b, 0) / n;
  const stdDev = Math.sqrt(sorted.reduce((s, v) => s + (v - mean) ** 2, 0) / (n - 1));
  const q1 = quantileSorted(sorted, 0.25);
  const median = quantileSorted(sorted, 0.5);
  const q3 = quantileSorted(sorted, 0.75);
  const iqr = q3 - q1;
  const lowerFence = q1 - 1.5 * iqr;
  const upperFence = q3 + 1.5 * iqr;

  const flagged: FlaggedOutlierRecord[] = [];
  for (const e of entries) {
    if (e.val < lowerFence) {
      flagged.push({
        rowIndex: e.rowIndex,
        cycle: e.cycle,
        columnName,
        value: e.val,
        boundExceeded: 'below-lower-fence',
        fenceValue: lowerFence,
      });
    } else if (e.val > upperFence) {
      flagged.push({
        rowIndex: e.rowIndex,
        cycle: e.cycle,
        columnName,
        value: e.val,
        boundExceeded: 'above-upper-fence',
        fenceValue: upperFence,
      });
    }
  }

  return {
    summary: {
      columnName,
      n,
      mean,
      stdDev,
      q1,
      median,
      q3,
      iqr,
      lowerFence,
      upperFence,
      outlierCount: flagged.length,
    },
    flagged,
  };
}
