import type {
  EvaluatedScenario,
  ManagedLoadItem,
  OptimisationBatteryConfig,
} from '../../types/energyOptimisation';
import { SIM_CHEMISTRY_LABELS } from '../../types/simulation';

function esc(v: string | number): string {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function buildScenarioComparisonCsv(scenarios: EvaluatedScenario[]): string {
  const lines = [
    '# CellSense Energy Optimisation Lab — Scenario Comparison Export (SIMULATED / CALCULATED ONLY)',
    'Code,Scenario Name,Chemistry,Packs,Nominal kWh,SOH %,SOC %,Min SOC %,UPS Eff %,Reserve %,Usable AC kWh,Total Load kW,UPS Load %,Est Runtime (min),Required Nominal kWh,Meets All Constraints',
  ];
  for (const s of scenarios) {
    lines.push(
      [
        esc(s.code),
        esc(s.name),
        esc(SIM_CHEMISTRY_LABELS[s.config.chemistry]),
        s.config.packCount,
        s.totalNominalEnergyKwh.toFixed(2),
        s.config.sohPercent,
        s.config.socPercent,
        s.config.minSocPercent,
        s.config.upsEfficiencyPercent,
        s.config.reserveEnergyPercent,
        s.usableAcEnergyKwh.toFixed(2),
        s.totalLoadKw.toFixed(2),
        s.upsLoadPercent !== null ? s.upsLoadPercent.toFixed(1) : 'N/A',
        s.estimatedRuntimeMinutes !== null ? s.estimatedRuntimeMinutes.toFixed(1) : 'N/A',
        s.requiredNominalEnergyKwh !== null ? s.requiredNominalEnergyKwh.toFixed(2) : 'N/A',
        s.meetsAllConstraints ? 'Yes' : 'No',
      ].join(',')
    );
  }
  return lines.join('\n');
}

export function buildBatteryConfigsCsv(configs: OptimisationBatteryConfig[]): string {
  const lines = [
    '# CellSense Energy Optimisation Lab — Battery Configurations (SIMULATED)',
    'Name,Chemistry,Packs,Energy per Pack (kWh),Voltage (V),Capacity (Ah),SOC %,SOH %,Min SOC %,UPS Eff %,UPS Rated (kW),Reserve %',
  ];
  for (const c of configs) {
    lines.push(
      [
        esc(c.name),
        esc(SIM_CHEMISTRY_LABELS[c.chemistry]),
        c.packCount,
        c.nominalEnergyPerPackKwh,
        c.nominalVoltageV,
        c.ratedCapacityAh,
        c.socPercent,
        c.sohPercent,
        c.minSocPercent,
        c.upsEfficiencyPercent,
        c.upsRatedPowerKw,
        c.reserveEnergyPercent,
      ].join(',')
    );
  }
  return lines.join('\n');
}

export function buildLoadDistributionCsv(loads: ManagedLoadItem[]): string {
  const lines = [
    '# CellSense Energy Optimisation Lab — Data Centre Load Distribution (SIMULATED)',
    'Category,Load (kW),Enabled,Non-Critical',
  ];
  for (const l of loads) {
    lines.push([esc(l.label), l.kw.toFixed(2), l.enabled ? 'Yes' : 'No', l.isNonCritical ? 'Yes' : 'No'].join(','));
  }
  return lines.join('\n');
}
