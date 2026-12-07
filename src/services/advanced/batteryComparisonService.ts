import type { ColumnMapping, ParsedDataset } from '../../types/dataset';
import type { BatteryLabComparisonRow } from '../../types/advancedAnalytics';
import { analyzeBatteryDegradation } from '../degradationService';

export function buildBatteryLabComparison(
  dataset: ParsedDataset,
  mapping: ColumnMapping,
  selectedBatteryIds: string[]
): {
  rows: BatteryLabComparisonRow[];
  normalizedOverlay: Array<Record<string, number | null>>;
  compatibilityWarnings: string[];
} {
  const rows: BatteryLabComparisonRow[] = [];
  const perBatteryRetention = new Map<string, Map<number, number>>();
  const allCycles = new Set<number>();

  for (const bId of selectedBatteryIds) {
    const res = analyzeBatteryDegradation(dataset, mapping, {
      selectedBatteryId: bId,
      referenceMode: 'first-valid-measured',
      userNominalCapacityAh: null,
      cycleRangeMin: null,
      cycleRangeMax: null,
    });

    const missingFields: string[] = [];
    if (!res.temperatureSummary.available) missingFields.push('Temperature');
    if (!res.resistanceSummary.available) missingFields.push('Internal Resistance');

    rows.push({
      batteryId: bId,
      cycleCount: res.validCycleCount,
      initialCapacityAh: res.firstValidMeasuredCapacityAh,
      latestCapacityAh: res.latestMeasuredCapacityAh,
      capacityRetentionPercent: res.latestCapacityRetentionPercent,
      sohPercent: res.latestSohPercent,
      capacityFadePercent: res.totalCapacityFadePercent,
      avgDegradationRateAhPerCycle: res.averageDegradationRateAhPerCycle,
      meanTemperatureC: res.temperatureSummary.meanC,
      initialResistanceOhm: res.resistanceSummary.firstCycleResistanceOhm,
      latestResistanceOhm: res.resistanceSummary.lastCycleResistanceOhm,
      resistanceIncreasePercent: res.resistanceSummary.resistanceChangePercent,
      missingFields,
    });

    const map = new Map<number, number>();
    for (const pt of res.cycleSeries) {
      if (pt.capacityRetentionPercent !== null) {
        map.set(pt.cycle, Number(pt.capacityRetentionPercent.toFixed(3)));
        allCycles.add(pt.cycle);
      }
    }
    perBatteryRetention.set(bId, map);
  }

  const sortedCycles = Array.from(allCycles).sort((a, b) => a - b);
  const normalizedOverlay = sortedCycles.map((cycle) => {
    const point: Record<string, number | null> = { cycle };
    for (const bId of selectedBatteryIds) {
      point[bId] = perBatteryRetention.get(bId)?.get(cycle) ?? null;
    }
    return point;
  });

  const compatibilityWarnings: string[] = [];
  if (rows.length >= 2) {
    const cycleCounts = rows.map((r) => r.cycleCount);
    if (Math.max(...cycleCounts) - Math.min(...cycleCounts) > 10) {
      compatibilityWarnings.push(
        'Selected batteries have different available cycle counts; compare retention at equivalent cycle indices rather than final cycle alone.'
      );
    }
    const validTemps = rows.map((r) => r.meanTemperatureC).filter((t): t is number => t !== null);
    if (validTemps.length >= 2 && Math.max(...validTemps) - Math.min(...validTemps) > 5) {
      compatibilityWarnings.push(
        `Mean operating temperatures differ by ${(Math.max(...validTemps) - Math.min(...validTemps)).toFixed(1)} °C across selected batteries; thermal conditions may confound direct comparisons.`
      );
    }
  }

  return { rows, normalizedOverlay, compatibilityWarnings };
}
