export type AnomalyMeasurementKey =
  | 'dischargeCapacity'
  | 'temperature'
  | 'voltage'
  | 'current'
  | 'internalResistance'
  | 'dischargeDuration';

export type StatisticalAnomalyMethod = 'z-score' | 'iqr';

export type RiskIndicatorLevel = 'Normal' | 'Monitor' | 'Elevated' | 'Insufficient Data';

export type AnomalyCategory =
  | 'Capacity'
  | 'Temperature'
  | 'Voltage & Current'
  | 'Internal Resistance'
  | 'Discharge Duration';

export interface AnomalyDetectionSettings {
  statisticalMethod: StatisticalAnomalyMethod;
  zScoreThreshold: number;
  iqrMultiplier: number;
  selectedMeasurements: AnomalyMeasurementKey[];
  enabledRules: {
    statisticalOutliers: boolean;
    suddenCapacityDrop: boolean;
    unusualTempIncrease: boolean;
    suddenResistanceIncrease: boolean;
    unexpectedVoltageVariation: boolean;
    abnormalDurationChange: boolean;
  };
  trendThresholds: {
    capacityDropPct: number;
    tempIncreaseC: number;
    resistanceIncreasePct: number;
    voltageDeltaV: number;
    durationChangePct: number;
  };
}

export interface DetectedAnomaly {
  id: string;
  batteryId: string;
  cycle: number;
  rawRowIndex: number;
  rawRow: Record<string, string>;
  measurementKey: AnomalyMeasurementKey;
  measurementLabel: string;
  unit: string;
  measuredValue: number;
  detectionMethod: 'Z-Score' | 'IQR' | 'Trend Rule';
  category: AnomalyCategory;
  thresholdLabel: string;
  severity: 'moderate' | 'significant';
  status: 'Flagged Anomaly';
  explanation: string;
}

export interface CycleMeasurementPoint {
  cycle: number;
  value: number;
  isAnomaly: boolean;
}

export interface BatteryRiskAssessment {
  batteryId: string;
  sufficientData: boolean;
  observationsAnalysed: number;
  validCyclesAnalysed: number;
  totalAnomalies: number;
  affectedCyclesCount: number;
  affectedCycles: number[];
  mostFrequentCategory: string;
  riskLevel: RiskIndicatorLevel;
  riskRationale: string;
  anomalies: DetectedAnomaly[];
  categoryCounts: Array<{ category: AnomalyCategory; count: number }>;
  cycleTimeline: Array<{ cycle: number; anomalyCount: number }>;
  seriesByMeasurement: Partial<Record<AnomalyMeasurementKey, CycleMeasurementPoint[]>>;
}

export const ANOMALY_MEASUREMENT_META: Record<
  AnomalyMeasurementKey,
  { label: string; unit: string; category: AnomalyCategory }
> = {
  dischargeCapacity: { label: 'Discharge Capacity', unit: 'Ah', category: 'Capacity' },
  temperature: { label: 'Temperature', unit: '°C', category: 'Temperature' },
  voltage: { label: 'Voltage', unit: 'V', category: 'Voltage & Current' },
  current: { label: 'Current', unit: 'A', category: 'Voltage & Current' },
  internalResistance: { label: 'Internal Resistance', unit: 'Ω', category: 'Internal Resistance' },
  dischargeDuration: { label: 'Discharge Duration', unit: 's', category: 'Discharge Duration' },
};

export const DEFAULT_ANOMALY_SETTINGS: AnomalyDetectionSettings = {
  statisticalMethod: 'z-score',
  zScoreThreshold: 2.5,
  iqrMultiplier: 1.5,
  selectedMeasurements: [
    'dischargeCapacity',
    'temperature',
    'voltage',
    'current',
    'internalResistance',
    'dischargeDuration',
  ],
  enabledRules: {
    statisticalOutliers: true,
    suddenCapacityDrop: true,
    unusualTempIncrease: true,
    suddenResistanceIncrease: true,
    unexpectedVoltageVariation: true,
    abnormalDurationChange: true,
  },
  trendThresholds: {
    capacityDropPct: 5.0,
    tempIncreaseC: 5.0,
    resistanceIncreasePct: 10.0,
    voltageDeltaV: 0.25,
    durationChangePct: 15.0,
  },
};
