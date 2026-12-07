import type {
  EvaluatedScenario,
  ManagedLoadItem,
  OptimisationBatteryConfig,
  OptimisationConstraints,
  OptimisationSuiteSummary,
} from '../../types/energyOptimisation';
import {
  calculateAvailableDcEnergy,
  calculateSohAdjustedEnergy,
  calculateTotalNominalEnergy,
  calculateUsableAcEnergy,
} from '../simulation/batteryEnergyService';
import { calculateUpsUtilizationPercent } from '../simulation/loadCalculator';
import { calculateRuntimeFromEnergy } from '../simulation/runtimeCalculator';

export function calculateManagedLoadKw(
  loads: ManagedLoadItem[],
  nonCriticalReductionPct = 0
): number {
  const red = Math.max(0, Math.min(100, nonCriticalReductionPct)) / 100;
  return loads.reduce((sum, item) => {
    if (!item.enabled || !Number.isFinite(item.kw) || item.kw <= 0) return sum;
    const effective = item.isNonCritical ? item.kw * (1 - red) : item.kw;
    return sum + effective;
  }, 0);
}

/**
 * Required Nominal Battery Energy (kWh) for a target runtime (hours):
 * Required Nominal Energy = (Target Runtime * Total Load) / (SOH_frac * Usable_SOC_frac * UPS_eff_frac * (1 - Reserve_frac))
 * When reservePercent = 0, simplifies identically to:
 * (Target Runtime * Total Load) / (SOH_frac * Usable_SOC_frac * UPS_eff_frac)
 */
export function calculateRequiredNominalEnergyKwh(
  targetRuntimeHours: number,
  totalLoadKw: number,
  sohPercent: number,
  socPercent: number,
  minSocPercent: number,
  upsEfficiencyPercent: number,
  reserveEnergyPercent = 0
): number | null {
  if (
    !Number.isFinite(targetRuntimeHours) ||
    !Number.isFinite(totalLoadKw) ||
    targetRuntimeHours <= 0 ||
    totalLoadKw <= 0
  ) {
    return null;
  }
  const sohFrac = sohPercent / 100;
  const usableSocFrac = Math.max(0, socPercent - minSocPercent) / 100;
  const effFrac = upsEfficiencyPercent / 100;
  const reserveKeepFrac = Math.max(0, 1 - Math.max(0, reserveEnergyPercent) / 100);
  const denom = sohFrac * usableSocFrac * effFrac * reserveKeepFrac;
  if (denom <= 1e-12 || !Number.isFinite(denom)) return null;
  return (targetRuntimeHours * totalLoadKw) / denom;
}

export function evaluateOptimisationScenario(
  id: string,
  code: string,
  name: string,
  description: string,
  config: OptimisationBatteryConfig,
  totalLoadKw: number,
  constraints: OptimisationConstraints
): EvaluatedScenario {
  const validationErrors: string[] = [];
  if (!Number.isFinite(config.packCount) || config.packCount <= 0) validationErrors.push('Pack count must be > 0.');
  if (!Number.isFinite(config.nominalEnergyPerPackKwh) || config.nominalEnergyPerPackKwh <= 0)
    validationErrors.push('Energy per pack must be > 0 kWh.');
  if (!Number.isFinite(config.socPercent) || config.socPercent < 0 || config.socPercent > 100)
    validationErrors.push('SOC must be 0–100%.');
  if (!Number.isFinite(config.sohPercent) || config.sohPercent <= 0 || config.sohPercent > 100)
    validationErrors.push('SOH must be >0–100%.');
  if (!Number.isFinite(config.minSocPercent) || config.minSocPercent < 0 || config.minSocPercent > 100)
    validationErrors.push('Min SOC must be 0–100%.');
  if (!Number.isFinite(config.upsEfficiencyPercent) || config.upsEfficiencyPercent <= 0 || config.upsEfficiencyPercent > 100)
    validationErrors.push('UPS efficiency must be >0–100%.');
  if (!Number.isFinite(config.upsRatedPowerKw) || config.upsRatedPowerKw <= 0)
    validationErrors.push('UPS rated power must be > 0 kW.');
  if (!Number.isFinite(config.reserveEnergyPercent) || config.reserveEnergyPercent < 0 || config.reserveEnergyPercent >= 100)
    validationErrors.push('Reserve energy must be 0–99%.');

  const isValid = validationErrors.length === 0;
  if (!isValid) {
    return {
      id,
      code,
      name,
      description,
      config,
      totalLoadKw,
      totalNominalEnergyKwh: 0,
      sohAdjustedEnergyKwh: 0,
      availableDcEnergyKwh: 0,
      usableAcEnergyBeforeReserveKwh: 0,
      usableAcEnergyKwh: 0,
      reserveEnergyKwh: 0,
      estimatedRuntimeHours: null,
      estimatedRuntimeMinutes: null,
      upsLoadPercent: null,
      requiredNominalEnergyKwh: null,
      nominalEnergyShortfallKwh: null,
      meetsRuntimeTarget: false,
      meetsUpsConstraint: false,
      meetsReserveConstraint: false,
      meetsAllConstraints: false,
      isValid: false,
      validationErrors,
    };
  }

  const totalNominalEnergyKwh = calculateTotalNominalEnergy(config.packCount, config.nominalEnergyPerPackKwh);
  const sohAdjustedEnergyKwh = calculateSohAdjustedEnergy(totalNominalEnergyKwh, config.sohPercent);
  const availableDcEnergyKwh = calculateAvailableDcEnergy(sohAdjustedEnergyKwh, config.socPercent, config.minSocPercent);
  const { beforeMarginKwh, afterMarginKwh } = calculateUsableAcEnergy(
    availableDcEnergyKwh,
    config.upsEfficiencyPercent,
    config.reserveEnergyPercent
  );
  const reserveEnergyKwh = Math.max(0, beforeMarginKwh - afterMarginKwh);
  const { runtimeHours, runtimeMinutes } = calculateRuntimeFromEnergy(afterMarginKwh, totalLoadKw);
  const upsLoadPercent = calculateUpsUtilizationPercent(totalLoadKw, config.upsRatedPowerKw);

  const requiredNominalEnergyKwh = calculateRequiredNominalEnergyKwh(
    constraints.targetRuntimeMinutes / 60,
    totalLoadKw,
    config.sohPercent,
    config.socPercent,
    config.minSocPercent,
    config.upsEfficiencyPercent,
    config.reserveEnergyPercent
  );
  const nominalEnergyShortfallKwh =
    requiredNominalEnergyKwh !== null ? Math.max(0, requiredNominalEnergyKwh - totalNominalEnergyKwh) : null;

  const meetsRuntimeTarget =
    runtimeMinutes !== null && runtimeMinutes >= constraints.targetRuntimeMinutes;
  const meetsUpsConstraint = upsLoadPercent !== null && upsLoadPercent <= 100;
  const meetsReserveConstraint = config.reserveEnergyPercent >= constraints.requiredReservePercent;
  const meetsAllConstraints = meetsRuntimeTarget && meetsUpsConstraint && meetsReserveConstraint;

  return {
    id,
    code,
    name,
    description,
    config,
    totalLoadKw,
    totalNominalEnergyKwh,
    sohAdjustedEnergyKwh,
    availableDcEnergyKwh,
    usableAcEnergyBeforeReserveKwh: beforeMarginKwh,
    usableAcEnergyKwh: afterMarginKwh,
    reserveEnergyKwh,
    estimatedRuntimeHours: runtimeHours,
    estimatedRuntimeMinutes: runtimeMinutes,
    upsLoadPercent,
    requiredNominalEnergyKwh,
    nominalEnergyShortfallKwh,
    meetsRuntimeTarget,
    meetsUpsConstraint,
    meetsReserveConstraint,
    meetsAllConstraints,
    isValid: true,
    validationErrors: [],
  };
}

export function buildAndEvaluateOptimisationSuite(
  baselineConfig: OptimisationBatteryConfig,
  customConfigs: OptimisationBatteryConfig[],
  loads: ManagedLoadItem[],
  constraints: OptimisationConstraints
): OptimisationSuiteSummary {
  const normalLoadKw = calculateManagedLoadKw(loads, 0);
  const reducedLoadKw = calculateManagedLoadKw(loads, constraints.nonCriticalReductionPct);

  const higherCapCfg: OptimisationBatteryConfig = {
    ...baselineConfig,
    id: 'scen-c-cfg',
    name: `${baselineConfig.name} (+50% Packs)`,
    packCount: Math.max(baselineConfig.packCount + 2, Math.round(baselineConfig.packCount * 1.5)),
  };

  const improvedEffCfg: OptimisationBatteryConfig = {
    ...baselineConfig,
    id: 'scen-d-cfg',
    name: `${baselineConfig.name} (${constraints.improvedUpsEfficiencyPct}% UPS Eff.)`,
    upsEfficiencyPercent: constraints.improvedUpsEfficiencyPct,
  };

  const degradedCfg: OptimisationBatteryConfig = {
    ...baselineConfig,
    id: 'scen-e-cfg',
    name: `${baselineConfig.name} (${constraints.degradedSohPct}% SOH)`,
    sohPercent: constraints.degradedSohPct,
  };

  const scenarios: EvaluatedScenario[] = [
    evaluateOptimisationScenario(
      'scenario-a',
      'Scenario A',
      'Normal Operation',
      'All enabled loads active at configured baseline battery & UPS parameters.',
      baselineConfig,
      normalLoadKw,
      constraints
    ),
    evaluateOptimisationScenario(
      'scenario-b',
      'Scenario B',
      `Reduced Non-Critical Load (−${constraints.nonCriticalReductionPct}%)`,
      'Reduces only user-selected non-critical loads; critical servers and cooling stay untouched.',
      baselineConfig,
      reducedLoadKw,
      constraints
    ),
    evaluateOptimisationScenario(
      'scenario-c',
      'Scenario C',
      'Higher Battery Capacity',
      `Expands pack count from ${baselineConfig.packCount} to ${higherCapCfg.packCount} packs.`,
      higherCapCfg,
      normalLoadKw,
      constraints
    ),
    evaluateOptimisationScenario(
      'scenario-d',
      'Scenario D',
      'Improved UPS Efficiency',
      `Evaluates user-entered UPS efficiency assumption (${constraints.improvedUpsEfficiencyPct}%).`,
      improvedEffCfg,
      normalLoadKw,
      constraints
    ),
    evaluateOptimisationScenario(
      'scenario-e',
      'Scenario E',
      'Degraded Battery Condition',
      `Evaluates impact of aged battery health at ${constraints.degradedSohPct}% SOH.`,
      degradedCfg,
      normalLoadKw,
      constraints
    ),
    ...customConfigs.map((cfg, idx) =>
      evaluateOptimisationScenario(
        `scenario-f-${cfg.id}`,
        idx === 0 ? 'Scenario F' : `Custom ${idx + 1}`,
        cfg.name,
        'User-defined custom battery & UPS configuration.',
        cfg,
        normalLoadKw,
        constraints
      )
    ),
  ];

  const validWithRuntime = scenarios.filter((s) => s.isValid && s.estimatedRuntimeMinutes !== null);
  const highestRuntimeScenario =
    validWithRuntime.length > 0
      ? [...validWithRuntime].sort((a, b) => (b.estimatedRuntimeMinutes ?? 0) - (a.estimatedRuntimeMinutes ?? 0))[0]
      : null;

  const validWithLoad = scenarios.filter((s) => s.isValid);
  const lowestLoadScenario =
    validWithLoad.length > 0
      ? [...validWithLoad].sort((a, b) => a.totalLoadKw - b.totalLoadKw)[0]
      : null;

  const passingAll = scenarios.filter((s) => s.meetsAllConstraints);
  const bestMeetingAllConstraints =
    passingAll.length > 0
      ? [...passingAll].sort((a, b) => (b.estimatedRuntimeMinutes ?? 0) - (a.estimatedRuntimeMinutes ?? 0))[0]
      : null;

  return {
    scenarios,
    highestRuntimeScenario,
    lowestLoadScenario,
    bestMeetingAllConstraints,
    failingUpsConstraint: scenarios.filter((s) => s.isValid && !s.meetsUpsConstraint),
    failingReserveConstraint: scenarios.filter((s) => s.isValid && !s.meetsReserveConstraint),
    scenariosMeetingTargetCount: scenarios.filter((s) => s.meetsRuntimeTarget).length,
  };
}
