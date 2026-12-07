import type { EvaluationMetrics } from '../../types/machineLearning';

export function calculateMae(actual: number[], predicted: number[]): number {
  const n = Math.min(actual.length, predicted.length);
  if (n === 0) return NaN;
  let sum = 0;
  for (let i = 0; i < n; i += 1) {
    sum += Math.abs(actual[i] - predicted[i]);
  }
  return sum / n;
}

export function calculateRmse(actual: number[], predicted: number[]): number {
  const n = Math.min(actual.length, predicted.length);
  if (n === 0) return NaN;
  let sumSq = 0;
  for (let i = 0; i < n; i += 1) {
    const err = actual[i] - predicted[i];
    sumSq += err * err;
  }
  return Math.sqrt(sumSq / n);
}

/**
 * Coefficient of determination (R²).
 * Can be negative when predictions perform worse than predicting the test mean.
 * Returns null when test targets have zero variance (all identical values).
 */
export function calculateR2Score(actual: number[], predicted: number[]): number | null {
  const n = Math.min(actual.length, predicted.length);
  if (n < 2) return null;

  const meanActual = actual.slice(0, n).reduce((a, b) => a + b, 0) / n;
  let ssRes = 0;
  let ssTot = 0;
  for (let i = 0; i < n; i += 1) {
    ssRes += (actual[i] - predicted[i]) ** 2;
    ssTot += (actual[i] - meanActual) ** 2;
  }

  if (ssTot < 1e-12) return null;
  return 1 - ssRes / ssTot;
}

export function evaluatePredictions(
  actual: number[],
  predicted: number[],
  trainSampleCount: number
): EvaluationMetrics {
  return {
    maeAh: calculateMae(actual, predicted),
    rmseAh: calculateRmse(actual, predicted),
    r2Score: calculateR2Score(actual, predicted),
    trainSampleCount,
    testSampleCount: actual.length,
  };
}
