/**
 * Pure energy calculation formulas for Data Centre UPS Battery Simulation.
 * All energies are consistently represented in kilowatt-hours (kWh).
 */

export function calculateTotalNominalEnergy(
  packCount: number,
  nominalEnergyPerPackKwh: number
): number {
  if (!Number.isFinite(packCount) || !Number.isFinite(nominalEnergyPerPackKwh)) return 0;
  if (packCount <= 0 || nominalEnergyPerPackKwh <= 0) return 0;
  return packCount * nominalEnergyPerPackKwh;
}

export function calculateSohAdjustedEnergy(
  totalNominalEnergyKwh: number,
  sohPercent: number
): number {
  if (!Number.isFinite(totalNominalEnergyKwh) || !Number.isFinite(sohPercent)) return 0;
  if (totalNominalEnergyKwh <= 0 || sohPercent <= 0) return 0;
  return totalNominalEnergyKwh * (sohPercent / 100);
}

/**
 * Available DC energy above minimum permitted SOC.
 * If Current SOC <= Minimum SOC, available energy is strictly 0 kWh.
 */
export function calculateAvailableDcEnergy(
  sohAdjustedEnergyKwh: number,
  socPercent: number,
  minSocPercent: number
): number {
  if (
    !Number.isFinite(sohAdjustedEnergyKwh) ||
    !Number.isFinite(socPercent) ||
    !Number.isFinite(minSocPercent)
  ) {
    return 0;
  }
  if (sohAdjustedEnergyKwh <= 0 || socPercent <= minSocPercent) return 0;
  return sohAdjustedEnergyKwh * ((socPercent - minSocPercent) / 100);
}

/**
 * Remaining energy held below minimum permitted SOC cutoff.
 */
export function calculateRemainingBelowMinSoc(
  sohAdjustedEnergyKwh: number,
  socPercent: number,
  minSocPercent: number
): number {
  if (sohAdjustedEnergyKwh <= 0 || socPercent <= 0) return 0;
  const trappedSoc = Math.min(socPercent, minSocPercent);
  return sohAdjustedEnergyKwh * (Math.max(0, trappedSoc) / 100);
}

/**
 * Usable AC energy after UPS conversion efficiency and optional reserve margin.
 * Formula:
 *   usableAcBeforeMargin = availableDcEnergy * (upsEfficiency / 100)
 *   usableAcAfterMargin  = usableAcBeforeMargin * (1 - reserveMargin / 100)
 */
export function calculateUsableAcEnergy(
  availableDcEnergyKwh: number,
  upsEfficiencyPercent: number,
  reserveMarginPercent = 0
): { beforeMarginKwh: number; afterMarginKwh: number } {
  if (
    !Number.isFinite(availableDcEnergyKwh) ||
    !Number.isFinite(upsEfficiencyPercent) ||
    !Number.isFinite(reserveMarginPercent) ||
    availableDcEnergyKwh <= 0 ||
    upsEfficiencyPercent <= 0
  ) {
    return { beforeMarginKwh: 0, afterMarginKwh: 0 };
  }
  const beforeMarginKwh = availableDcEnergyKwh * (upsEfficiencyPercent / 100);
  const clampedMargin = Math.max(0, Math.min(99.9, reserveMarginPercent));
  const afterMarginKwh = beforeMarginKwh * (1 - clampedMargin / 100);
  return { beforeMarginKwh, afterMarginKwh };
}
