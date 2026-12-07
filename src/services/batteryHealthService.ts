/**
 * Pure scientific battery health formulas.
 * All functions return null when inputs are invalid or reference capacity <= 0
 * so the UI displays "Not available" instead of fabricated values.
 */

export function isValidPositiveCapacity(value: number | null | undefined): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

export function isValidNonNegativeCapacity(value: number | null | undefined): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

/**
 * State of Health: SOH (%) = (Current measured discharge capacity / Reference capacity) * 100
 */
export function calculateSoh(
  currentCapacityAh: number | null | undefined,
  referenceCapacityAh: number | null | undefined
): number | null {
  if (!isValidNonNegativeCapacity(currentCapacityAh) || !isValidPositiveCapacity(referenceCapacityAh)) {
    return null;
  }
  return (currentCapacityAh / referenceCapacityAh) * 100;
}

/**
 * Capacity Retention (%) = (Current capacity / Initial reference capacity) * 100
 */
export function calculateCapacityRetention(
  currentCapacityAh: number | null | undefined,
  referenceCapacityAh: number | null | undefined
): number | null {
  return calculateSoh(currentCapacityAh, referenceCapacityAh);
}

/**
 * Capacity Fade (%) = 100 - Capacity Retention (%)
 */
export function calculateCapacityFade(capacityRetentionPercent: number | null | undefined): number | null {
  if (typeof capacityRetentionPercent !== 'number' || !Number.isFinite(capacityRetentionPercent)) {
    return null;
  }
  return 100 - capacityRetentionPercent;
}

/**
 * Absolute Capacity Loss (Ah) = Reference capacity - Current capacity
 */
export function calculateAbsoluteCapacityLoss(
  referenceCapacityAh: number | null | undefined,
  currentCapacityAh: number | null | undefined
): number | null {
  if (!isValidPositiveCapacity(referenceCapacityAh) || !isValidNonNegativeCapacity(currentCapacityAh)) {
    return null;
  }
  return referenceCapacityAh - currentCapacityAh;
}

/**
 * Change in measured capacity between consecutive valid cycles.
 */
export function calculateCycleStepChange(
  previousCapacityAh: number,
  currentCapacityAh: number,
  previousCycle: number,
  currentCycle: number
): {
  capacityChangeAh: number;
  percentChange: number | null;
  rateAhPerCycle: number | null;
} {
  const capacityChangeAh = currentCapacityAh - previousCapacityAh;
  const percentChange =
    previousCapacityAh > 0 ? (capacityChangeAh / previousCapacityAh) * 100 : null;
  const cycleDelta = currentCycle - previousCycle;
  const rateAhPerCycle = cycleDelta > 0 ? capacityChangeAh / cycleDelta : null;
  return { capacityChangeAh, percentChange, rateAhPerCycle };
}

/**
 * Average degradation rate over a cycle interval (positive = capacity loss per cycle).
 */
export function calculateAverageDegradationRate(
  firstCapacityAh: number,
  lastCapacityAh: number,
  firstCycle: number,
  lastCycle: number,
  referenceCapacityAh: number | null
): {
  ahPerCycle: number | null;
  percentPerCycle: number | null;
} {
  const span = lastCycle - firstCycle;
  if (span <= 0) {
    return { ahPerCycle: null, percentPerCycle: null };
  }
  const ahPerCycle = (firstCapacityAh - lastCapacityAh) / span;
  const percentPerCycle = isValidPositiveCapacity(referenceCapacityAh)
    ? ((firstCapacityAh - lastCapacityAh) / referenceCapacityAh) * 100 / span
    : null;
  return { ahPerCycle, percentPerCycle };
}
