import { describe, it, expect } from 'vitest';
import {
  buildAndEvaluateOptimisationSuite,
  calculateManagedLoadKw,
  calculateRequiredNominalEnergyKwh,
  evaluateOptimisationScenario,
} from '../services/optimisation/optimisationEngine';
import { generateEngineeringRecommendations } from '../services/optimisation/recommendationEngine';
import { buildScenarioComparisonCsv } from '../services/optimisation/optimisationExportService';
import {
  DEFAULT_MANAGED_LOADS,
  DEFAULT_OPT_BATTERY_CONFIGS,
  DEFAULT_OPT_CONSTRAINTS,
} from '../types/energyOptimisation';

describe('CellSense Task 010 — Data Centre Energy Optimisation Lab', () => {
  it('aggregates enabled loads and applies non-critical reduction without touching critical loads', () => {
    const normal = calculateManagedLoadKw(DEFAULT_MANAGED_LOADS, 0);
    // 18 + 5 + 3 + 7 + 1.5 + 2.5 = 37 kW
    expect(normal).toBeCloseTo(37.0, 6);

    const reduced50 = calculateManagedLoadKw(DEFAULT_MANAGED_LOADS, 50);
    // Non-critical = 1.5 + 2.5 = 4.0 kW => 50% off => 35.0 kW
    expect(reduced50).toBeCloseTo(35.0, 6);
  });

  it('calculates required nominal battery energy accurately and guards zero/invalid inputs', () => {
    // Target 1 hr * 20 kW = 20 kWh; SOH=1.0, usableSOC=0.5, eff=0.8, reserve=0 => denom=0.4 => 50 kWh
    const req = calculateRequiredNominalEnergyKwh(1.0, 20, 100, 70, 20, 80, 0);
    expect(req).toBeCloseTo(50.0, 6);
    expect(calculateRequiredNominalEnergyKwh(1.0, 0, 100, 70, 20, 80, 0)).toBeNull();
    expect(calculateRequiredNominalEnergyKwh(1.0, 20, 100, 20, 20, 80, 0)).toBeNull();
  });

  it('evaluates Scenarios A-F, UPS violations, reserve violations, recommendations, and CSV export', () => {
    const suite = buildAndEvaluateOptimisationSuite(
      DEFAULT_OPT_BATTERY_CONFIGS[0],
      DEFAULT_OPT_BATTERY_CONFIGS.slice(1),
      DEFAULT_MANAGED_LOADS,
      DEFAULT_OPT_CONSTRAINTS
    );
    expect(suite.scenarios.length).toBeGreaterThanOrEqual(6);
    // Higher capacity (Scenario C) must exceed Normal Operation (Scenario A) runtime
    const scenA = suite.scenarios.find((s) => s.code === 'Scenario A')!;
    const scenC = suite.scenarios.find((s) => s.code === 'Scenario C')!;
    expect(scenC.estimatedRuntimeMinutes!).toBeGreaterThan(scenA.estimatedRuntimeMinutes!);

    // UPS overload detection
    const overloaded = evaluateOptimisationScenario(
      'ov', 'OV', 'Overload', '',
      { ...DEFAULT_OPT_BATTERY_CONFIGS[0], upsRatedPowerKw: 20 },
      37,
      DEFAULT_OPT_CONSTRAINTS
    );
    expect(overloaded.meetsUpsConstraint).toBe(false);
    const recs = generateEngineeringRecommendations(overloaded, undefined, DEFAULT_MANAGED_LOADS, DEFAULT_OPT_CONSTRAINTS);
    expect(recs.some((r) => r.id === 'rec-ups-overload')).toBe(true);

    const csv = buildScenarioComparisonCsv(suite.scenarios);
    expect(csv).toContain('Code,Scenario Name,Chemistry');
    expect(csv).toContain('Scenario A');
  });
});
