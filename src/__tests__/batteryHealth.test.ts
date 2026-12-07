import { describe, it, expect } from 'vitest';
import {
  calculateAbsoluteCapacityLoss,
  calculateAverageDegradationRate,
  calculateCapacityFade,
  calculateCapacityRetention,
  calculateSoh,
} from '../services/batteryHealthService';
import { analyzeBatteryDegradation, buildBatteryComparison } from '../services/degradationService';
import { parseCsvText } from '../services/csvParser';
import { createEmptyColumnMapping } from '../types/dataset';

describe('CellSense Task 003 — Battery Health & Degradation Calculations', () => {
  it('calculates SOH, capacity retention, capacity fade, and absolute capacity loss accurately', () => {
    // Known values: Ref = 2.0 Ah, Current = 1.6 Ah => SOH = 80%, Retention = 80%, Fade = 20%, Loss = 0.4 Ah
    const soh = calculateSoh(1.6, 2.0);
    const retention = calculateCapacityRetention(1.6, 2.0);
    const fade = calculateCapacityFade(retention);
    const loss = calculateAbsoluteCapacityLoss(2.0, 1.6);

    expect(soh).toBeCloseTo(80.0, 6);
    expect(retention).toBeCloseTo(80.0, 6);
    expect(fade).toBeCloseTo(20.0, 6);
    expect(loss).toBeCloseTo(0.4, 6);
  });

  it('handles zero or negative reference capacity safely by returning null', () => {
    expect(calculateSoh(1.8, 0)).toBeNull();
    expect(calculateSoh(1.8, -2.0)).toBeNull();
    expect(calculateAbsoluteCapacityLoss(0, 1.8)).toBeNull();
  });

  it('rejects negative measured capacity in health formulas', () => {
    expect(calculateSoh(-0.5, 2.0)).toBeNull();
    expect(calculateAbsoluteCapacityLoss(2.0, -0.5)).toBeNull();
  });

  it('calculates average degradation rate across irregular/missing cycles accurately', () => {
    // Cycle 1: 2.0 Ah, Cycle 11: 1.8 Ah => span = 10 cycles => 0.02 Ah/cycle, 1.0 %/cycle (ref=2.0)
    const rate = calculateAverageDegradationRate(2.0, 1.8, 1, 11, 2.0);
    expect(rate.ahPerCycle).toBeCloseTo(0.02, 6);
    expect(rate.percentPerCycle).toBeCloseTo(1.0, 6);
  });

  it('isolates multiple battery IDs with independent reference capacities', () => {
    const csv = [
      'battery_id,cycle,capacity,temp,res',
      'B0005,1,2.00,24.0,0.040',
      'B0005,2,1.90,24.5,0.042',
      'B0006,1,1.50,26.0,0.050',
      'B0006,2,1.20,27.0,0.055',
    ].join('\n');
    const { dataset } = parseCsvText(csv, 'multi.csv', 200);
    const mapping = {
      ...createEmptyColumnMapping(),
      batteryId: 'battery_id',
      cycleNumber: 'cycle',
      dischargeCapacity: 'capacity',
      temperature: 'temp',
      internalResistance: 'res',
    };

    const comparison = buildBatteryComparison(dataset!, mapping, 'first-valid-measured', {});
    expect(comparison).toHaveLength(2);
    expect(comparison[0].batteryId).toBe('B0005');
    expect(comparison[0].referenceCapacityAh).toBeCloseTo(2.0, 6);
    expect(comparison[0].latestSohPercent).toBeCloseTo(95.0, 6);

    expect(comparison[1].batteryId).toBe('B0006');
    expect(comparison[1].referenceCapacityAh).toBeCloseTo(1.5, 6);
    expect(comparison[1].latestSohPercent).toBeCloseTo(80.0, 6);
  });

  it('handles missing measurements, negative capacity, duplicate cycles, and multiple measurements per cycle without deleting raw records', () => {
    const csv = [
      'cycle,capacity',
      '1,2.00',
      '1,1.96',
      '2,',
      '3,-0.10',
      '5,1.80',
    ].join('\n');
    const { dataset } = parseCsvText(csv, 'edge.csv', 100);
    const mapping = {
      ...createEmptyColumnMapping(),
      cycleNumber: 'cycle',
      dischargeCapacity: 'capacity',
    };

    const res = analyzeBatteryDegradation(dataset!, mapping, {
      selectedBatteryId: 'Single Battery Series (Assumed)',
      referenceMode: 'first-valid-measured',
      userNominalCapacityAh: null,
      cycleRangeMin: null,
      cycleRangeMax: null,
    });

    // Original rows preserved intact
    expect(dataset?.rowCount).toBe(5);
    // Cycle 1 aggregated by mean: (2.00 + 1.96)/2 = 1.98 Ah; Cycle 5 = 1.80 Ah
    expect(res.validCycleCount).toBe(2);
    expect(res.cycleSeries[0].measuredCapacityAh).toBeCloseTo(1.98, 6);
    expect(res.cycleSeries[0].measurementCount).toBe(2);
    expect(res.cycleSeries[1].cycle).toBe(5);
    expect(res.cycleSeries[1].sohPercent).toBeCloseTo((1.8 / 1.98) * 100, 5);
    // Average degradation rate over cycle 1 -> 5 (span 4): (1.98 - 1.80)/4 = 0.045 Ah/cycle
    expect(res.averageDegradationRateAhPerCycle).toBeCloseTo(0.045, 6);

    const codes = res.warnings.map((w) => w.code);
    expect(codes).toContain('MULTIPLE_MEASUREMENTS_PER_CYCLE');
    expect(codes).toContain('MISSING_CAPACITY');
    expect(codes).toContain('NEGATIVE_CAPACITY');
    expect(codes).toContain('IRREGULAR_CYCLES');
  });
});
