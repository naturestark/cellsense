export type ReferenceCapacityMode = 'first-valid-measured' | 'user-nominal';

export interface BatteryAnalysisSettings {
  selectedBatteryId: string;
  referenceMode: ReferenceCapacityMode;
  userNominalCapacityAh: number | null;
  cycleRangeMin: number | null;
  cycleRangeMax: number | null;
}

export interface CycleDegradationPoint {
  cycle: number;
  measuredCapacityAh: number;
  measurementCount: number;
  sohPercent: number | null;
  capacityRetentionPercent: number | null;
  capacityFadePercent: number | null;
  absoluteCapacityLossAh: number | null;
  capacityChangeAh: number | null;
  percentChangeFromPrev: number | null;
  degradationRateFromPrevAhPerCycle: number | null;
  temperatureC: number | null;
  internalResistanceOhm: number | null;
}

export interface TemperatureSummary {
  available: boolean;
  sampleCount: number;
  meanC: number | null;
  minC: number | null;
  maxC: number | null;
  tempCapacityCorrelationR: number | null;
  pairedPointCount: number;
}

export interface ResistanceSummary {
  available: boolean;
  sampleCount: number;
  meanOhm: number | null;
  minOhm: number | null;
  maxOhm: number | null;
  firstCycleResistanceOhm: number | null;
  lastCycleResistanceOhm: number | null;
  resistanceChangeOhm: number | null;
  resistanceChangePercent: number | null;
}

export interface DataQualityWarning {
  id: string;
  code:
    | 'MISSING_CAPACITY'
    | 'NEGATIVE_CAPACITY'
    | 'INVALID_NUMERIC'
    | 'DUPLICATE_CYCLES'
    | 'MULTIPLE_MEASUREMENTS_PER_CYCLE'
    | 'IRREGULAR_CYCLES'
    | 'ZERO_OR_INVALID_REFERENCE'
    | 'ASSUMED_SINGLE_BATTERY'
    | 'MISSING_TEMPERATURE'
    | 'MISSING_RESISTANCE';
  title: string;
  detail: string;
}

export interface BatteryDegradationResult {
  batteryId: string;
  isAssumedSingleBattery: boolean;
  totalRawRowsForBattery: number;
  validCycleCount: number;
  minAvailableCycle: number | null;
  maxAvailableCycle: number | null;
  referenceCapacityAh: number | null;
  referenceSourceLabel: string;
  firstValidMeasuredCapacityAh: number | null;
  latestMeasuredCapacityAh: number | null;
  latestSohPercent: number | null;
  latestCapacityRetentionPercent: number | null;
  totalCapacityFadePercent: number | null;
  absoluteCapacityLossAh: number | null;
  averageDegradationRateAhPerCycle: number | null;
  averageDegradationRatePercentPerCycle: number | null;
  cycleSeries: CycleDegradationPoint[];
  temperatureSummary: TemperatureSummary;
  resistanceSummary: ResistanceSummary;
  warnings: DataQualityWarning[];
}

export interface BatteryComparisonRow {
  batteryId: string;
  validCycleCount: number;
  referenceCapacityAh: number | null;
  referenceSourceLabel: string;
  latestMeasuredCapacityAh: number | null;
  latestSohPercent: number | null;
  totalCapacityFadePercent: number | null;
  absoluteCapacityLossAh: number | null;
  averageDegradationRateAhPerCycle: number | null;
}
