import type { StatusLevel } from './cellsense';

export type SimChemistry = 'NMC' | 'LFP' | 'LEAD_ACID' | 'CUSTOM';
export type InputOriginType = 'illustrative-default' | 'manual' | 'research-transferred';

export interface BatteryPackConfig {
  chemistry: SimChemistry;
  customChemistryLabel: string;
  packCount: number;
  nominalEnergyPerPackKwh: number;
  nominalVoltageV: number;
  ratedCapacityAh: number;
  socPercent: number;
  sohPercent: number;
  minSocPercent: number;
}

export interface UpsConfig {
  efficiencyPercent: number;
  ratedOutputPowerKw: number;
  reserveMarginPercent: number;
}

export interface DataCentreLoadConfig {
  serverKw: number;
  storageKw: number;
  networkingKw: number;
  coolingKw: number;
  otherKw: number;
}

export interface ResearchTransferMetadata {
  batteryId: string;
  latestMeasuredCapacityAh: number | null;
  referenceCapacityAh: number | null;
  calculatedSohPercent: number;
}

export interface SimulationConfig {
  battery: BatteryPackConfig;
  ups: UpsConfig;
  load: DataCentreLoadConfig;
  inputOrigin: InputOriginType;
  researchTransferMeta: ResearchTransferMetadata | null;
}

export interface SimulationValidationResult {
  isValid: boolean;
  fieldErrors: Record<string, string>;
  warnings: string[];
}

export interface SimulationAlert {
  id: string;
  severity: 'normal' | 'warning' | 'critical';
  title: string;
  detail: string;
}

export interface SimulationResult {
  validation: SimulationValidationResult;
  totalNominalEnergyKwh: number;
  sohAdjustedEnergyKwh: number;
  availableDcEnergyKwh: number;
  remainingBelowMinSocKwh: number;
  usableAcEnergyBeforeMarginKwh: number;
  usableAcEnergyKwh: number;
  totalLoadKw: number;
  upsUtilizationPercent: number | null;
  runtimeHours: number | null;
  runtimeMinutes: number | null;
  batteryStatus: { level: StatusLevel; label: string };
  upsStatus: { level: StatusLevel; label: string };
  loadStatus: { level: StatusLevel; label: string };
  alerts: SimulationAlert[];
}

export interface SavedSimulationScenario {
  id: string;
  name: string;
  note: string;
  config: SimulationConfig;
  result: SimulationResult;
}

export interface LoadPresetDefinition {
  id: string;
  name: string;
  description: string;
  load: DataCentreLoadConfig;
  recommendedUpsKw: number;
}

export const SIM_CHEMISTRY_LABELS: Record<SimChemistry, string> = {
  NMC: 'Lithium-ion NMC',
  LFP: 'Lithium Iron Phosphate (LFP)',
  LEAD_ACID: 'Lead-Acid (VRLA / Flooded)',
  CUSTOM: 'Custom / Unspecified',
};

export const ILLUSTRATIVE_LOAD_PRESETS: LoadPresetDefinition[] = [
  {
    id: 'small-server-room',
    name: 'Small Server Room (Illustrative)',
    description: '22 kW illustrative edge/branch server room load.',
    load: { serverKw: 12, storageKw: 3, networkingKw: 2, coolingKw: 4, otherKw: 1 },
    recommendedUpsKw: 30,
  },
  {
    id: 'medium-dc',
    name: 'Medium Data Centre (Illustrative)',
    description: '120 kW illustrative enterprise hall load.',
    load: { serverKw: 60, storageKw: 18, networkingKw: 10, coolingKw: 24, otherKw: 8 },
    recommendedUpsKw: 160,
  },
  {
    id: 'large-dc',
    name: 'Large Data Centre (Illustrative)',
    description: '500 kW illustrative multi-row facility block.',
    load: { serverKw: 240, storageKw: 70, networkingKw: 40, coolingKw: 110, otherKw: 40 },
    recommendedUpsKw: 650,
  },
];

export const DEFAULT_SIMULATION_CONFIG: SimulationConfig = {
  battery: {
    chemistry: 'LFP',
    customChemistryLabel: '',
    packCount: 10,
    nominalEnergyPerPackKwh: 5.12,
    nominalVoltageV: 51.2,
    ratedCapacityAh: 100,
    socPercent: 95,
    sohPercent: 92,
    minSocPercent: 15,
  },
  ups: {
    efficiencyPercent: 94,
    ratedOutputPowerKw: 40,
    reserveMarginPercent: 10,
  },
  load: {
    serverKw: 12,
    storageKw: 3,
    networkingKw: 2,
    coolingKw: 4,
    otherKw: 1,
  },
  inputOrigin: 'illustrative-default',
  researchTransferMeta: null,
};
