import type {
  FuturePredictionPoint,
  MlFeatureKey,
  MlModelType,
  PreparedMlDataset,
  PreparedSample,
  TestPredictionPoint,
  TrainedModelResult,
} from '../../types/machineLearning';
import { calculateCapacityRetention, calculateSoh } from '../batteryHealthService';
import { fitLinearRegression, predictLinearRegression } from './linearRegression';
import { fitPolynomialRegression, predictPolynomialRegression } from './polynomialRegression';
import { fitRandomForest, predictRandomForest } from './randomForest';
import { evaluatePredictions } from './modelEvaluation';
import { MIN_TEST_SAMPLES, MIN_TRAIN_SAMPLES } from './dataPreparation';

function toMatrix(samples: PreparedSample[], features: MlFeatureKey[]): number[][] {
  return samples.map((s) => features.map((f) => s.features[f]));
}

export function parseFutureCyclesInput(input: string, maxObservedCycle: number | null): number[] {
  const tokens = input
    .split(/[,\s]+/)
    .map((t) => Number(t.trim()))
    .filter((n) => Number.isFinite(n) && n > 0);
  const unique = Array.from(new Set(tokens)).sort((a, b) => a - b);
  if (maxObservedCycle === null) return unique.slice(0, 50);
  // Prevent absurd indefinite extrapolation (cap at maxObservedCycle + max(500, 3x observed))
  const upperCap = maxObservedCycle + Math.max(500, maxObservedCycle * 3);
  return unique.filter((c) => c <= upperCap).slice(0, 50);
}

export function trainAndEvaluateModel(
  prepared: PreparedMlDataset,
  modelType: MlModelType,
  options: {
    polynomialDegree: number;
    randomForestTrees: number;
    futureCycles: number[];
    referenceCapacityOverrideAh?: number | null;
  }
): TrainedModelResult {
  if (prepared.trainSamples.length < MIN_TRAIN_SAMPLES || prepared.testSamples.length < MIN_TEST_SAMPLES) {
    throw new Error(
      `Insufficient usable samples for leakage-free evaluation (need at least ${MIN_TRAIN_SAMPLES} training and ${MIN_TEST_SAMPLES} testing samples).`
    );
  }

  const features = prepared.selectedFeatures;
  const trainX = toMatrix(prepared.trainSamples, features);
  const trainY = prepared.trainSamples.map((s) => s.targetCapacityAh);
  const testX = toMatrix(prepared.testSamples, features);
  const testY = prepared.testSamples.map((s) => s.targetCapacityAh);

  let predictFn: (x: number[]) => number;
  let modelLabel = '';
  let hyperparametersSummary = '';
  let implementationNote = '';

  if (modelType === 'linear') {
    const model = fitLinearRegression(trainX, trainY);
    predictFn = (x) => predictLinearRegression(model, x);
    modelLabel = 'Linear Regression';
    hyperparametersSummary = 'Standardized OLS (ridge λ = 1e-8)';
    implementationNote =
      'Browser-native TypeScript OLS baseline. Assumes additive linear relationship between selected features and discharge capacity.';
  } else if (modelType === 'polynomial') {
    const model = fitPolynomialRegression(trainX, trainY, options.polynomialDegree);
    predictFn = (x) => predictPolynomialRegression(model, x);
    modelLabel = `Polynomial Regression (deg ${model.degree})`;
    hyperparametersSummary = `Degree ${model.degree} (capped 2–4, ridge λ = 1e-6)`;
    implementationNote =
      'Browser-native TypeScript polynomial expansion. Higher degrees can oscillate sharply when extrapolating far beyond observed cycles.';
  } else {
    const model = fitRandomForest(trainX, trainY, options.randomForestTrees, 6, 42);
    predictFn = (x) => predictRandomForest(model, x);
    modelLabel = 'Random Forest Regression';
    hyperparametersSummary = `${model.nTrees} trees · maxDepth=${model.maxDepth} · deterministic seed=42`;
    implementationNote =
      'Browser-native TypeScript CART ensemble. Strong on nonlinear in-domain patterns, but tree leaves remain flat when extrapolating beyond the training cycle range.';
  }

  // Evaluate on held-out test set (clamp physically impossible negative capacity transparently)
  const testPredictions: TestPredictionPoint[] = prepared.testSamples.map((sample, idx) => {
    const rawPredictedAh = predictFn(testX[idx]);
    const wasClampedFromNegative = rawPredictedAh < 0;
    const predictedAh = wasClampedFromNegative ? 0 : rawPredictedAh;
    return {
      batteryId: sample.batteryId,
      cycle: sample.cycle,
      actualAh: sample.targetCapacityAh,
      predictedAh,
      rawPredictedAh,
      wasClampedFromNegative,
    };
  });

  const metrics = evaluatePredictions(
    testY,
    testPredictions.map((p) => p.predictedAh),
    prepared.trainSamples.length
  );

  // Generate future capacity predictions
  const refCap =
    options.referenceCapacityOverrideAh && options.referenceCapacityOverrideAh > 0
      ? options.referenceCapacityOverrideAh
      : prepared.referenceCapacityAh;

  const sortedAll = [...prepared.allSamples].sort((a, b) => a.cycle - b.cycle);
  const lastSample = sortedAll[sortedAll.length - 1];
  const minCycle = prepared.minObservedCycle ?? 0;
  const maxCycle = prepared.maxObservedCycle ?? 0;
  const observedSpan = Math.max(1, maxCycle - minCycle);
  const farThreshold = maxCycle + Math.max(25, Math.round(observedSpan * 0.25));

  const sortedFutureCycles = [...options.futureCycles].sort((a, b) => a - b);
  let rollingPrevCapacity = lastSample ? lastSample.targetCapacityAh : 0;

  const futurePredictions: FuturePredictionPoint[] = sortedFutureCycles.map((cycle) => {
    const featureVec = features.map((fKey) => {
      if (fKey === 'cycleNumber') return cycle;
      if (fKey === 'previousDischargeCapacity') return rollingPrevCapacity;
      return lastSample ? lastSample.features[fKey] : 0;
    });
    const rawPred = predictFn(featureVec);
    const wasClampedFromNegative = rawPred < 0;
    const clampedPred = wasClampedFromNegative ? 0 : rawPred;
    rollingPrevCapacity = clampedPred;

    const estimatedSohPercent = calculateSoh(clampedPred, refCap);
    const capacityRetentionPercent = calculateCapacityRetention(clampedPred, refCap);

    return {
      cycle,
      predictedCapacityAh: clampedPred,
      rawPredictedCapacityAh: rawPred,
      wasClampedFromNegative,
      isFarExtrapolation: cycle > farThreshold,
      estimatedSohPercent,
      capacityRetentionPercent,
    };
  });

  return {
    modelType,
    modelLabel,
    hyperparametersSummary,
    selectedFeatures: features,
    validationMethod: prepared.validationLabel,
    splitStrategy: prepared.splitStrategy,
    metrics,
    testPredictions,
    futurePredictions,
    implementationNote,
    trainedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
}

export function buildPredictionsCsvExport(result: TrainedModelResult): string {
  const lines: string[] = [
    `# CellSense Model Predictions Export (Educational Research Prototype — Model Predictions Not Measured)`,
    `# Model,${result.modelLabel}`,
    `# Validation,${result.validationMethod}`,
    `# Features,"${result.selectedFeatures.join('; ')}"`,
    `# MAE (Ah),${result.metrics.maeAh.toFixed(6)}`,
    `# RMSE (Ah),${result.metrics.rmseAh.toFixed(6)}`,
    `# R2,${result.metrics.r2Score !== null ? result.metrics.r2Score.toFixed(6) : 'Not available'}`,
    '',
    'section,cycle,actual_capacity_ah,predicted_capacity_ah,estimated_soh_percent,capacity_retention_percent,clamped_negative,far_extrapolation',
  ];

  for (const pt of result.testPredictions) {
    lines.push(
      `held_out_test,${pt.cycle},${pt.actualAh.toFixed(6)},${pt.predictedAh.toFixed(6)},,,${pt.wasClampedFromNegative},false`
    );
  }
  for (const fp of result.futurePredictions) {
    lines.push(
      `future_prediction,${fp.cycle},,${fp.predictedCapacityAh.toFixed(6)},${fp.estimatedSohPercent !== null ? fp.estimatedSohPercent.toFixed(4) : ''},${fp.capacityRetentionPercent !== null ? fp.capacityRetentionPercent.toFixed(4) : ''},${fp.wasClampedFromNegative},${fp.isFarExtrapolation}`
    );
  }

  return lines.join('\n');
}
