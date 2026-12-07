import type { SimChemistry } from './simulation';

export type LoadCategoryKey =
  | 'cpuServer'
  | 'storage'
  | 'networking'
  | 'cooling'
  | 'lighting'
  | 'other';

export interface ManagedLoadItem {
  key: LoadCategoryKey;
  label: string;
  kw: number;
  enabled: boolean;
  isNonCritical: boolean;
}

export interface OptimisationBatteryConfig {
  id: string;
  name: string;
  chemistry: SimChemistry;
  packCount: number;
  nominalEnergyPerPackKwh: number;
  nominalVoltageV: number;
  ratedCapacityAh: number;
  socPercent: number;
  sohPercent: number;
  minSocPercent: number;
  upsEfficiencyPercent: number;
  upsRatedPowerKw: number;
  reserveEnergyPercent: number;
}

export interface OptimisationConstraints {
  targetRuntimeMinutes: number;
  requiredReservePercent: number;
  nonCriticalReductionPct: number;
  improvedUpsEfficiencyPct: number;
  degradedSohPct: number;
}

export interface EvaluatedScenario {
  id: string;
  code: string;
  name: string;
  description: string;
  config: OptimisationBatteryConfig;
  totalLoadKw: number;
  totalNominalEnergyKwh: number;
  sohAdjustedEnergyKwh: number;
  availableDcEnergyKwh: number;
  usableAcEnergyBeforeReserveKwh: number;
  usableAcEnergyKwh: number;
  reserveEnergyKwh: number;
  estimatedRuntimeHours: number | null;
  estimatedRuntimeMinutes: number | null;
  upsLoadPercent: number | null;
  requiredNominalEnergyKwh: number | null;
  nominalEnergyShortfallKwh: number | null;
  meetsRuntimeTarget: boolean;
  meetsUpsConstraint: boolean;
  meetsReserveConstraint: boolean;
  meetsAllConstraints: boolean;
  isValid: boolean;
  validationErrors: string[];
}

export interface OptimisationSuiteSummary {
  scenarios: EvaluatedScenario[];
  highestRuntimeScenario: EvaluatedScenario | null;
  lowestLoadScenario: EvaluatedScenario | null;
  bestMeetingAllConstraints: EvaluatedScenario | null;
  failingUpsConstraint: EvaluatedScenario[];
  failingReserveConstraint: EvaluatedScenario[];
  scenariosMeetingTargetCount: number;
}

export interface EngineeringRecommendation {
  id: string;
  severity: 'normal' | 'warning' | 'critical';
  detected: string;
  causingInputs: string;
  formulaOrRule: string;
  calculatedEffect: string;
}

export const DEFAULT_MANAGED_LOADS: ManagedLoadItem[] = [
  { key: 'cpuServer', label: 'CPU & Server Load', kw: 18, enabled: true, isNonCritical: false },
  { key: 'storage', label: 'Storage Systems', kw: 5, enabled: true, isNonCritical: false },
  { key: 'networking', label: 'Networking Equipment', kw: 3, enabled: true, isNonCritical: false },
  { key: 'cooling', label: 'Cooling Systems', kw: 7, enabled: true, isNonCritical: false },
  { key: 'lighting', label: 'Lighting', kw: 1.5, enabled: true, isNonCritical: true },
  { key: 'other', label: 'Other Electrical Loads', kw: 2.5, enabled: true, isNonCritical: true },
];

export const DEFAULT_OPT_BATTERY_CONFIGS: OptimisationBatteryConfig[] = [
  {
    id: 'cfg-baseline',
    name: 'Baseline LFP Bank (Illustrative)',
    chemistry: 'LFP',
    packCount: 12,
    nominalEnergyPerPackKwh: 5.12,
    nominalVoltageV: 51.2,
    ratedCapacityAh: 100,
    socPercent: 95,
    sohPercent: 92,
    minSocPercent: 15,
    upsEfficiencyPercent: 93,
    upsRatedPowerKw: 50,
    reserveEnergyPercent: 10,
  },
  {
    id: 'cfg-nmc-alt',
    name: 'Alternative NMC Bank (Illustrative)',
    chemistry: 'NMC',
    packCount: 10,
    nominalEnergyPerPackKwh: 6.0,
    nominalVoltageV: 48,
    ratedCapacityAh: 125,
    socPercent: 90,
    sohPercent: 88,
    minSocPercent: 20,
    upsEfficiencyPercent: 94,
    upsRatedPowerKw: 50,
    reserveEnergyPercent: 10,
  },
];

export const DEFAULT_OPT_CONSTRAINTS: OptimisationConstraints = {
  targetRuntimeMinutes: 45,
  requiredReservePercent: 10,
  nonCriticalReductionPct: 50,
  improvedUpsEfficiencyPct: 96,
  degradedSohPct: 75,
};
