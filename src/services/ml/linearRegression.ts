/**
 * Browser-native Multivariate Linear Regression (OLS with tiny ridge stabilization).
 * Standardizes features internally for numerical stability across mixed units.
 */

export interface LinearRegressionModel {
  means: number[];
  stds: number[];
  weights: number[]; // index 0 = intercept, 1..p = standardized feature weights
}

export function solveLinearSystem(matrix: number[][], rhs: number[]): number[] {
  const n = rhs.length;
  const aug = matrix.map((row, i) => [...row, rhs[i]]);

  for (let col = 0; col < n; col += 1) {
    let pivotRow = col;
    let maxAbs = Math.abs(aug[col][col]);
    for (let r = col + 1; r < n; r += 1) {
      const candidate = Math.abs(aug[r][col]);
      if (candidate > maxAbs) {
        maxAbs = candidate;
        pivotRow = r;
      }
    }

    if (maxAbs < 1e-12) {
      aug[col][col] = 1e-12;
    } else if (pivotRow !== col) {
      const tmp = aug[col];
      aug[col] = aug[pivotRow];
      aug[pivotRow] = tmp;
    }

    const pivot = aug[col][col];
    for (let j = col; j <= n; j += 1) {
      aug[col][j] /= pivot;
    }

    for (let r = 0; r < n; r += 1) {
      if (r === col) continue;
      const factor = aug[r][col];
      if (factor === 0) continue;
      for (let j = col; j <= n; j += 1) {
        aug[r][j] -= factor * aug[col][j];
      }
    }
  }

  return aug.map((row) => (Number.isFinite(row[n]) ? row[n] : 0));
}

export function fitLinearRegression(
  X: number[][],
  y: number[],
  ridgeLambda = 1e-8
): LinearRegressionModel {
  const n = X.length;
  const p = n > 0 ? X[0].length : 0;
  if (n === 0 || p === 0) {
    return { means: [], stds: [], weights: [0] };
  }

  const means = new Array<number>(p).fill(0);
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < p; j += 1) {
      means[j] += X[i][j];
    }
  }
  for (let j = 0; j < p; j += 1) {
    means[j] /= n;
  }

  const stds = new Array<number>(p).fill(0);
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < p; j += 1) {
      const d = X[i][j] - means[j];
      stds[j] += d * d;
    }
  }
  for (let j = 0; j < p; j += 1) {
    const s = Math.sqrt(stds[j] / n);
    stds[j] = s > 1e-12 ? s : 1;
  }

  const dims = p + 1;
  const xtx = Array.from({ length: dims }, () => new Array<number>(dims).fill(0));
  const xty = new Array<number>(dims).fill(0);

  for (let i = 0; i < n; i += 1) {
    const row = new Array<number>(dims);
    row[0] = 1;
    for (let j = 0; j < p; j += 1) {
      row[j + 1] = (X[i][j] - means[j]) / stds[j];
    }
    for (let a = 0; a < dims; a += 1) {
      xty[a] += row[a] * y[i];
      for (let b = 0; b < dims; b += 1) {
        xtx[a][b] += row[a] * row[b];
      }
    }
  }

  // Mild ridge on non-intercept weights prevents singular normal equations
  for (let j = 1; j < dims; j += 1) {
    xtx[j][j] += ridgeLambda;
  }

  const weights = solveLinearSystem(xtx, xty);
  return { means, stds, weights };
}

export function predictLinearRegression(model: LinearRegressionModel, x: number[]): number {
  let yHat = model.weights[0] ?? 0;
  for (let j = 0; j < model.means.length; j += 1) {
    const standardized = ((x[j] ?? 0) - model.means[j]) / model.stds[j];
    yHat += (model.weights[j + 1] ?? 0) * standardized;
  }
  return yHat;
}
