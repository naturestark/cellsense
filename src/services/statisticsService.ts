import type {
  ChartPoint,
  ColumnMapping,
  NumericColumnStats,
  ParsedDataset,
  StandardFieldKey,
} from '../types/dataset';

const MISSING_TOKENS = new Set(['', 'null', 'na', 'n/a', 'nan', 'none', '-']);

export function isMissingValue(raw: string | undefined | null): boolean {
  if (raw === undefined || raw === null) return true;
  return MISSING_TOKENS.has(raw.trim().toLowerCase());
}

export function parseStrictNumber(raw: string | undefined | null): number | null {
  if (isMissingValue(raw)) return null;
  const trimmed = (raw ?? '').trim();
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(trimmed)) {
    return null;
  }
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : null;
}

export function computeNumericStatistics(dataset: ParsedDataset): NumericColumnStats[] {
  return dataset.columnProfiles
    .filter((profile) => profile.isNumeric)
    .map((profile) => {
      const values: number[] = [];
      let missingCount = 0;

      for (const row of dataset.rawRows) {
        const raw = row[profile.name];
        if (isMissingValue(raw)) {
          missingCount += 1;
        } else {
          const parsed = parseStrictNumber(raw);
          if (parsed !== null) {
            values.push(parsed);
          }
        }
      }

      const count = values.length;
      if (count === 0) {
        return {
          columnName: profile.name,
          count: 0,
          missingCount,
          min: null,
          max: null,
          mean: null,
          median: null,
          stdDev: null,
        };
      }

      const sorted = [...values].sort((a, b) => a - b);
      const min = sorted[0];
      const max = sorted[count - 1];
      const sum = values.reduce((acc, v) => acc + v, 0);
      const mean = sum / count;
      const mid = Math.floor(count / 2);
      const median = count % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
      const variance =
        count > 1
          ? values.reduce((acc, v) => acc + (v - mean) ** 2, 0) / (count - 1)
          : 0;
      const stdDev = Math.sqrt(variance);

      return {
        columnName: profile.name,
        count,
        missingCount,
        min,
        max,
        mean,
        median,
        stdDev,
      };
    });
}

export function extractCycleSeries(
  dataset: ParsedDataset,
  mapping: ColumnMapping,
  yField: StandardFieldKey
): ChartPoint[] {
  const cycleCol = mapping.cycleNumber;
  const yCol = mapping[yField];
  if (!cycleCol || !yCol) return [];

  const points: ChartPoint[] = [];
  for (const row of dataset.rawRows) {
    const cycle = parseStrictNumber(row[cycleCol]);
    const value = parseStrictNumber(row[yCol]);
    if (cycle !== null && value !== null) {
      points.push({ cycle, value });
    }
  }
  return points.sort((a, b) => a.cycle - b.cycle);
}
