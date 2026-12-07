export type StandardFieldKey =
  | 'batteryId'
  | 'cycleNumber'
  | 'dischargeCapacity'
  | 'chargeCapacity'
  | 'temperature'
  | 'voltage'
  | 'current'
  | 'internalResistance'
  | 'dischargeDuration';

export type ColumnMapping = Record<StandardFieldKey, string | null>;

export interface StandardFieldDefinition {
  key: StandardFieldKey;
  label: string;
  unit: string;
  coreAnalysis: boolean;
  nasaExamples: string;
}

export interface ColumnProfile {
  name: string;
  isNumeric: boolean;
  numericCount: number;
  nonNumericCount: number;
  missingCount: number;
  totalCount: number;
}

export interface ParsedDataset {
  fileName: string;
  fileSizeBytes: number;
  uploadedAt: string;
  headers: string[];
  rawRows: Record<string, string>[];
  rowCount: number;
  columnCount: number;
  duplicateRowCount: number;
  totalMissingCells: number;
  columnProfiles: ColumnProfile[];
  parseWarnings: string[];
}

export interface ValidationIssue {
  id: string;
  severity: 'error' | 'warning';
  code: string;
  title: string;
  detail: string;
}

export interface ValidationCheckItem {
  label: string;
  status: 'pass' | 'warn' | 'fail';
  detail: string;
}

export interface DatasetValidationReport {
  isReadable: boolean;
  isUsable: boolean;
  hasNumericColumns: boolean;
  hasCycleNumber: boolean;
  hasDischargeCapacity: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  checks: ValidationCheckItem[];
}

export interface NumericColumnStats {
  columnName: string;
  count: number;
  missingCount: number;
  min: number | null;
  max: number | null;
  mean: number | null;
  median: number | null;
  stdDev: number | null;
}

export interface ChartPoint {
  cycle: number;
  value: number;
}

export const STANDARD_FIELDS: StandardFieldDefinition[] = [
  { key: 'batteryId', label: 'Battery ID', unit: 'Text / ID', coreAnalysis: false, nasaExamples: 'battery_id, cell_id, B0005' },
  { key: 'cycleNumber', label: 'Cycle Number', unit: 'Cycles', coreAnalysis: true, nasaExamples: 'cycle, cycle_number, cycle_index' },
  { key: 'dischargeCapacity', label: 'Discharge Capacity', unit: 'Ah', coreAnalysis: true, nasaExamples: 'capacity, discharge_capacity_ah, q_discharge' },
  { key: 'chargeCapacity', label: 'Charge Capacity', unit: 'Ah', coreAnalysis: false, nasaExamples: 'charge_capacity, charge_capacity_ah' },
  { key: 'temperature', label: 'Temperature', unit: '°C', coreAnalysis: false, nasaExamples: 'temperature, temp_c, temperature_measured' },
  { key: 'voltage', label: 'Voltage', unit: 'V', coreAnalysis: false, nasaExamples: 'voltage, voltage_measured, terminal_voltage' },
  { key: 'current', label: 'Current', unit: 'A', coreAnalysis: false, nasaExamples: 'current, current_measured, discharge_current' },
  { key: 'internalResistance', label: 'Internal Resistance', unit: 'Ω / mΩ', coreAnalysis: false, nasaExamples: 're, rct, internal_resistance, ir_ohm' },
  { key: 'dischargeDuration', label: 'Discharge Duration', unit: 's / min', coreAnalysis: false, nasaExamples: 'time, discharge_time, duration_s' },
];

export function createEmptyColumnMapping(): ColumnMapping {
  return {
    batteryId: null,
    cycleNumber: null,
    dischargeCapacity: null,
    chargeCapacity: null,
    temperature: null,
    voltage: null,
    current: null,
    internalResistance: null,
    dischargeDuration: null,
  };
}
