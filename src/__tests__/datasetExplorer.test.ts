import { describe, it, expect } from 'vitest';
import { parseCsvText, validateCsvFileMetadata } from '../services/csvParser';
import { validateBatteryDataset } from '../services/datasetValidator';
import { computeNumericStatistics, extractCycleSeries } from '../services/statisticsService';
import { createEmptyColumnMapping } from '../types/dataset';

const SAMPLE_NASA_CSV = [
  'battery_id,cycle,discharge_capacity_ah,temperature_c,voltage_v,internal_resistance_ohm',
  'B0005,1,1.856,24.1,3.62,0.045',
  'B0005,2,1.842,24.5,3.60,0.046',
  'B0005,3,1.830,25.0,3.58,0.048',
  'B0005,4,1.815,25.4,3.55,0.050',
].join('\n');

describe('CellSense Task 002 — CSV Parsing, Validation, Mapping & Statistics', () => {
  it('parses a valid battery CSV file and preserves original raw values', () => {
    const { dataset, error } = parseCsvText(SAMPLE_NASA_CSV, 'nasa_b0005.csv', 512);
    expect(error).toBeNull();
    expect(dataset).not.toBeNull();
    expect(dataset?.fileName).toBe('nasa_b0005.csv');
    expect(dataset?.rowCount).toBe(4);
    expect(dataset?.columnCount).toBe(6);
    expect(dataset?.rawRows[0].battery_id).toBe('B0005');
    expect(dataset?.rawRows[0].discharge_capacity_ah).toBe('1.856');
  });

  it('rejects empty CSV files and header-only CSV files', () => {
    const empty = parseCsvText('   \n  ', 'empty.csv', 0);
    expect(empty.dataset).toBeNull();
    expect(empty.error).toMatch(/no readable rows/i);

    const headerOnly = parseCsvText('cycle,capacity\n', 'header_only.csv', 16);
    expect(headerOnly.dataset).toBeNull();
    expect(headerOnly.error).toMatch(/zero measurement rows/i);
  });

  it('rejects malformed CSV quoting and MATLAB .mat files explicitly', () => {
    const malformed = parseCsvText('cycle,capacity\n1,"1.85', 'broken.csv', 32);
    expect(malformed.dataset).toBeNull();
    expect(malformed.error).toMatch(/Malformed CSV/i);

    const matError = validateCsvFileMetadata({ name: 'B0005.mat', size: 1024, type: '' });
    expect(matError).toMatch(/MATLAB \(\.mat\) files are not directly supported/i);
  });

  it('detects missing values without fabricating replacements', () => {
    const csv = 'cycle,capacity,temp\n1,1.85,24.0\n2,,24.5\n3,N/A,25.1';
    const { dataset } = parseCsvText(csv, 'missing.csv', 120);
    expect(dataset?.totalMissingCells).toBe(2);
    expect(dataset?.rawRows[1].capacity).toBe('');
    expect(dataset?.rawRows[2].capacity).toBe('N/A');
  });

  it('accurately separates numeric and non-numeric columns', () => {
    const { dataset } = parseCsvText(SAMPLE_NASA_CSV, 'nasa_b0005.csv', 512);
    const profiles = Object.fromEntries(
      (dataset?.columnProfiles ?? []).map((p) => [p.name, p.isNumeric])
    );
    expect(profiles.battery_id).toBe(false);
    expect(profiles.cycle).toBe(true);
    expect(profiles.discharge_capacity_ah).toBe(true);
    expect(profiles.temperature_c).toBe(true);
  });

  it('supports manual column mapping without silently guessing and extracts chart series only when mapped', () => {
    const { dataset } = parseCsvText(SAMPLE_NASA_CSV, 'nasa_b0005.csv', 512);
    const emptyMap = createEmptyColumnMapping();
    expect(Object.values(emptyMap).every((v) => v === null)).toBe(true);
    expect(extractCycleSeries(dataset!, emptyMap, 'dischargeCapacity')).toHaveLength(0);

    const mapped = {
      ...emptyMap,
      cycleNumber: 'cycle',
      dischargeCapacity: 'discharge_capacity_ah',
    };
    const series = extractCycleSeries(dataset!, mapped, 'dischargeCapacity');
    expect(series).toHaveLength(4);
    expect(series[0]).toEqual({ cycle: 1, value: 1.856 });
  });

  it('computes accurate count, missing, min, max, mean, median, and sample std dev for numeric columns only', () => {
    const csv = 'cell_id,val\nA,2\nA,4\nA,4\nA,4\nA,5\nA,5\nA,7\nA,9\nA,';
    const { dataset } = parseCsvText(csv, 'stats.csv', 100);
    const stats = computeNumericStatistics(dataset!);
    expect(stats).toHaveLength(1);
    expect(stats[0].columnName).toBe('val');
    expect(stats[0].count).toBe(8);
    expect(stats[0].missingCount).toBe(1);
    expect(stats[0].min).toBe(2);
    expect(stats[0].max).toBe(9);
    expect(stats[0].mean).toBeCloseTo(5.0, 6);
    expect(stats[0].median).toBeCloseTo(4.5, 6);
    // Sample std dev of [2,4,4,4,5,5,7,9] = sqrt(32/7) ~= 2.1380899
    expect(stats[0].stdDev).toBeCloseTo(Math.sqrt(32 / 7), 6);
  });

  it('detects exact duplicate rows while preserving them intact', () => {
    const csv = 'cycle,capacity\n1,1.85\n2,1.84\n2,1.84\n3,1.83';
    const { dataset } = parseCsvText(csv, 'dups.csv', 64);
    expect(dataset?.duplicateRowCount).toBe(1);
    expect(dataset?.rowCount).toBe(4);
  });

  it('validates datasets separating errors from warnings and flags negative values without deleting them', () => {
    const csv = 'cycle,capacity,temp\n1,1.85,25\n2,-0.2,120\n3,1.80,26';
    const { dataset } = parseCsvText(csv, 'suspect.csv', 90);
    const mapping = {
      ...createEmptyColumnMapping(),
      cycleNumber: 'cycle',
      dischargeCapacity: 'capacity',
      temperature: 'temp',
    };
    const report = validateBatteryDataset(dataset!, mapping);
    expect(report.isReadable).toBe(true);
    expect(report.isUsable).toBe(true);
    expect(report.errors).toHaveLength(0);
    expect(report.warnings.some((w) => w.code === 'IMPLAUSIBLE_VALUES')).toBe(true);
    // Original suspicious row must still be preserved
    expect(dataset?.rawRows[1].capacity).toBe('-0.2');
  });
});
