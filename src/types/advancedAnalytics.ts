export type AdvancedAnalyticsTab =
  | 'degradation-intelligence'
  | 'temperature'
  | 'resistance'
  | 'statistics'
  | 'comparison-lab'
  | 'prediction-diagnostics'
  | 'chemistry-connection';

export interface CorrelationPair {
  xCol: string;
  yCol: string;
  n: number;
  pearsonR: number | null;
  spearmanRho: number | null;
}

export interface RollingPoint {
  cycle: number;
  measuredCapacityAh: number;
  movingAvgCapacityAh: number | null;
  rollingFadeRateAhPerCycle: number | null;
}

export interface EarlyLateComparison {
  sufficientData: boolean;
  earlyCycleCount: number;
  lateCycleCount: number;
  earlyRateAhPerCycle: number | null;
  lateRateAhPerCycle: number | null;
  earlyRatePctPerCycle: number | null;
  lateRatePctPerCycle: number | null;
  rateRatioLateOverEarly: number | null;
  note: string;
}

export interface DegradationPhaseItem {
  phase: 'Initial Capacity Adjustment' | 'Gradual Capacity Degradation' | 'Accelerated Capacity Degradation';
  observed: boolean;
  cycleRange: string;
  evidence: string;
}

export interface DegradationPhaseResult {
  sufficientData: boolean;
  sampleCount: number;
  ruleSummary: string;
  phases: DegradationPhaseItem[];
}

export interface IqrSummary {
  columnName: string;
  n: number;
  mean: number | null;
  stdDev: number | null;
  q1: number | null;
  median: number | null;
  q3: number | null;
  iqr: number | null;
  lowerFence: number | null;
  upperFence: number | null;
  outlierCount: number;
}

export interface FlaggedOutlierRecord {
  rowIndex: number;
  cycle: number | null;
  columnName: string;
  value: number;
  boundExceeded: 'below-lower-fence' | 'above-upper-fence';
  fenceValue: number;
}

export interface BatteryLabComparisonRow {
  batteryId: string;
  cycleCount: number;
  initialCapacityAh: number | null;
  latestCapacityAh: number | null;
  capacityRetentionPercent: number | null;
  sohPercent: number | null;
  capacityFadePercent: number | null;
  avgDegradationRateAhPerCycle: number | null;
  meanTemperatureC: number | null;
  initialResistanceOhm: number | null;
  latestResistanceOhm: number | null;
  resistanceIncreasePercent: number | null;
  missingFields: string[];
}

export interface ResearchInsight {
  id: string;
  category: 'Degradation' | 'Comparison' | 'Temperature' | 'Resistance' | 'Data Quality' | 'Prediction';
  statement: string;
  sampleSize: string;
  caution: string;
}

export interface ResidualPoint {
  cycle: number;
  actualAh: number;
  predictedAh: number;
  residualAh: number;
  absErrorAh: number;
}

export interface PredictionDiagnosticSummary {
  modelLabel: string;
  testSampleCount: number;
  meanResidualBiasAh: number;
  residualStdDevAh: number;
  minResidualAh: number;
  maxResidualAh: number;
  earlyTestMaeAh: number | null;
  lateTestMaeAh: number | null;
  earlyTestRmseAh: number | null;
  lateTestRmseAh: number | null;
  residuals: ResidualPoint[];
  histogramBins: Array<{ rangeLabel: string; count: number }>;
}
