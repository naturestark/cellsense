import { fitLinearRegression, predictLinearRegression } from './linearRegression';
import type { LinearRegressionModel } from './linearRegression';

export const MIN_POLY_DEGREE = 2;
export const MAX_POLY_DEGREE = 4;

export interface PolynomialRegressionModel {
  degree: number;
  baseMeans: number[];
  baseStds: number[];
  linearModel: LinearRegressionModel;
}

function expandPolynomialRow(
  x: number[],
  degree: number,
  baseMeans: number[],
  baseStds: number[]
): number[] {
  const expanded: number[] = [];
  for (let j = 0; j < x.length; j += 1) {
    const z = ((x[j] ?? 0) - baseMeans[j]) / baseStds[j];
    for (let d = 1; d <= degree; d += 1) {
      expanded.push(z ** d);
    }
  }
  return expanded;
}

export function fitPolynomialRegression(
  X: number[][],
  y: number[],
  requestedDegree: number
): PolynomialRegressionModel {
  const degree = Math.max(MIN_POLY_DEGREE, Math.min(MAX_POLY_DEGREE, Math.round(requestedDegree)));
  const n = X.length;
  const p = n > 0 ? X[0].length : 0;

  const baseMeans = new Array<number>(p).fill(0);
  const baseStds = new Array<number>(p).fill(1);
  if (n > 0 && p > 0) {
    for (let i = 0; i < n; i += 1) {
      for (let j = 0; j < p; j += 1) {
        baseMeans[j] += X[i][j];
      }
    }
    for (let j = 0; j < p; j += 1) baseMeans[j] /= n;

    for (let i = 0; i < n; i += 1) {
      for (let j = 0; j < p; j += 1) {
        const diff = X[i][j] - baseMeans[j];
        baseStds[j] += diff * diff;
      }
    }
    for (let j = 0; j < p; j += 1) {
      const s = Math.sqrt((baseStds[j] - 1) / n);
      baseStds[j] = s > 1e-12 ? s : 1;
    }
  }

  const expandedX = X.map((row) => expandPolynomialRow(row, degree, baseMeans, baseStds));
  const linearModel = fitLinearRegression(expandedX, y, 1e-6);

  return { degree, baseMeans, baseStds, linearModel };
}

export function predictPolynomialRegression(
  model: PolynomialRegressionModel,
  x: number[]
): number {
  const expanded = expandPolynomialRow(x, model.degree, model.baseMeans, model.baseStds);
  return predictLinearRegression(model.linearModel, expanded);
}
