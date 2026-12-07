import type {
  SimulationAlert,
  SimulationConfig,
  SimulationResult,
  SimulationValidationResult,
} from '../../types/simulation';
import {
  calculateAvailableDcEnergy,
  calculateRemainingBelowMinSoc,
  calculateSohAdjustedEnergy,
  calculateTotalNominalEnergy,
  calculateUsableAcEnergy,
} from './batteryEnergyService';
import { calculateTotalLoadKw, calculateUpsUtilizationPercent } from './loadCalculator';

export function validateSimulationConfig(config: SimulationConfig): SimulationValidationResult {
  const fieldErrors: Record<string, string> = {};
  const warnings: string[] = [];
  const { battery, ups, load } = config;

  if (!Number.isFinite(battery.packCount) || battery.packCount <= 0) {
    fieldErrors.packCount = 'Number of battery packs must be greater than 0.';
  }
  if (!Number.isFinite(battery.nominalEnergyPerPackKwh) || battery.nominalEnergyPerPackKwh <= 0) {
    fieldErrors.nominalEnergyPerPackKwh = 'Nominal energy per pack (kWh) must be greater than 0.';
  }
  if (!Number.isFinite(battery.nominalVoltageV) || battery.nominalVoltageV <= 0) {
    fieldErrors.nominalVoltageV = 'Nominal voltage (V) must be greater than 0.';
  }
  if (!Number.isFinite(battery.ratedCapacityAh) || battery.ratedCapacityAh <= 0) {
    fieldErrors.ratedCapacityAh = 'Rated capacity (Ah) must be greater than 0.';
  }
  if (!Number.isFinite(battery.socPercent) || battery.socPercent < 0 || battery.socPercent > 100) {
    fieldErrors.socPercent = 'Current SOC must be between 0% and 100%.';
  }
  if (!Number.isFinite(battery.sohPercent) || battery.sohPercent < 0 || battery.sohPercent > 100) {
    fieldErrors.sohPercent = 'SOH must be between 0% and 100%.';
  }
  if (!Number.isFinite(battery.minSocPercent) || battery.minSocPercent < 0 || battery.minSocPercent > 100) {
    fieldErrors.minSocPercent = 'Minimum permitted SOC must be between 0% and 100%.';
  }
  if (!Number.isFinite(ups.efficiencyPercent) || ups.efficiencyPercent <= 0 || ups.efficiencyPercent > 100) {
    fieldErrors.efficiencyPercent = 'UPS efficiency must be > 0% and ≤ 100%.';
  }
  if (!Number.isFinite(ups.ratedOutputPowerKw) || ups.ratedOutputPowerKw <= 0) {
    fieldErrors.ratedOutputPowerKw = 'UPS rated output power (kW) must be greater than 0.';
  }
  if (!Number.isFinite(ups.reserveMarginPercent) || ups.reserveMarginPercent < 0 || ups.reserveMarginPercent >= 100) {
    fieldErrors.reserveMarginPercent = 'Reserve margin must be between 0% and 99%.';
  }

  const loadChecks: Array<[keyof typeof load, string]> = [
    ['serverKw', 'Server load'],
    ['storageKw', 'Storage load'],
    ['networkingKw', 'Networking load'],
    ['coolingKw', 'Cooling load'],
    ['otherKw', 'Other load'],
  ];
  for (const [key, label] of loadChecks) {
    if (!Number.isFinite(load[key]) || load[key] < 0) {
      fieldErrors[key] = `${label} cannot be negative.`;
    }
  }

  if (
    !fieldErrors.socPercent &&
    !fieldErrors.minSocPercent &&
    battery.socPercent <= battery.minSocPercent
  ) {
    warnings.push(
      `Current SOC (${battery.socPercent}%) is at or below minimum permitted SOC (${battery.minSocPercent}%). Available usable backup energy is 0 kWh.`
    );
  }

  const totalLoad = calculateTotalLoadKw(load);
  if (totalLoad === 0) {
    warnings.push('Total electrical load is 0 kW. Backup runtime is undefined (divide-by-zero prevented).');
  }

  return {
    isValid: Object.keys(fieldErrors).length === 0,
    fieldErrors,
    warnings,
  };
}

export function calculateRuntimeFromEnergy(
  usableAcEnergyKwh: number,
  totalLoadKw: number
): { runtimeHours: number | null; runtimeMinutes: number | null } {
  if (!Number.isFinite(usableAcEnergyKwh) || !Number.isFinite(totalLoadKw) || totalLoadKw <= 0) {
    return { runtimeHours: null, runtimeMinutes: null };
  }
  const safeEnergy = Math.max(0, usableAcEnergyKwh);
  const runtimeHours = safeEnergy / totalLoadKw;
  return { runtimeHours, runtimeMinutes: runtimeHours * 60 };
}

export function runUpsSimulation(config: SimulationConfig): SimulationResult {
  const validation = validateSimulationConfig(config);
  const totalLoadKw = calculateTotalLoadKw(config.load);

  if (!validation.isValid) {
    return {
      validation,
      totalNominalEnergyKwh: 0,
      sohAdjustedEnergyKwh: 0,
      availableDcEnergyKwh: 0,
      remainingBelowMinSocKwh: 0,
      usableAcEnergyBeforeMarginKwh: 0,
      usableAcEnergyKwh: 0,
      totalLoadKw,
      upsUtilizationPercent: null,
      runtimeHours: null,
      runtimeMinutes: null,
      batteryStatus: { level: 'critical', label: 'Invalid Inputs' },
      upsStatus: { level: 'neutral', label: 'Paused' },
      loadStatus: { level: 'neutral', label: 'Paused' },
      alerts: [
        {
          id: 'sim-invalid',
          severity: 'critical',
          title: 'Input Validation Required',
          detail: 'Correct highlighted configuration errors before running energy and runtime calculations.',
        },
      ],
    };
  }

  const totalNominalEnergyKwh = calculateTotalNominalEnergy(
    config.battery.packCount,
    config.battery.nominalEnergyPerPackKwh
  );
  const sohAdjustedEnergyKwh = calculateSohAdjustedEnergy(
    totalNominalEnergyKwh,
    config.battery.sohPercent
  );
  const availableDcEnergyKwh = calculateAvailableDcEnergy(
    sohAdjustedEnergyKwh,
    config.battery.socPercent,
    config.battery.minSocPercent
  );
  const remainingBelowMinSocKwh = calculateRemainingBelowMinSoc(
    sohAdjustedEnergyKwh,
    config.battery.socPercent,
    config.battery.minSocPercent
  );
  const { beforeMarginKwh, afterMarginKwh } = calculateUsableAcEnergy(
    availableDcEnergyKwh,
    config.ups.efficiencyPercent,
    config.ups.reserveMarginPercent
  );

  const upsUtilizationPercent = calculateUpsUtilizationPercent(
    totalLoadKw,
    config.ups.ratedOutputPowerKw
  );
  const { runtimeHours, runtimeMinutes } = calculateRuntimeFromEnergy(afterMarginKwh, totalLoadKw);

  const alerts: SimulationAlert[] = [];

  // Battery status thresholds
  const batteryStatus: { level: 'normal' | 'warning' | 'critical'; label: string } =
    config.battery.socPercent <= config.battery.minSocPercent || config.battery.sohPercent < 70
      ? { level: 'critical', label: 'Critical Battery Condition' }
      : config.battery.sohPercent < 80 || config.battery.socPercent < config.battery.minSocPercent + 15
      ? { level: 'warning', label: 'Degraded / Low Margin' }
      : { level: 'normal', label: 'Healthy Standby' };

  if (config.battery.sohPercent < 80) {
    alerts.push({
      id: 'al-soh',
      severity: config.battery.sohPercent < 70 ? 'critical' : 'warning',
      title: `Simulated SOH (${config.battery.sohPercent}%) Below 80% Reference`,
      detail: 'Reduced State of Health lowers available DC energy and shortens estimated backup runtime.',
    });
  }

  // UPS utilization status
  const upsStatus: { level: 'normal' | 'warning' | 'critical'; label: string } =
    upsUtilizationPercent !== null && upsUtilizationPercent > 100
      ? { level: 'critical', label: 'UPS Overload (>100%)' }
      : upsUtilizationPercent !== null && upsUtilizationPercent > 80
      ? { level: 'warning', label: 'High UPS Load (>80%)' }
      : { level: 'normal', label: 'Within UPS Rating' };

  if (upsUtilizationPercent !== null && upsUtilizationPercent > 100) {
    alerts.push({
      id: 'al-ups-overload',
      severity: 'critical',
      title: `Simulated Load Exceeds UPS Rating (${upsUtilizationPercent.toFixed(1)}%)`,
      detail: `Total load (${totalLoadKw.toFixed(1)} kW) exceeds UPS rated output (${config.ups.ratedOutputPowerKw.toFixed(1)} kW).`,
    });
  }

  // Load & runtime status
  const loadStatus: { level: 'normal' | 'warning' | 'critical' | 'neutral'; label: string } =
    runtimeMinutes === null
      ? { level: 'neutral', label: 'Zero Load (No Draw)' }
      : runtimeMinutes < 10
      ? { level: 'critical', label: 'Short Runtime (<10 min)' }
      : runtimeMinutes < 20
      ? { level: 'warning', label: 'Moderate Runtime (<20 min)' }
      : { level: 'normal', label: 'Nominal Runtime Margin' };

  if (runtimeMinutes !== null && runtimeMinutes < 10) {
    alerts.push({
      id: 'al-runtime',
      severity: 'critical',
      title: `Short Estimated Runtime (${runtimeMinutes.toFixed(1)} min)`,
      detail: 'Consider increasing pack count, shedding non-critical load, or verifying generator start time.',
    });
  }

  if (alerts.length === 0) {
    alerts.push({
      id: 'al-nominal',
      severity: 'normal',
      title: 'Simulation Parameters Within Nominal Envelopes',
      detail: 'No threshold warnings triggered under current constant-load simulation assumptions.',
    });
  }

  return {
    validation,
    totalNominalEnergyKwh,
    sohAdjustedEnergyKwh,
    availableDcEnergyKwh,
    remainingBelowMinSocKwh,
    usableAcEnergyBeforeMarginKwh: beforeMarginKwh,
    usableAcEnergyKwh: afterMarginKwh,
    totalLoadKw,
    upsUtilizationPercent,
    runtimeHours,
    runtimeMinutes,
    batteryStatus,
    upsStatus,
    loadStatus,
    alerts,
  };
}
