import type { ColumnMapping, ParsedDataset } from '../types/dataset';
import type {
  BatteryAnalysisSettings,
  BatteryComparisonRow,
  BatteryDegradationResult,
  CycleDegradationPoint,
  DataQualityWarning,
  ReferenceCapacityMode,
} from '../types/batteryAnalysis';
import { isMissingValue, parseStrictNumber } from './statisticsService';
import {
  calculateAbsoluteCapacityLoss,
  calculateAverageDegradationRate,
  calculateCapacityFade,
  calculateCapacityRetention,
  calculateCycleStepChange,
  calculateSoh,
  isValidPositiveCapacity,
} from './batteryHealthService';
import { computeResistanceSummary, computeTemperatureSummary } from './batteryStatisticsService';

export const ASSUMED_SINGLE_BATTERY_ID = 'Single Battery Series (Assumed)';

export function extractBatteryIds(
  dataset: ParsedDataset,
  mapping: ColumnMapping
): { batteryIds: string[]; isAssumedSingleBattery: boolean } {
  const idCol = mapping.batteryId;
  if (!idCol) {
    return { batteryIds: [ASSUMED_SINGLE_BATTERY_ID], isAssumedSingleBattery: true };
  }

  const seen = new Set<string>();
  const ordered: string[] = [];
  for (const row of dataset.rawRows) {
    const raw = row[idCol];
    if (!isMissingValue(raw)) {
      const cleaned = raw.trim();
      if (!seen.has(cleaned)) {
        seen.add(cleaned);
        ordered.push(cleaned);
      }
    }
  }

  if (ordered.length === 0) {
    return { batteryIds: [ASSUMED_SINGLE_BATTERY_ID], isAssumedSingleBattery: true };
  }

  return { batteryIds: ordered, isAssumedSingleBattery: false };
}

interface CycleAccumulator {
  cycle: number;
  capacities: number[];
  temperatures: number[];
  resistances: number[];
}

export function analyzeBatteryDegradation(
  dataset: ParsedDataset,
  mapping: ColumnMapping,
  settings: BatteryAnalysisSettings
): BatteryDegradationResult {
  const warnings: DataQualityWarning[] = [];
  const { batteryIds, isAssumedSingleBattery } = extractBatteryIds(dataset, mapping);

  const selectedId = batteryIds.includes(settings.selectedBatteryId)
    ? settings.selectedBatteryId
    : batteryIds[0];

  if (isAssumedSingleBattery) {
    warnings.push({
      id: 'warn-assumed-single',
      code: 'ASSUMED_SINGLE_BATTERY',
      title: 'Single Battery Series Assumed',
      detail:
        'No Battery ID column is mapped (or values are empty). All uploaded rows are analysed as a single battery series.',
    });
  }

  // Filter rows strictly to the selected battery (preserving original records untouched)
  const batteryRows = isAssumedSingleBattery
    ? dataset.rawRows
    : dataset.rawRows.filter((row) => {
        const col = mapping.batteryId;
        return col ? (row[col] ?? '').trim() === selectedId : false;
      });

  const cycleCol = mapping.cycleNumber;
  const capCol = mapping.dischargeCapacity;
  const tempCol = mapping.temperature;
  const resCol = mapping.internalResistance;

  if (!cycleCol || !capCol) {
    return {
      batteryId: selectedId,
      isAssumedSingleBattery,
      totalRawRowsForBattery: batteryRows.length,
      validCycleCount: 0,
      minAvailableCycle: null,
      maxAvailableCycle: null,
      referenceCapacityAh: null,
      referenceSourceLabel: 'Not available (Cycle Number and Discharge Capacity must be mapped)',
      firstValidMeasuredCapacityAh: null,
      latestMeasuredCapacityAh: null,
      latestSohPercent: null,
      latestCapacityRetentionPercent: null,
      totalCapacityFadePercent: null,
      absoluteCapacityLossAh: null,
      averageDegradationRateAhPerCycle: null,
      averageDegradationRatePercentPerCycle: null,
      cycleSeries: [],
      temperatureSummary: computeTemperatureSummary([]),
      resistanceSummary: computeResistanceSummary([]),
      warnings,
    };
  }

  let missingCapCount = 0;
  let negativeCapCount = 0;
  let invalidNumericCount = 0;

  const grouped = new Map<number, CycleAccumulator>();

  for (const row of batteryRows) {
    const rawCycle = row[cycleCol];
    const rawCap = row[capCol];

    const cycleVal = parseStrictNumber(rawCycle);
    if (cycleVal === null) {
      if (!isMissingValue(rawCycle)) invalidNumericCount += 1;
      continue;
    }

    if (isMissingValue(rawCap)) {
      missingCapCount += 1;
      continue;
    }

    const capVal = parseStrictNumber(rawCap);
    if (capVal === null) {
      invalidNumericCount += 1;
      continue;
    }

    if (capVal < 0) {
      negativeCapCount += 1;
      continue;
    }

    let acc = grouped.get(cycleVal);
    if (!acc) {
      acc = { cycle: cycleVal, capacities: [], temperatures: [], resistances: [] };
      grouped.set(cycleVal, acc);
    }
    acc.capacities.push(capVal);

    if (tempCol) {
      const tVal = parseStrictNumber(row[tempCol]);
      if (tVal !== null) acc.temperatures.push(tVal);
    }
    if (resCol) {
      const rVal = parseStrictNumber(row[resCol]);
      if (rVal !== null && rVal >= 0) acc.resistances.push(rVal);
    }
  }

  if (missingCapCount > 0) {
    warnings.push({
      id: 'warn-missing-cap',
      code: 'MISSING_CAPACITY',
      title: `${missingCapCount} row(s) missing discharge capacity`,
      detail: 'Missing discharge capacity entries were preserved in the dataset and excluded from SOH/fade math.',
    });
  }
  if (negativeCapCount > 0) {
    warnings.push({
      id: 'warn-negative-cap',
      code: 'NEGATIVE_CAPACITY',
      title: `${negativeCapCount} negative capacity value(s) detected`,
      detail: 'Negative discharge capacities were kept intact in raw data and excluded from SOH/fade calculations.',
    });
  }
  if (invalidNumericCount > 0) {
    warnings.push({
      id: 'warn-invalid-num',
      code: 'INVALID_NUMERIC',
      title: `${invalidNumericCount} non-numeric cycle or capacity entry(ies)`,
      detail: 'Non-numeric entries were skipped during numeric calculations without modifying raw CSV rows.',
    });
  }

  const allSortedCycles = Array.from(grouped.values()).sort((a, b) => a.cycle - b.cycle);

  const multiMeasurementCycles = allSortedCycles.filter((c) => c.capacities.length > 1);
  if (multiMeasurementCycles.length > 0) {
    warnings.push({
      id: 'warn-multi-cycle',
      code: 'MULTIPLE_MEASUREMENTS_PER_CYCLE',
      title: `${multiMeasurementCycles.length} cycle(s) contain multiple measurements`,
      detail:
        'Original records are preserved. Mean aggregation per (battery, cycle) is applied for cycle-level SOH and fade trends.',
    });
  }

  const minAvailableCycle = allSortedCycles.length > 0 ? allSortedCycles[0].cycle : null;
  const maxAvailableCycle =
    allSortedCycles.length > 0 ? allSortedCycles[allSortedCycles.length - 1].cycle : null;

  // First valid positive measured capacity for THIS battery (independent of range filter or other batteries)
  const firstPositiveAcc = allSortedCycles.find((acc) => {
    const meanCap = acc.capacities.reduce((s, v) => s + v, 0) / acc.capacities.length;
    return meanCap > 0;
  });
  const firstValidMeasuredCapacityAh = firstPositiveAcc
    ? firstPositiveAcc.capacities.reduce((s, v) => s + v, 0) / firstPositiveAcc.capacities.length
    : null;

  // Resolve reference capacity
  let referenceCapacityAh: number | null = null;
  let referenceSourceLabel = 'Not available';

  if (settings.referenceMode === 'user-nominal') {
    if (isValidPositiveCapacity(settings.userNominalCapacityAh)) {
      referenceCapacityAh = settings.userNominalCapacityAh;
      referenceSourceLabel = `User-provided nominal capacity (${referenceCapacityAh.toFixed(4)} Ah)`;
    } else {
      referenceSourceLabel = 'Invalid or missing user nominal capacity (must be > 0 Ah)';
      warnings.push({
        id: 'warn-invalid-ref',
        code: 'ZERO_OR_INVALID_REFERENCE',
        title: 'Reference capacity unavailable or <= 0 Ah',
        detail:
          'SOH, capacity retention, capacity fade, and absolute capacity loss cannot be calculated until a positive reference capacity (> 0 Ah) is provided.',
      });
    }
  } else {
    if (isValidPositiveCapacity(firstValidMeasuredCapacityAh)) {
      referenceCapacityAh = firstValidMeasuredCapacityAh;
      referenceSourceLabel = `First valid measured discharge capacity at Cycle ${firstPositiveAcc?.cycle} (${referenceCapacityAh.toFixed(4)} Ah — not assumed to be manufacturer nominal)`;
    } else {
      referenceSourceLabel = 'No positive measured capacity available as reference';
      warnings.push({
        id: 'warn-no-first-ref',
        code: 'ZERO_OR_INVALID_REFERENCE',
        title: 'No valid positive reference capacity found',
        detail:
          'SOH, capacity retention, capacity fade, and absolute capacity loss require a reference capacity > 0 Ah.',
      });
    }
  }

  // Apply cycle analysis range filter
  const filteredCycles = allSortedCycles.filter((acc) => {
    if (settings.cycleRangeMin !== null && acc.cycle < settings.cycleRangeMin) return false;
    if (settings.cycleRangeMax !== null && acc.cycle > settings.cycleRangeMax) return false;
    return true;
  });

  // Detect non-sequential / irregular cycle gaps
  let irregularGapCount = 0;
  for (let i = 1; i < filteredCycles.length; i += 1) {
    if (filteredCycles[i].cycle - filteredCycles[i - 1].cycle > 1) {
      irregularGapCount += 1;
    }
  }
  if (irregularGapCount > 0) {
    warnings.push({
      id: 'warn-irregular-cycles',
      code: 'IRREGULAR_CYCLES',
      title: `${irregularGapCount} non-sequential cycle gap(s) detected`,
      detail:
        'Cycle-to-cycle degradation rates divide by the actual cycle span (cycle_i − cycle_{i−1}) rather than assuming unit spacing.',
    });
  }

  // Build cycle degradation series
  const cycleSeries: CycleDegradationPoint[] = [];
  for (let i = 0; i < filteredCycles.length; i += 1) {
    const acc = filteredCycles[i];
    const measuredCapacityAh = acc.capacities.reduce((s, v) => s + v, 0) / acc.capacities.length;
    const temperatureC =
      acc.temperatures.length > 0
        ? acc.temperatures.reduce((s, v) => s + v, 0) / acc.temperatures.length
        : null;
    const internalResistanceOhm =
      acc.resistances.length > 0
        ? acc.resistances.reduce((s, v) => s + v, 0) / acc.resistances.length
        : null;

    const sohPercent = calculateSoh(measuredCapacityAh, referenceCapacityAh);
    const capacityRetentionPercent = calculateCapacityRetention(measuredCapacityAh, referenceCapacityAh);
    const capacityFadePercent = calculateCapacityFade(capacityRetentionPercent);
    const absoluteCapacityLossAh = calculateAbsoluteCapacityLoss(referenceCapacityAh, measuredCapacityAh);

    let capacityChangeAh: number | null = null;
    let percentChangeFromPrev: number | null = null;
    let degradationRateFromPrevAhPerCycle: number | null = null;

    if (i > 0) {
      const prev = cycleSeries[i - 1];
      const step = calculateCycleStepChange(
        prev.measuredCapacityAh,
        measuredCapacityAh,
        prev.cycle,
        acc.cycle
      );
      capacityChangeAh = step.capacityChangeAh;
      percentChangeFromPrev = step.percentChange;
      degradationRateFromPrevAhPerCycle = step.rateAhPerCycle;
    }

    cycleSeries.push({
      cycle: acc.cycle,
      measuredCapacityAh,
      measurementCount: acc.capacities.length,
      sohPercent,
      capacityRetentionPercent,
      capacityFadePercent,
      absoluteCapacityLossAh,
      capacityChangeAh,
      percentChangeFromPrev,
      degradationRateFromPrevAhPerCycle,
      temperatureC,
      internalResistanceOhm,
    });
  }

  const firstPoint = cycleSeries.length > 0 ? cycleSeries[0] : null;
  const latestPoint = cycleSeries.length > 0 ? cycleSeries[cycleSeries.length - 1] : null;

  const avgRate =
    firstPoint && latestPoint && cycleSeries.length >= 2
      ? calculateAverageDegradationRate(
          firstPoint.measuredCapacityAh,
          latestPoint.measuredCapacityAh,
          firstPoint.cycle,
          latestPoint.cycle,
          referenceCapacityAh
        )
      : { ahPerCycle: null, percentPerCycle: null };

  const temperatureSummary = computeTemperatureSummary(cycleSeries);
  const resistanceSummary = computeResistanceSummary(cycleSeries);

  if (!temperatureSummary.available) {
    warnings.push({
      id: 'warn-missing-temp',
      code: 'MISSING_TEMPERATURE',
      title: 'Temperature data unavailable',
      detail: 'Map a numeric Temperature column in Research Dataset Explorer to enable thermal trend analysis.',
    });
  }
  if (!resistanceSummary.available) {
    warnings.push({
      id: 'warn-missing-res',
      code: 'MISSING_RESISTANCE',
      title: 'Internal resistance data unavailable',
      detail:
        'Map a numeric Internal Resistance column to inspect impedance ageing. CellSense never infers resistance from voltage.',
    });
  }

  return {
    batteryId: selectedId,
    isAssumedSingleBattery,
    totalRawRowsForBattery: batteryRows.length,
    validCycleCount: cycleSeries.length,
    minAvailableCycle,
    maxAvailableCycle,
    referenceCapacityAh,
    referenceSourceLabel,
    firstValidMeasuredCapacityAh,
    latestMeasuredCapacityAh: latestPoint ? latestPoint.measuredCapacityAh : null,
    latestSohPercent: latestPoint ? latestPoint.sohPercent : null,
    latestCapacityRetentionPercent: latestPoint ? latestPoint.capacityRetentionPercent : null,
    totalCapacityFadePercent: latestPoint ? latestPoint.capacityFadePercent : null,
    absoluteCapacityLossAh: latestPoint ? latestPoint.absoluteCapacityLossAh : null,
    averageDegradationRateAhPerCycle: avgRate.ahPerCycle,
    averageDegradationRatePercentPerCycle: avgRate.percentPerCycle,
    cycleSeries,
    temperatureSummary,
    resistanceSummary,
    warnings,
  };
}

/**
 * Compares all batteries independently (keeping each battery's reference capacity separate).
 */
export function buildBatteryComparison(
  dataset: ParsedDataset,
  mapping: ColumnMapping,
  referenceMode: ReferenceCapacityMode,
  userNominalByBattery: Record<string, number | null>
): BatteryComparisonRow[] {
  const { batteryIds } = extractBatteryIds(dataset, mapping);
  return batteryIds.map((batteryId) => {
    const res = analyzeBatteryDegradation(dataset, mapping, {
      selectedBatteryId: batteryId,
      referenceMode,
      userNominalCapacityAh: userNominalByBattery[batteryId] ?? null,
      cycleRangeMin: null,
      cycleRangeMax: null,
    });
    return {
      batteryId: res.batteryId,
      validCycleCount: res.validCycleCount,
      referenceCapacityAh: res.referenceCapacityAh,
      referenceSourceLabel: res.referenceSourceLabel,
      latestMeasuredCapacityAh: res.latestMeasuredCapacityAh,
      latestSohPercent: res.latestSohPercent,
      totalCapacityFadePercent: res.totalCapacityFadePercent,
      absoluteCapacityLossAh: res.absoluteCapacityLossAh,
      averageDegradationRateAhPerCycle: res.averageDegradationRateAhPerCycle,
    };
  });
}
