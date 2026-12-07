import { describe, it, expect } from 'vitest';
import {
  calculatePearsonCorrelationStrict,
  calculateSpearmanCorrelation,
} from '../services/advanced/correlationService';
import {
  compareEarlyVsLateDegradation,
  computeRollingAnalysis,
} from '../services/advanced/rollingAnalysisService';
import { analyzeDegradationPhases } from '../services/advanced/degradationPhaseService';
import { analyzeColumnIqrOutliers } from '../services/advanced/outlierDetectionService';
import { buildBatteryLabComparison } from '../services/advanced/batteryComparisonService';
import { computePredictionDiagnostics } from '../services/advanced/predictionDiagnosticsService';
import { parseCsvText } from '../services/csvParser';
import { createEmptyColumnMapping } from '../types/dataset';
import type { CycleDegradationPoint } from '../types/batteryAnalysis';

function makePoints(caps: number[]): CycleDegradationPoint[] {
  return caps.map((c, idx) => ({
    cycle: idx + 1,
    measuredCapacityAh: c,
    measurementCount: 1,
    sohPercent: (c / caps[0]) * 100,
    capacityRetentionPercent: (c / caps[0]) * 100,
    capacityFadePercent: 100 - (c / caps[0]) * 100,
    absoluteCapacityLossAh: caps[0] - c,
    capacityChangeAh: idx > 0 ? c - caps[idx - 1] : null,
    percentChangeFromPrev: null,
    degradationRateFromPrevAhPerCycle: null,
    temperatureC: null,
    internalResistanceOhm: null,
  }));
}

describe('CellSense Task 008 — Advanced Analytics & Research Intelligence', () => {
  it('computes exact Pearson r and Spearman rho correlations', () => {
    const p = calculatePearsonCorrelationStrict([1, 2, 3, 4], [2, 4, 6, 8]);
    expect(p.r).toBeCloseTo(1.0, 6);
    const s = calculateSpearmanCorrelation([1, 2, 3, 4], [1, 8, 27, 64]);
    expect(s.rho).toBeCloseTo(1.0, 6);
    expect(calculatePearsonCorrelationStrict([1, 2], [2, 4]).r).toBeNull();
  });

  it('computes rolling moving average and rolling OLS degradation rate accurately', () => {
    const pts = makePoints([2.0, 1.98, 1.96, 1.94, 1.92, 1.90]);
    const rolling = computeRollingAnalysis(pts, 3);
    expect(rolling[0].movingAvgCapacityAh).toBeNull();
    expect(rolling[2].movingAvgCapacityAh).toBeCloseTo(1.98, 6);
    expect(rolling[2].rollingFadeRateAhPerCycle).toBeCloseTo(0.02, 6);
  });

  it('compares early-life vs later-life degradation and handles insufficient data', () => {
    const small = compareEarlyVsLateDegradation(makePoints([2.0, 1.9, 1.8]), 2.0);
    expect(small.sufficientData).toBe(false);

    // Accelerating fade: early -0.01/cyc, late -0.05/cyc
    const pts = makePoints([2.0, 1.99, 1.98, 1.95, 1.90, 1.85]);
    const cmp = compareEarlyVsLateDegradation(pts, 2.0);
    expect(cmp.sufficientData).toBe(true);
    expect(cmp.earlyRateAhPerCycle).toBeCloseTo(0.01, 5);
    expect(cmp.lateRateAhPerCycle).toBeCloseTo(0.05, 5);
  });

  it('detects 1.5xIQR outliers transparently without mutating raw records', () => {
    const csv = 'cycle,cap\n1,2.0\n2,1.98\n3,1.97\n4,1.96\n5,1.95\n6,1.94\n7,0.50';
    const { dataset } = parseCsvText(csv, 'iqr.csv', 100);
    const { summary, flagged } = analyzeColumnIqrOutliers(dataset!, 'cap', 'cycle');
    expect(summary.outlierCount).toBe(1);
    expect(flagged[0].value).toBeCloseTo(0.5, 5);
    expect(dataset?.rowCount).toBe(7); // Raw records preserved
  });

  it('flags insufficient data for degradation phases (<12 cycles) and detects accelerated phase on knee data', () => {
    expect(analyzeDegradationPhases(makePoints([2.0, 1.95, 1.9])).sufficientData).toBe(false);
    // 16 cycles: gradual -0.005/cyc then sharp knee -0.04/cyc
    const kneeCaps = [
      2.0, 1.995, 1.99, 1.985, 1.98, 1.975, 1.97, 1.965,
      1.96, 1.955, 1.95, 1.945, 1.90, 1.86, 1.82, 1.78,
    ];
    const phaseRes = analyzeDegradationPhases(makePoints(kneeCaps));
    expect(phaseRes.sufficientData).toBe(true);
    const accel = phaseRes.phases.find((p) => p.phase === 'Accelerated Capacity Degradation')!;
    expect(accel.observed).toBe(true);
  });

  it('builds normalized battery comparison and residual diagnostics accurately', () => {
    const csv = 'battery_id,cycle,cap\nB1,1,2.0\nB1,2,1.9\nB2,1,1.5\nB2,2,1.2';
    const { dataset } = parseCsvText(csv, 'cmp.csv', 90);
    const mapping = { ...createEmptyColumnMapping(), batteryId: 'battery_id', cycleNumber: 'cycle', dischargeCapacity: 'cap' };
    const cmp = buildBatteryLabComparison(dataset!, mapping, ['B1', 'B2']);
    expect(cmp.rows[0].capacityRetentionPercent).toBeCloseTo(95.0, 4);
    expect(cmp.rows[1].capacityRetentionPercent).toBeCloseTo(80.0, 4);

    const diag = computePredictionDiagnostics({
      modelType: 'linear',
      modelLabel: 'Linear Regression',
      hyperparametersSummary: 'OLS',
      selectedFeatures: ['cycleNumber'],
      validationMethod: 'Chronological',
      splitStrategy: 'chronological',
      metrics: { maeAh: 0.1, rmseAh: 0.1, r2Score: 0.9, trainSampleCount: 10, testSampleCount: 4 },
      testPredictions: [
        { batteryId: 'B1', cycle: 11, actualAh: 1.9, predictedAh: 1.8, rawPredictedAh: 1.8, wasClampedFromNegative: false },
        { batteryId: 'B1', cycle: 12, actualAh: 1.8, predictedAh: 1.7, rawPredictedAh: 1.7, wasClampedFromNegative: false },
        { batteryId: 'B1', cycle: 13, actualAh: 1.7, predictedAh: 1.6, rawPredictedAh: 1.6, wasClampedFromNegative: false },
        { batteryId: 'B1', cycle: 14, actualAh: 1.6, predictedAh: 1.5, rawPredictedAh: 1.5, wasClampedFromNegative: false },
      ],
      futurePredictions: [],
      implementationNote: '',
      trainedAt: '12:00',
    });
    expect(diag.meanResidualBiasAh).toBeCloseTo(0.1, 6);
    expect(diag.earlyTestMaeAh).toBeCloseTo(0.1, 6);
    expect(diag.lateTestMaeAh).toBeCloseTo(0.1, 6);
  });
});
