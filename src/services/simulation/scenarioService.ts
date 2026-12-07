import type {
  SavedSimulationScenario,
  SimChemistry,
  SimulationConfig,
} from '../../types/simulation';
import { SIM_CHEMISTRY_LABELS } from '../../types/simulation';
import { runUpsSimulation } from './runtimeCalculator';

export function buildLoadSensitivitySeries(config: SimulationConfig): Array<{
  label: string;
  loadKw: number;
  runtimeMinutes: number;
}> {
  const baseResult = runUpsSimulation(config);
  if (!baseResult.validation.isValid || baseResult.totalLoadKw <= 0) return [];

  const multipliers = [0.5, 0.75, 1.0, 1.25, 1.5];
  return multipliers.map((m) => {
    const scaled: SimulationConfig = {
      ...config,
      load: {
        serverKw: config.load.serverKw * m,
        storageKw: config.load.storageKw * m,
        networkingKw: config.load.networkingKw * m,
        coolingKw: config.load.coolingKw * m,
        otherKw: config.load.otherKw * m,
      },
    };
    const res = runUpsSimulation(scaled);
    return {
      label: `${Math.round(m * 100)}% Load`,
      loadKw: Number(res.totalLoadKw.toFixed(1)),
      runtimeMinutes: Number((res.runtimeMinutes ?? 0).toFixed(1)),
    };
  });
}

export function buildSohImpactSeries(config: SimulationConfig): Array<{
  sohLabel: string;
  sohPercent: number;
  usableAcEnergyKwh: number;
  runtimeMinutes: number;
}> {
  const baseResult = runUpsSimulation(config);
  if (!baseResult.validation.isValid) return [];

  const sohLevels = [100, 90, 80, 70, 60];
  return sohLevels.map((soh) => {
    const mod: SimulationConfig = {
      ...config,
      battery: { ...config.battery, sohPercent: soh },
    };
    const res = runUpsSimulation(mod);
    return {
      sohLabel: `${soh}% SOH`,
      sohPercent: soh,
      usableAcEnergyKwh: Number(res.usableAcEnergyKwh.toFixed(2)),
      runtimeMinutes: Number((res.runtimeMinutes ?? 0).toFixed(1)),
    };
  });
}

export function buildQuickScenarios(base: SimulationConfig): SavedSimulationScenario[] {
  const specs: Array<{ id: string; name: string; note: string; mutate: (c: SimulationConfig) => SimulationConfig }> = [
    {
      id: 'sc-normal',
      name: 'Normal Operating Load',
      note: 'Current configured baseline (Simulation).',
      mutate: (c) => c,
    },
    {
      id: 'sc-high-load',
      name: 'High Operating Load (+35%)',
      note: 'Simulates peak compute/cooling demand surge.',
      mutate: (c) => ({
        ...c,
        load: {
          serverKw: c.load.serverKw * 1.35,
          storageKw: c.load.storageKw * 1.35,
          networkingKw: c.load.networkingKw * 1.35,
          coolingKw: c.load.coolingKw * 1.35,
          otherKw: c.load.otherKw * 1.35,
        },
      }),
    },
    {
      id: 'sc-reduced-load',
      name: 'Reduced / Shed Load (−30%)',
      note: 'Simulates non-critical workload shedding during outage.',
      mutate: (c) => ({
        ...c,
        load: {
          serverKw: c.load.serverKw * 0.7,
          storageKw: c.load.storageKw * 0.7,
          networkingKw: c.load.networkingKw * 0.7,
          coolingKw: c.load.coolingKw * 0.7,
          otherKw: c.load.otherKw * 0.7,
        },
      }),
    },
    {
      id: 'sc-more-packs',
      name: 'Increased Battery Capacity (+50% Packs)',
      note: 'Simulates expanding backup battery strings.',
      mutate: (c) => ({
        ...c,
        battery: { ...c.battery, packCount: Math.max(1, Math.round(c.battery.packCount * 1.5)) },
      }),
    },
    {
      id: 'sc-aged-soh',
      name: 'Reduced Battery Health (75% SOH)',
      note: 'Simulates aged battery bank near end-of-life.',
      mutate: (c) => ({
        ...c,
        battery: { ...c.battery, sohPercent: 75 },
      }),
    },
  ];

  return specs.map((s) => {
    const cfg = s.mutate(base);
    return {
      id: s.id,
      name: s.name,
      note: s.note,
      config: cfg,
      result: runUpsSimulation(cfg),
    };
  });
}

export interface PackComparisonItem {
  id: string;
  chemistryLabel: string;
  packCount: number;
  totalNominalEnergyKwh: number;
  sohPercent: number;
  availableDcEnergyKwh: number;
  totalLoadKw: number;
  runtimeMinutes: number | null;
}

export function buildHypotheticalPackComparisons(
  base: SimulationConfig
): PackComparisonItem[] {
  const variants: Array<{ id: string; chemistry: SimChemistry; packCount: number; kwhPerPack: number; minSoc: number; soh: number }> = [
    {
      id: 'cmp-current',
      chemistry: base.battery.chemistry,
      packCount: base.battery.packCount,
      kwhPerPack: base.battery.nominalEnergyPerPackKwh,
      minSoc: base.battery.minSocPercent,
      soh: base.battery.sohPercent,
    },
    {
      id: 'cmp-lfp',
      chemistry: 'LFP',
      packCount: base.battery.packCount,
      kwhPerPack: 5.12,
      minSoc: 15,
      soh: 92,
    },
    {
      id: 'cmp-nmc',
      chemistry: 'NMC',
      packCount: base.battery.packCount,
      kwhPerPack: 5.5,
      minSoc: 20,
      soh: 88,
    },
    {
      id: 'cmp-lead-acid',
      chemistry: 'LEAD_ACID',
      packCount: base.battery.packCount,
      kwhPerPack: 4.8,
      minSoc: 50,
      soh: 85,
    },
  ];

  return variants.map((v, idx) => {
    const cfg: SimulationConfig = {
      ...base,
      battery: {
        ...base.battery,
        chemistry: v.chemistry,
        packCount: v.packCount,
        nominalEnergyPerPackKwh: v.kwhPerPack,
        minSocPercent: v.minSoc,
        sohPercent: v.soh,
      },
    };
    const res = runUpsSimulation(cfg);
    return {
      id: v.id,
      chemistryLabel:
        idx === 0
          ? `Current Config (${SIM_CHEMISTRY_LABELS[v.chemistry]})`
          : `Hypothetical ${SIM_CHEMISTRY_LABELS[v.chemistry]} (Min SOC ${v.minSoc}%)`,
      packCount: v.packCount,
      totalNominalEnergyKwh: res.totalNominalEnergyKwh,
      sohPercent: v.soh,
      availableDcEnergyKwh: res.availableDcEnergyKwh,
      totalLoadKw: res.totalLoadKw,
      runtimeMinutes: res.runtimeMinutes,
    };
  });
}
