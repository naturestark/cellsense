import type { ColumnMapping, ParsedDataset } from '../../types/dataset';
import type {
  MlFeatureKey,
  PreparedMlDataset,
  PreparedSample,
  SplitStrategy,
} from '../../types/machineLearning';
import { isMissingValue, parseStrictNumber } from '../statisticsService';
import { ASSUMED_SINGLE_BATTERY_ID, extractBatteryIds } from '../degradationService';

export const MIN_TRAIN_SAMPLES = 6;
export const MIN_TEST_SAMPLES = 3;
export const MIN_TOTAL_USABLE_SAMPLES = MIN_TRAIN_SAMPLES + MIN_TEST_SAMPLES;

export function getAvailableMlFeatures(mapping: ColumnMapping): MlFeatureKey[] {
  const available: MlFeatureKey[] = [];
  if (mapping.cycleNumber) available.push('cycleNumber');
  if (mapping.dischargeCapacity) available.push('previousDischargeCapacity');
  if (mapping.chargeCapacity) available.push('chargeCapacity');
  if (mapping.temperature) available.push('temperature');
  if (mapping.voltage) available.push('voltage');
  if (mapping.current) available.push('current');
  if (mapping.internalResistance) available.push('internalResistance');
  if (mapping.dischargeDuration) available.push('dischargeDuration');
  return available;
}

interface CycleRecord {
  batteryId: string;
  cycle: number;
  dischargeCapacity: number;
  chargeCapacity: number | null;
  temperature: number | null;
  voltage: number | null;
  current: number | null;
  internalResistance: number | null;
  dischargeDuration: number | null;
}

function meanOrNull(arr: number[]): number | null {
  return arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : null;
}

export function prepareMlDataset(
  dataset: ParsedDataset,
  mapping: ColumnMapping,
  options: {
    splitStrategy: SplitStrategy;
    selectedBatteryId: string;
    holdoutTestBatteryIds: string[];
    trainRatio: number;
    selectedFeatures: MlFeatureKey[];
  }
): PreparedMlDataset {
  const warnings: string[] = [];
  const { batteryIds, isAssumedSingleBattery } = extractBatteryIds(dataset, mapping);
  const available = getAvailableMlFeatures(mapping);
  const selectedFeatures = options.selectedFeatures.filter((f) => available.includes(f));

  const cycleCol = mapping.cycleNumber;
  const capCol = mapping.dischargeCapacity;

  if (!cycleCol || !capCol || selectedFeatures.length === 0) {
    return {
      splitStrategy: options.splitStrategy,
      validationLabel: 'Unavailable — map Cycle Number, Discharge Capacity, and ≥ 1 feature',
      selectedFeatures,
      trainSamples: [],
      testSamples: [],
      allSamples: [],
      trainBatteryIds: [],
      testBatteryIds: [],
      droppedInvalidTarget: 0,
      droppedMissingFeatures: 0,
      duplicateCyclesAggregated: 0,
      referenceCapacityAh: null,
      maxObservedCycle: null,
      minObservedCycle: null,
      warnings: ['Cycle Number, Discharge Capacity, and at least one input feature are required.'],
    };
  }

  // Decide which batteries to include
  const effectiveStrategy: SplitStrategy =
    options.splitStrategy === 'battery-holdout' && batteryIds.length > 1
      ? 'battery-holdout'
      : 'chronological';

  const activeBatteryIds =
    effectiveStrategy === 'battery-holdout'
      ? batteryIds
      : [batteryIds.includes(options.selectedBatteryId) ? options.selectedBatteryId : batteryIds[0]];

  let droppedInvalidTarget = 0;
  let duplicateCyclesAggregated = 0;

  // Group raw rows by (batteryId, cycle) preserving raw records untouched
  const perBattery = new Map<
    string,
    Map<
      number,
      {
        cap: number[];
        chg: number[];
        temp: number[];
        volt: number[];
        curr: number[];
        res: number[];
        dur: number[];
      }
    >
  >();

  for (const row of dataset.rawRows) {
    const bId = isAssumedSingleBattery
      ? ASSUMED_SINGLE_BATTERY_ID
      : (row[mapping.batteryId!] ?? '').trim();
    if (!activeBatteryIds.includes(bId)) continue;

    const cycleVal = parseStrictNumber(row[cycleCol]);
    const capVal = parseStrictNumber(row[capCol]);

    if (cycleVal === null || capVal === null || capVal < 0) {
      droppedInvalidTarget += 1;
      continue;
    }

    let bMap = perBattery.get(bId);
    if (!bMap) {
      bMap = new Map();
      perBattery.set(bId, bMap);
    }

    let acc = bMap.get(cycleVal);
    if (!acc) {
      acc = { cap: [], chg: [], temp: [], volt: [], curr: [], res: [], dur: [] };
      bMap.set(cycleVal, acc);
    }
    acc.cap.push(capVal);

    const pushIf = (col: string | null, target: number[]) => {
      if (!col) return;
      const v = parseStrictNumber(row[col]);
      if (v !== null) target.push(v);
    };
    pushIf(mapping.chargeCapacity, acc.chg);
    pushIf(mapping.temperature, acc.temp);
    pushIf(mapping.voltage, acc.volt);
    pushIf(mapping.current, acc.curr);
    pushIf(mapping.internalResistance, acc.res);
    pushIf(mapping.dischargeDuration, acc.dur);
  }

  // Convert to chronologically sorted cycle records per battery and build lag-1 feature strictly from past cycle
  const allSamples: PreparedSample[] = [];
  let droppedMissingFeatures = 0;

  for (const bId of activeBatteryIds) {
    const bMap = perBattery.get(bId);
    if (!bMap) continue;
    const sortedCycles = Array.from(bMap.entries()).sort((a, b) => a[0] - b[0]);

    const cycleRecords: CycleRecord[] = sortedCycles.map(([cycle, acc]) => {
      if (acc.cap.length > 1) duplicateCyclesAggregated += 1;
      return {
        batteryId: bId,
        cycle,
        dischargeCapacity: acc.cap.reduce((a, b) => a + b, 0) / acc.cap.length,
        chargeCapacity: meanOrNull(acc.chg),
        temperature: meanOrNull(acc.temp),
        voltage: meanOrNull(acc.volt),
        current: meanOrNull(acc.curr),
        internalResistance: meanOrNull(acc.res),
        dischargeDuration: meanOrNull(acc.dur),
      };
    });

    for (let i = 0; i < cycleRecords.length; i += 1) {
      const rec = cycleRecords[i];
      // Strictly past lag-1 discharge capacity (never future!)
      const prevCap = i > 0 ? cycleRecords[i - 1].dischargeCapacity : null;

      const candidateMap: Record<MlFeatureKey, number | null> = {
        cycleNumber: rec.cycle,
        previousDischargeCapacity: prevCap,
        chargeCapacity: rec.chargeCapacity,
        temperature: rec.temperature,
        voltage: rec.voltage,
        current: rec.current,
        internalResistance: rec.internalResistance,
        dischargeDuration: rec.dischargeDuration,
      };

      let missingRequired = false;
      const featureRecord = {} as Record<MlFeatureKey, number>;
      for (const fKey of selectedFeatures) {
        const val = candidateMap[fKey];
        if (val === null || !Number.isFinite(val)) {
          missingRequired = true;
          break;
        }
        featureRecord[fKey] = val;
      }

      if (missingRequired) {
        droppedMissingFeatures += 1;
        continue;
      }

      allSamples.push({
        batteryId: rec.batteryId,
        cycle: rec.cycle,
        targetCapacityAh: rec.dischargeCapacity,
        features: featureRecord,
      });
    }
  }

  if (duplicateCyclesAggregated > 0) {
    warnings.push(
      `${duplicateCyclesAggregated} cycle(s) had duplicate/multiple measurements and were aggregated by mean without deleting raw rows.`
    );
  }
  if (droppedInvalidTarget > 0) {
    warnings.push(`${droppedInvalidTarget} row(s) excluded due to missing, non-numeric, or negative discharge capacity.`);
  }
  if (droppedMissingFeatures > 0) {
    warnings.push(
      `${droppedMissingFeatures} cycle(s) excluded because one or more selected input features were unavailable (including Cycle 1 when lag-1 Previous Discharge Capacity is selected).`
    );
  }

  // Leakage-free splitting
  let trainSamples: PreparedSample[] = [];
  let testSamples: PreparedSample[] = [];
  let trainBatteryIds: string[] = [];
  let testBatteryIds: string[] = [];
  let validationLabel = '';

  if (effectiveStrategy === 'battery-holdout') {
    const validTestIds = options.holdoutTestBatteryIds.filter((id) => batteryIds.includes(id));
    testBatteryIds = validTestIds.length > 0 && validTestIds.length < batteryIds.length
      ? validTestIds
      : [batteryIds[batteryIds.length - 1]];
    trainBatteryIds = batteryIds.filter((id) => !testBatteryIds.includes(id));

    trainSamples = allSamples.filter((s) => trainBatteryIds.includes(s.batteryId));
    testSamples = allSamples.filter((s) => testBatteryIds.includes(s.batteryId));
    validationLabel = `Battery-wise holdout (Train: ${trainBatteryIds.join(', ')} · Test: ${testBatteryIds.join(', ')})`;
  } else {
    const clampedRatio = Math.max(0.5, Math.min(0.9, options.trainRatio));
    const sorted = [...allSamples].sort((a, b) => a.cycle - b.cycle);
    const splitIdx = Math.floor(sorted.length * clampedRatio);
    trainSamples = sorted.slice(0, splitIdx);
    testSamples = sorted.slice(splitIdx);
    trainBatteryIds = activeBatteryIds;
    testBatteryIds = activeBatteryIds;
    validationLabel = `Chronological split (${Math.round(clampedRatio * 100)}% earliest cycles train / ${Math.round((1 - clampedRatio) * 100)}% latest cycles test)`;
  }

  if (allSamples.length < 20 || testSamples.length < 5) {
    warnings.push(
      `Small dataset warning: ${allSamples.length} usable sample(s) (${trainSamples.length} train / ${testSamples.length} test). Held-out evaluation metrics may be unstable.`
    );
  }

  const cycles = allSamples.map((s) => s.cycle);
  const minObservedCycle = cycles.length > 0 ? Math.min(...cycles) : null;
  const maxObservedCycle = cycles.length > 0 ? Math.max(...cycles) : null;

  // Reference capacity for SOH estimation: first valid target capacity of the primary/test battery
  const refBatteryId = testBatteryIds[0] ?? activeBatteryIds[0];
  const refBatterySamples = allSamples
    .filter((s) => s.batteryId === refBatteryId)
    .sort((a, b) => a.cycle - b.cycle);
  const referenceCapacityAh =
    refBatterySamples.length > 0 && refBatterySamples[0].targetCapacityAh > 0
      ? refBatterySamples[0].targetCapacityAh
      : null;

  return {
    splitStrategy: effectiveStrategy,
    validationLabel,
    selectedFeatures,
    trainSamples,
    testSamples,
    allSamples,
    trainBatteryIds,
    testBatteryIds,
    droppedInvalidTarget,
    droppedMissingFeatures,
    duplicateCyclesAggregated,
    referenceCapacityAh,
    maxObservedCycle,
    minObservedCycle,
    warnings,
  };
}

export function isNonEmptyCsvCell(raw: string | undefined): boolean {
  return !isMissingValue(raw);
}
