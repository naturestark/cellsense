import type {
  CycleDegradationPoint,
  ResistanceSummary,
  TemperatureSummary,
} from '../types/batteryAnalysis';

export function calculatePearsonCorrelation(xs: number[], ys: number[]): number | null {
  const n = Math.min(xs.length, ys.length);
  if (n < 3) return null;

  let sumX = 0;
  let sumY = 0;
  for (let i = 0; i < n; i += 1) {
    sumX += xs[i];
    sumY += ys[i];
  }
  const meanX = sumX / n;
  const meanY = sumY / n;

  let numerator = 0;
  let denomX = 0;
  let denomY = 0;
  for (let i = 0; i < n; i += 1) {
    const dx = xs[i] - meanX;
    const dy = ys[i] - meanY;
    numerator += dx * dy;
    denomX += dx * dx;
    denomY += dy * dy;
  }

  const denom = Math.sqrt(denomX * denomY);
  if (denom === 0 || !Number.isFinite(denom)) return null;
  return numerator / denom;
}

export function computeTemperatureSummary(series: CycleDegradationPoint[]): TemperatureSummary {
  const temps: number[] = [];
  const pairedTemps: number[] = [];
  const pairedCaps: number[] = [];

  for (const pt of series) {
    if (pt.temperatureC !== null && Number.isFinite(pt.temperatureC)) {
      temps.push(pt.temperatureC);
      if (Number.isFinite(pt.measuredCapacityAh)) {
        pairedTemps.push(pt.temperatureC);
        pairedCaps.push(pt.measuredCapacityAh);
      }
    }
  }

  if (temps.length === 0) {
    return {
      available: false,
      sampleCount: 0,
      meanC: null,
      minC: null,
      maxC: null,
      tempCapacityCorrelationR: null,
      pairedPointCount: 0,
    };
  }

  const minC = Math.min(...temps);
  const maxC = Math.max(...temps);
  const meanC = temps.reduce((acc, v) => acc + v, 0) / temps.length;
  const tempCapacityCorrelationR = calculatePearsonCorrelation(pairedTemps, pairedCaps);

  return {
    available: true,
    sampleCount: temps.length,
    meanC,
    minC,
    maxC,
    tempCapacityCorrelationR,
    pairedPointCount: pairedTemps.length,
  };
}

export function computeResistanceSummary(series: CycleDegradationPoint[]): ResistanceSummary {
  const points = series.filter(
    (pt) => pt.internalResistanceOhm !== null && Number.isFinite(pt.internalResistanceOhm)
  );

  if (points.length === 0) {
    return {
      available: false,
      sampleCount: 0,
      meanOhm: null,
      minOhm: null,
      maxOhm: null,
      firstCycleResistanceOhm: null,
      lastCycleResistanceOhm: null,
      resistanceChangeOhm: null,
      resistanceChangePercent: null,
    };
  }

  const values = points.map((p) => p.internalResistanceOhm as number);
  const minOhm = Math.min(...values);
  const maxOhm = Math.max(...values);
  const meanOhm = values.reduce((acc, v) => acc + v, 0) / values.length;
  const firstCycleResistanceOhm = values[0];
  const lastCycleResistanceOhm = values[values.length - 1];
  const resistanceChangeOhm =
    points.length >= 2 ? lastCycleResistanceOhm - firstCycleResistanceOhm : null;
  const resistanceChangePercent =
    resistanceChangeOhm !== null && firstCycleResistanceOhm > 0
      ? (resistanceChangeOhm / firstCycleResistanceOhm) * 100
      : null;

  return {
    available: true,
    sampleCount: values.length,
    meanOhm,
    minOhm,
    maxOhm,
    firstCycleResistanceOhm,
    lastCycleResistanceOhm,
    resistanceChangeOhm,
    resistanceChangePercent,
  };
}
