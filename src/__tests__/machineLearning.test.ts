import { describe, it, expect } from 'vitest';
import { parseCsvText } from '../services/csvParser';
import { createEmptyColumnMapping } from '../types/dataset';
import { prepareMlDataset } from '../services/ml/dataPreparation';
import { fitLinearRegression, predictLinearRegression } from '../services/ml/linearRegression';
import { fitPolynomialRegression, predictPolynomialRegression } from '../services/ml/polynomialRegression';
import { fitRandomForest, predictRandomForest } from '../services/ml/randomForest';
import { calculateMae, calculateR2Score, calculateRmse } from '../services/ml/modelEvaluation';
import { trainAndEvaluateModel } from '../services/ml/predictionService';

function buildLinearCsv(n = 25): string {
  const rows = ['battery_id,cycle,capacity,temp'];
  for (let c = 1; c <= n; c += 1) {
    const cap = (2.0 - 0.01 * c).toFixed(4);
    rows.push(`B1,${c},${cap},25.0`);
  }
  return rows.join('\n');
}

describe('CellSense Task 004 — Machine Learning Prediction Lab', () => {
  it('prepares data chronologically without leakage (max train cycle < min test cycle)', () => {
    const { dataset } = parseCsvText(buildLinearCsv(20), 'lin.csv', 400);
    const mapping = {
      ...createEmptyColumnMapping(),
      batteryId: 'battery_id',
      cycleNumber: 'cycle',
      dischargeCapacity: 'capacity',
      temperature: 'temp',
    };
    const prepared = prepareMlDataset(dataset!, mapping, {
      splitStrategy: 'chronological',
      selectedBatteryId: 'B1',
      holdoutTestBatteryIds: [],
      trainRatio: 0.8,
      selectedFeatures: ['cycleNumber', 'previousDischargeCapacity'],
    });
    // Cycle 1 dropped because lag-1 previousDischargeCapacity is unavailable (no future leakage)
    expect(prepared.allSamples).toHaveLength(19);
    const maxTrainCycle = Math.max(...prepared.trainSamples.map((s) => s.cycle));
    const minTestCycle = Math.min(...prepared.testSamples.map((s) => s.cycle));
    expect(maxTrainCycle).toBeLessThan(minTestCycle);
    // Verify lag-1 feature equals previous cycle capacity (never future)
    expect(prepared.allSamples[0].cycle).toBe(2);
    expect(prepared.allSamples[0].features.previousDischargeCapacity).toBeCloseTo(1.99, 4);
  });

  it('splits multi-battery datasets strictly by Battery ID with zero overlap', () => {
    const rows = ['battery_id,cycle,capacity'];
    for (let c = 1; c <= 10; c += 1) {
      rows.push(`B1,${c},${(2.0 - 0.01 * c).toFixed(4)}`);
      rows.push(`B2,${c},${(1.98 - 0.011 * c).toFixed(4)}`);
    }
    const { dataset } = parseCsvText(rows.join('\n'), 'multi.csv', 300);
    const mapping = {
      ...createEmptyColumnMapping(),
      batteryId: 'battery_id',
      cycleNumber: 'cycle',
      dischargeCapacity: 'capacity',
    };
    const prepared = prepareMlDataset(dataset!, mapping, {
      splitStrategy: 'battery-holdout',
      selectedBatteryId: 'B1',
      holdoutTestBatteryIds: ['B2'],
      trainRatio: 0.8,
      selectedFeatures: ['cycleNumber'],
    });
    expect(prepared.trainBatteryIds).toEqual(['B1']);
    expect(prepared.testBatteryIds).toEqual(['B2']);
    expect(prepared.trainSamples.every((s) => s.batteryId === 'B1')).toBe(true);
    expect(prepared.testSamples.every((s) => s.batteryId === 'B2')).toBe(true);
  });

  it('fits Linear Regression accurately on deterministic linear data', () => {
    const X = Array.from({ length: 15 }, (_, i) => [i + 1]);
    const y = X.map(([c]) => 2.0 - 0.01 * c);
    const model = fitLinearRegression(X, y);
    expect(predictLinearRegression(model, [20])).toBeCloseTo(1.8, 5);
  });

  it('fits Polynomial Regression accurately on quadratic degradation data', () => {
    const X = Array.from({ length: 20 }, (_, i) => [i + 1]);
    const y = X.map(([c]) => 2.0 - 0.002 * c - 0.0001 * c * c);
    const model = fitPolynomialRegression(X, y, 2);
    expect(predictPolynomialRegression(model, [25])).toBeCloseTo(2.0 - 0.002 * 25 - 0.0001 * 625, 3);
  });

  it('fits deterministic Random Forest regression on held-out data', () => {
    const X = Array.from({ length: 24 }, (_, i) => [i + 1]);
    const y = X.map(([c]) => 2.0 - 0.01 * c);
    const rf1 = fitRandomForest(X, y, 20, 6, 42);
    const rf2 = fitRandomForest(X, y, 20, 6, 42);
    expect(predictRandomForest(rf1, [12])).toBeCloseTo(predictRandomForest(rf2, [12]), 10);
    expect(Math.abs(predictRandomForest(rf1, [12]) - 1.88)).toBeLessThan(0.08);
  });

  it('computes MAE, RMSE, and R² accurately including negative R²', () => {
    expect(calculateMae([2.0, 1.8, 1.6], [1.9, 1.8, 1.5])).toBeCloseTo(0.2 / 3, 6);
    expect(calculateRmse([2.0, 1.8], [1.8, 1.6])).toBeCloseTo(0.2, 6);
    // Perfect predictions => R² = 1
    expect(calculateR2Score([2.0, 1.8, 1.6], [2.0, 1.8, 1.6])).toBeCloseTo(1.0, 6);
    // Worse than mean baseline => negative R²
    expect(calculateR2Score([2.0, 1.9, 1.8], [1.0, 1.0, 1.0])!).toBeLessThan(0);
  });

  it('clamps negative future capacity predictions transparently and flags far extrapolation & small datasets', () => {
    const { dataset } = parseCsvText(buildLinearCsv(12), 'small.csv', 200);
    const mapping = {
      ...createEmptyColumnMapping(),
      batteryId: 'battery_id',
      cycleNumber: 'cycle',
      dischargeCapacity: 'capacity',
    };
    const prepared = prepareMlDataset(dataset!, mapping, {
      splitStrategy: 'chronological',
      selectedBatteryId: 'B1',
      holdoutTestBatteryIds: [],
      trainRatio: 0.75,
      selectedFeatures: ['cycleNumber'],
    });
    expect(prepared.warnings.some((w) => /Small dataset warning/i.test(w))).toBe(true);

    const res = trainAndEvaluateModel(prepared, 'linear', {
      polynomialDegree: 2,
      randomForestTrees: 15,
      futureCycles: [15, 250],
    });
    const farPoint = res.futurePredictions.find((p) => p.cycle === 250)!;
    expect(farPoint.isFarExtrapolation).toBe(true);
    expect(farPoint.wasClampedFromNegative).toBe(true);
    expect(farPoint.predictedCapacityAh).toBe(0);
  });
});
