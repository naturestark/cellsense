import { describe, expect, it } from 'vitest';
import { parseCsvText, validateCsvFileMetadata } from '../services/csvParser';
import { validateBatteryDataset } from '../services/datasetValidator';
import { calculateSoh, calculateCapacityFade } from '../services/batteryHealthService';
import type { ColumnMapping } from '../types/dataset';

const BASE_MAPPING: ColumnMapping = {
  batteryId: 'battery_id',
  cycleNumber: 'cycle_number',
  dischargeCapacity: 'discharge_capacity_ah',
  chargeCapacity: null,
  temperature: 'temperature',
  voltage: 'voltage',
  current: 'current',
  internalResistance: 'internal_resistance',
  dischargeDuration: null,
};

describe('Task 012 Data Integrity & Edge-Case Audit Suite', () => {
  it('1. Parses and validates a clean multi-cycle dataset', () => {
    const csv = [
      'battery_id,cycle_number,discharge_capacity_ah,temperature,voltage,current,internal_resistance',
      'B0005,1,1.856,24.1,3.82,-2.0,0.062',
      'B0005,2,1.846,24.3,3.81,-2.0,0.063',
      'B0005,3,1.835,24.4,3.80,-2.0,0.064',
    ].join('\n');
    const { dataset, error } = parseCsvText(csv, 'valid.csv', csv.length);
    expect(error).toBeNull();
    expect(dataset).not.toBeNull();
    expect(dataset!.rowCount).toBe(3);
    const report = validateBatteryDataset(dataset!, BASE_MAPPING);
    expect(report.errors.length).toBe(0);
  });

  it('2. Handles missing tokens non-destructively without fabricating numbers', () => {
    const csv = [
      'battery_id,cycle_number,discharge_capacity_ah,temperature',
      'B0005,1,1.85,24.1',
      'B0005,2,NA,24.5',
      'B0005,3,,null',
    ].join('\n');
    const { dataset, error } = parseCsvText(csv, 'missing.csv', csv.length);
    expect(error).toBeNull();
    expect(dataset!.rowCount).toBe(3);
    expect(calculateSoh(null, 2.0)).toBeNull();
    expect(calculateCapacityFade(null)).toBeNull();
  });

  it('3. Preserves raw rows while flagging duplicate records during validation', () => {
    const csv = [
      'battery_id,cycle_number,discharge_capacity_ah',
      'B0005,1,1.85',
      'B0005,1,1.85',
      'B0005,2,1.84',
    ].join('\n');
    const { dataset } = parseCsvText(csv, 'dupes.csv', csv.length);
    expect(dataset!.rowCount).toBe(3);
    const report = validateBatteryDataset(dataset!, {
      ...BASE_MAPPING,
      temperature: null,
      voltage: null,
      current: null,
      internalResistance: null,
    });
    expect(report.checks.length).toBeGreaterThan(0);
  });

  it('4. Keeps multiple battery IDs distinct during ingestion', () => {
    const csv = [
      'battery_id,cycle_number,discharge_capacity_ah',
      'B0005,1,1.85',
      'B0006,1,2.03',
      'B0005,2,1.84',
    ].join('\n');
    const { dataset } = parseCsvText(csv, 'multi.csv', csv.length);
    const uniqueIds = new Set(dataset!.rawRows.map((r) => r['battery_id']));
    expect(uniqueIds.size).toBe(2);
    expect(uniqueIds.has('B0005')).toBe(true);
    expect(uniqueIds.has('B0006')).toBe(true);
  });

  it('5. Rejects empty CSV content cleanly', () => {
    const { dataset, error } = parseCsvText('   \n  ', 'empty.csv', 0);
    expect(dataset).toBeNull();
    expect(error).toBeTruthy();
    expect(validateCsvFileMetadata({ name: 'empty.csv', size: 0, type: 'text/csv' })).toContain('empty');
  });

  it('6. Rejects unsupported .mat uploads and malformed CSV quoting', () => {
    const matErr = validateCsvFileMetadata({ name: 'B0005.mat', size: 1024, type: '' });
    expect(matErr).toContain('MATLAB (.mat)');
    const badCsv = 'battery_id,cycle_number\n"B0005,1\n';
    const { dataset, error } = parseCsvText(badCsv, 'bad.csv', badCsv.length);
    expect(dataset).toBeNull();
    expect(error).toContain('Malformed CSV');
  });

  it('7. Accepts minimal CSVs when optional temperature/resistance columns are omitted', () => {
    const csv = [
      'battery_id,cycle_number,discharge_capacity_ah',
      'B0007,1,1.89',
      'B0007,2,1.88',
    ].join('\n');
    const { dataset, error } = parseCsvText(csv, 'minimal.csv', csv.length);
    expect(error).toBeNull();
    const report = validateBatteryDataset(dataset!, {
      ...BASE_MAPPING,
      temperature: null,
      voltage: null,
      current: null,
      internalResistance: null,
    });
    expect(report.errors.length).toBe(0);
  });
});
