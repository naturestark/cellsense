import { describe, it, expect } from 'vitest';
import {
  calculateAvailableDcEnergy,
  calculateSohAdjustedEnergy,
  calculateTotalNominalEnergy,
  calculateUsableAcEnergy,
} from '../services/simulation/batteryEnergyService';
import { calculateTotalLoadKw } from '../services/simulation/loadCalculator';
import { calculateRuntimeFromEnergy, runUpsSimulation } from '../services/simulation/runtimeCalculator';
import { buildQuickScenarios, buildSohImpactSeries } from '../services/simulation/scenarioService';
import { DEFAULT_SIMULATION_CONFIG } from '../types/simulation';

describe('CellSense Task 005 — Data Centre UPS & Battery Pack Simulator', () => {
  it('calculates nominal, SOH-adjusted, available DC, and usable AC energy accurately', () => {
    // 10 packs * 10 kWh = 100 kWh nominal
    const nom = calculateTotalNominalEnergy(10, 10);
    expect(nom).toBe(100);

    // 90% SOH => 90 kWh
    const sohAdj = calculateSohAdjustedEnergy(nom, 90);
    expect(sohAdj).toBeCloseTo(90, 6);

    // SOC 80%, Min SOC 20% => 90 * (60/100) = 54 kWh DC
    const availDc = calculateAvailableDcEnergy(sohAdj, 80, 20);
    expect(availDc).toBeCloseTo(54, 6);

    // 90% UPS efficiency => 48.6 kWh before margin; 10% reserve margin => 43.74 kWh usable AC
    const ac = calculateUsableAcEnergy(availDc, 90, 10);
    expect(ac.beforeMarginKwh).toBeCloseTo(48.6, 6);
    expect(ac.afterMarginKwh).toBeCloseTo(43.74, 6);
  });

  it('returns zero available energy when current SOC is equal to or below minimum SOC', () => {
    expect(calculateAvailableDcEnergy(100, 20, 20)).toBe(0);
    expect(calculateAvailableDcEnergy(100, 10, 20)).toBe(0);
  });

  it('calculates total electrical load and runtime in hours and minutes', () => {
    const totalLoad = calculateTotalLoadKw({
      serverKw: 20,
      storageKw: 5,
      networkingKw: 3,
      coolingKw: 10,
      otherKw: 2,
    });
    expect(totalLoad).toBe(40);

    const rt = calculateRuntimeFromEnergy(20, totalLoad);
    expect(rt.runtimeHours).toBeCloseTo(0.5, 6);
    expect(rt.runtimeMinutes).toBeCloseTo(30, 6);
  });

  it('handles zero electrical load safely without divide-by-zero', () => {
    const rt = calculateRuntimeFromEnergy(50, 0);
    expect(rt.runtimeHours).toBeNull();
    expect(rt.runtimeMinutes).toBeNull();
  });

  it('rejects invalid simulation inputs cleanly', () => {
    const bad = {
      ...DEFAULT_SIMULATION_CONFIG,
      battery: { ...DEFAULT_SIMULATION_CONFIG.battery, packCount: 0, socPercent: 120 },
      ups: { ...DEFAULT_SIMULATION_CONFIG.ups, efficiencyPercent: 0 },
    };
    const res = runUpsSimulation(bad);
    expect(res.validation.isValid).toBe(false);
    expect(res.validation.fieldErrors.packCount).toBeDefined();
    expect(res.validation.fieldErrors.socPercent).toBeDefined();
    expect(res.validation.fieldErrors.efficiencyPercent).toBeDefined();
  });

  it('generates consistent multi-pack scenarios and SOH impact curves', () => {
    const scenarios = buildQuickScenarios(DEFAULT_SIMULATION_CONFIG);
    expect(scenarios).toHaveLength(5);
    const normal = scenarios.find((s) => s.id === 'sc-normal')!;
    const morePacks = scenarios.find((s) => s.id === 'sc-more-packs')!;
    expect(morePacks.result.runtimeMinutes!).toBeGreaterThan(normal.result.runtimeMinutes!);

    const sohCurve = buildSohImpactSeries(DEFAULT_SIMULATION_CONFIG);
    expect(sohCurve).toHaveLength(5);
    expect(sohCurve[0].runtimeMinutes).toBeGreaterThan(sohCurve[4].runtimeMinutes);
  });
});
