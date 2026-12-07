export type MlModelType = 'linear' | 'polynomial' | 'random-forest';

export type MlFeatureKey =
  | 'cycleNumber'
  | 'previousDischargeCapacity'
  | 'chargeCapacity'
  | 'temperature'
  | 'voltage'
  | 'current'
  | 'internalResistance'
  | 'dischargeDuration';

export type SplitStrategy = 'chronological' | 'battery-holdout';

export interface MlFeatureDefinition {
  key: MlFeatureKey;
  label: string;
  unit: string;
  description: string;
}

export const ML_FEATURES: MlFeatureDefinition[] = [
  { key: 'cycleNumber', label: 'Cycle Number', unit: 'Cycles', description: 'Cumulative cycle index (always sorted chronologically).' },
  { key: 'previousDischargeCapacity', label: 'Previous Discharge Capacity', unit: 'Ah', description: 'Lag-1 measured capacity from the immediately preceding valid cycle (strictly past data).' },
  { key: 'chargeCapacity', label: 'Charge Capacity', unit: 'Ah', description: 'Measured charge capacity for the cycle.' },
  { key: 'temperature', label: 'Temperature', unit: '°C', description: 'Measured cell or ambient temperature.' },
  { key: 'voltage', label: 'Voltage', unit: 'V', description: 'Measured terminal voltage.' },
  { key: 'current', label: 'Current', unit: 'A', description: 'Measured charge/discharge current.' },
  { key: 'internalResistance', label: 'Internal Resistance', unit: 'Ω', description: 'Measured internal resistance.' },
  { key: 'dischargeDuration', label: 'Discharge Duration', unit: 's', description: 'Measured discharge duration.' },
];

export interface PreparedSample {
  batteryId: string;
  cycle: number;
  targetCapacityAh: number;
  features: Record<MlFeatureKey, number>;
}

export interface PreparedMlDataset {
  splitStrategy: SplitStrategy;
  validationLabel: string;
  selectedFeatures: MlFeatureKey[];
  trainSamples: PreparedSample[];
  testSamples: PreparedSample[];
  allSamples: PreparedSample[];
  trainBatteryIds: string[];
  testBatteryIds: string[];
  droppedInvalidTarget: number;
  droppedMissingFeatures: number;
  duplicateCyclesAggregated: number;
  referenceCapacityAh: number | null;
  maxObservedCycle: number | null;
  minObservedCycle: number | null;
  warnings: string[];
}

export interface EvaluationMetrics {
  maeAh: number;
  rmseAh: number;
  r2Score: number | null;
  trainSampleCount: number;
  testSampleCount: number;
}

export interface TestPredictionPoint {
  batteryId: string;
  cycle: number;
  actualAh: number;
  predictedAh: number;
  rawPredictedAh: number;
  wasClampedFromNegative: boolean;
}

export interface FuturePredictionPoint {
  cycle: number;
  predictedCapacityAh: number;
  rawPredictedCapacityAh: number;
  wasClampedFromNegative: boolean;
  isFarExtrapolation: boolean;
  estimatedSohPercent: number | null;
  capacityRetentionPercent: number | null;
}

export interface TrainedModelResult {
  modelType: MlModelType;
  modelLabel: string;
  hyperparametersSummary: string;
  selectedFeatures: MlFeatureKey[];
  validationMethod: string;
  splitStrategy: SplitStrategy;
  metrics: EvaluationMetrics;
  testPredictions: TestPredictionPoint[];
  futurePredictions: FuturePredictionPoint[];
  implementationNote: string;
  trainedAt: string;
}

export interface TrainingConfig {
  splitStrategy: SplitStrategy;
  selectedBatteryId: string;
  holdoutTestBatteryIds: string[];
  trainRatio: number; // e.g., 0.8 for chronological split
  selectedFeatures: MlFeatureKey[];
  polynomialDegree: number; // 2..4
  randomForestTrees: number; // 10..50
  futureCycles: number[];
}
