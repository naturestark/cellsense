import type { ColumnMapping, ParsedDataset } from '../../types/dataset';
import type {
  AnomalyCategory,
  AnomalyDetectionSettings,
  AnomalyMeasurementKey,
  BatteryRiskAssessment,
  CycleMeasurementPoint,
  DetectedAnomaly,
} from '../../types/anomalyDetection';
import { ANOMALY_MEASUREMENT_META } from '../../types/anomalyDetection';
import { parseStrictNumber } from '../statisticsService';
import { ASSUMED_SINGLE_BATTERY_ID, extractBatteryIds } from '../degradationService';
import { classifyRiskIndicator, MIN_OBSERVATIONS_FOR_RISK } from './riskIndicatorService';

function quantileSorted(sorted: number[], p: number): number {
  const pos = (sorted.length - 1) * p;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return lo === hi ? sorted[lo] : sorted[lo] + (pos - lo) * (sorted[hi] - sorted[lo]);
}

interface RawPoint {
  cycle: number;
  value: number;
  rawRowIndex: number;
  rawRow: Record<string, string>;
}

/**
 * Computes Z-score outliers strictly over valid finite numeric points.
 * Safely returns [] when n < 4 or variance is zero.
 */
export function detectZScoreOutliers(
  points: RawPoint[],
  threshold: number
): Array<{ point: RawPoint; zScore: number; mean: number; stdDev: number; severity: 'moderate' | 'significant' }> {
  const n = points.length;
  if (n < MIN_OBSERVATIONS_FOR_RISK || !Number.isFinite(threshold) || threshold <= 0) return [];
  const vals = points.map((p) => p.value);
  const mean = vals.reduce((a, b) => a + b, 0) / n;
  const variance = vals.reduce((s, v) => s + (v - mean) ** 2, 0) / (n - 1);
  const stdDev = Math.sqrt(variance);
  if (stdDev < 1e-12 || !Number.isFinite(stdDev)) return [];

  const out: Array<{ point: RawPoint; zScore: number; mean: number; stdDev: number; severity: 'moderate' | 'significant' }> = [];
  for (const pt of points) {
    const z = (pt.value - mean) / stdDev;
    if (Math.abs(z) > threshold) {
      out.push({
        point: pt,
        zScore: z,
        mean,
        stdDev,
        severity: Math.abs(z) > threshold + 1.0 ? 'significant' : 'moderate',
      });
    }
  }
  return out;
}

/**
 * Computes IQR outliers strictly over valid finite numeric points.
 * Safely returns [] when n < 4 or IQR is zero.
 */
export function detectIqrOutliersForPoints(
  points: RawPoint[],
  multiplier: number
): Array<{ point: RawPoint; fence: number; direction: 'low' | 'high'; iqr: number; severity: 'moderate' | 'significant' }> {
  const n = points.length;
  if (n < MIN_OBSERVATIONS_FOR_RISK || !Number.isFinite(multiplier) || multiplier <= 0) return [];
  const sorted = points.map((p) => p.value).sort((a, b) => a - b);
  const q1 = quantileSorted(sorted, 0.25);
  const q3 = quantileSorted(sorted, 0.75);
  const iqr = q3 - q1;
  if (iqr < 1e-12 || !Number.isFinite(iqr)) return [];

  const lo = q1 - multiplier * iqr;
  const hi = q3 + multiplier * iqr;
  const extremeLo = q1 - 2 * multiplier * iqr;
  const extremeHi = q3 + 2 * multiplier * iqr;

  const out: Array<{ point: RawPoint; fence: number; direction: 'low' | 'high'; iqr: number; severity: 'moderate' | 'significant' }> = [];
  for (const pt of points) {
    if (pt.value < lo) {
      out.push({
        point: pt,
        fence: lo,
        direction: 'low',
        iqr,
        severity: pt.value < extremeLo ? 'significant' : 'moderate',
      });
    } else if (pt.value > hi) {
      out.push({
        point: pt,
        fence: hi,
        direction: 'high',
        iqr,
        severity: pt.value > extremeHi ? 'significant' : 'moderate',
      });
    }
  }
  return out;
}

export function analyzeBatteryAnomalies(
  dataset: ParsedDataset,
  mapping: ColumnMapping,
  batteryId: string,
  settings: AnomalyDetectionSettings
): BatteryRiskAssessment {
  const { isAssumedSingleBattery } = extractBatteryIds(dataset, mapping);
  const cycleCol = mapping.cycleNumber;

  const emptyResult = (reason: string): BatteryRiskAssessment => ({
    batteryId,
    sufficientData: false,
    observationsAnalysed: 0,
    validCyclesAnalysed: 0,
    totalAnomalies: 0,
    affectedCyclesCount: 0,
    affectedCycles: [],
    mostFrequentCategory: 'None',
    riskLevel: 'Insufficient Data',
    riskRationale: reason,
    anomalies: [],
    categoryCounts: [],
    cycleTimeline: [],
    seriesByMeasurement: {},
  });

  if (!cycleCol || dataset.rowCount === 0) {
    return emptyResult('Cycle Number column must be mapped and dataset must contain rows.');
  }

  // Isolate strictly to this battery ID (never merge cycles from different batteries)
  const batteryIndexedRows: Array<{ rawRowIndex: number; rawRow: Record<string, string>; cycle: number }> = [];
  for (let i = 0; i < dataset.rawRows.length; i += 1) {
    const row = dataset.rawRows[i];
    const rowBat = isAssumedSingleBattery
      ? ASSUMED_SINGLE_BATTERY_ID
      : (row[mapping.batteryId!] ?? '').trim();
    if (rowBat !== batteryId) continue;
    const cyc = parseStrictNumber(row[cycleCol]);
    if (cyc === null) continue;
    batteryIndexedRows.push({ rawRowIndex: i + 1, rawRow: row, cycle: cyc });
  }

  batteryIndexedRows.sort((a, b) => a.cycle - b.cycle);

  const anomalies: DetectedAnomaly[] = [];
  let totalObservations = 0;
  const distinctValidCycles = new Set<number>();
  const seriesByMeasurement: Partial<Record<AnomalyMeasurementKey, CycleMeasurementPoint[]>> = {};

  for (const mKey of settings.selectedMeasurements) {
    const colName = mapping[mKey];
    if (!colName) continue;
    const meta = ANOMALY_MEASUREMENT_META[mKey];

    const points: RawPoint[] = [];
    for (const item of batteryIndexedRows) {
      const val = parseStrictNumber(item.rawRow[colName]);
      if (val === null) continue;
      points.push({
        cycle: item.cycle,
        value: val,
        rawRowIndex: item.rawRowIndex,
        rawRow: item.rawRow,
      });
      distinctValidCycles.add(item.cycle);
    }

    if (points.length === 0) continue;
    totalObservations += points.length;

    const flaggedCycleSet = new Set<number>();

    // A. Statistical Outlier Detection
    if (settings.enabledRules.statisticalOutliers) {
      if (settings.statisticalMethod === 'z-score') {
        const zHits = detectZScoreOutliers(points, settings.zScoreThreshold);
        for (const hit of zHits) {
          flaggedCycleSet.add(hit.point.cycle);
          anomalies.push({
            id: `z-${batteryId}-${mKey}-${hit.point.rawRowIndex}`,
            batteryId,
            cycle: hit.point.cycle,
            rawRowIndex: hit.point.rawRowIndex,
            rawRow: hit.point.rawRow,
            measurementKey: mKey,
            measurementLabel: meta.label,
            unit: meta.unit,
            measuredValue: hit.point.value,
            detectionMethod: 'Z-Score',
            category: meta.category,
            thresholdLabel: `|z| > ${settings.zScoreThreshold.toFixed(1)}`,
            severity: hit.severity,
            status: 'Flagged Anomaly',
            explanation: `${meta.label} = ${hit.point.value.toFixed(4)} ${meta.unit} (z = ${hit.zScore.toFixed(2)}, mean = ${hit.mean.toFixed(4)}, s = ${hit.stdDev.toFixed(4)}, n = ${points.length}).`,
          });
        }
      } else {
        const iqrHits = detectIqrOutliersForPoints(points, settings.iqrMultiplier);
        for (const hit of iqrHits) {
          flaggedCycleSet.add(hit.point.cycle);
          anomalies.push({
            id: `iqr-${batteryId}-${mKey}-${hit.point.rawRowIndex}`,
            batteryId,
            cycle: hit.point.cycle,
            rawRowIndex: hit.point.rawRowIndex,
            rawRow: hit.point.rawRow,
            measurementKey: mKey,
            measurementLabel: meta.label,
            unit: meta.unit,
            measuredValue: hit.point.value,
            detectionMethod: 'IQR',
            category: meta.category,
            thresholdLabel: `${settings.iqrMultiplier.toFixed(1)}×IQR`,
            severity: hit.severity,
            status: 'Flagged Anomaly',
            explanation: `${meta.label} = ${hit.point.value.toFixed(4)} ${meta.unit} exceeded ${hit.direction} fence ${hit.fence.toFixed(4)} ${meta.unit} (IQR = ${hit.iqr.toFixed(4)}, n = ${points.length}).`,
          });
        }
      }
    }

    // B. Trend-Based Consecutive-Cycle Anomaly Detection
    for (let i = 1; i < points.length; i += 1) {
      const prev = points[i - 1];
      const curr = points[i];
      if (curr.cycle <= prev.cycle) continue;

      if (mKey === 'dischargeCapacity' && settings.enabledRules.suddenCapacityDrop && prev.value > 0) {
        const dropPct = ((prev.value - curr.value) / prev.value) * 100;
        if (dropPct >= settings.trendThresholds.capacityDropPct) {
          flaggedCycleSet.add(curr.cycle);
          anomalies.push({
            id: `tr-cap-${batteryId}-${curr.rawRowIndex}`,
            batteryId,
            cycle: curr.cycle,
            rawRowIndex: curr.rawRowIndex,
            rawRow: curr.rawRow,
            measurementKey: mKey,
            measurementLabel: meta.label,
            unit: meta.unit,
            measuredValue: curr.value,
            detectionMethod: 'Trend Rule',
            category: meta.category,
            thresholdLabel: `Drop ≥ ${settings.trendThresholds.capacityDropPct}%`,
            severity: dropPct >= settings.trendThresholds.capacityDropPct * 2 ? 'significant' : 'moderate',
            status: 'Flagged Anomaly',
            explanation: `Sudden discharge capacity reduction of ${dropPct.toFixed(2)}% from Cycle ${prev.cycle} (${prev.value.toFixed(4)} Ah) to Cycle ${curr.cycle} (${curr.value.toFixed(4)} Ah).`,
          });
        }
      }

      if (mKey === 'temperature' && settings.enabledRules.unusualTempIncrease) {
        const deltaC = curr.value - prev.value;
        if (deltaC >= settings.trendThresholds.tempIncreaseC) {
          flaggedCycleSet.add(curr.cycle);
          anomalies.push({
            id: `tr-temp-${batteryId}-${curr.rawRowIndex}`,
            batteryId,
            cycle: curr.cycle,
            rawRowIndex: curr.rawRowIndex,
            rawRow: curr.rawRow,
            measurementKey: mKey,
            measurementLabel: meta.label,
            unit: meta.unit,
            measuredValue: curr.value,
            detectionMethod: 'Trend Rule',
            category: meta.category,
            thresholdLabel: `Rise ≥ +${settings.trendThresholds.tempIncreaseC} °C`,
            severity: deltaC >= settings.trendThresholds.tempIncreaseC * 2 ? 'significant' : 'moderate',
            status: 'Flagged Anomaly',
            explanation: `Unusual temperature increase of +${deltaC.toFixed(2)} °C from Cycle ${prev.cycle} (${prev.value.toFixed(2)} °C) to Cycle ${curr.cycle} (${curr.value.toFixed(2)} °C).`,
          });
        }
      }

      if (mKey === 'internalResistance' && settings.enabledRules.suddenResistanceIncrease && prev.value > 0) {
        const incPct = ((curr.value - prev.value) / prev.value) * 100;
        if (incPct >= settings.trendThresholds.resistanceIncreasePct) {
          flaggedCycleSet.add(curr.cycle);
          anomalies.push({
            id: `tr-res-${batteryId}-${curr.rawRowIndex}`,
            batteryId,
            cycle: curr.cycle,
            rawRowIndex: curr.rawRowIndex,
            rawRow: curr.rawRow,
            measurementKey: mKey,
            measurementLabel: meta.label,
            unit: meta.unit,
            measuredValue: curr.value,
            detectionMethod: 'Trend Rule',
            category: meta.category,
            thresholdLabel: `Increase ≥ +${settings.trendThresholds.resistanceIncreasePct}%`,
            severity: incPct >= settings.trendThresholds.resistanceIncreasePct * 2 ? 'significant' : 'moderate',
            status: 'Flagged Anomaly',
            explanation: `Sudden internal resistance increase of +${incPct.toFixed(2)}% from Cycle ${prev.cycle} (${prev.value.toFixed(4)} Ω) to Cycle ${curr.cycle} (${curr.value.toFixed(4)} Ω).`,
          });
        }
      }

      if (mKey === 'voltage' && settings.enabledRules.unexpectedVoltageVariation) {
        const deltaV = Math.abs(curr.value - prev.value);
        if (deltaV >= settings.trendThresholds.voltageDeltaV) {
          flaggedCycleSet.add(curr.cycle);
          anomalies.push({
            id: `tr-volt-${batteryId}-${curr.rawRowIndex}`,
            batteryId,
            cycle: curr.cycle,
            rawRowIndex: curr.rawRowIndex,
            rawRow: curr.rawRow,
            measurementKey: mKey,
            measurementLabel: meta.label,
            unit: meta.unit,
            measuredValue: curr.value,
            detectionMethod: 'Trend Rule',
            category: meta.category,
            thresholdLabel: `|ΔV| ≥ ${settings.trendThresholds.voltageDeltaV} V`,
            severity: deltaV >= settings.trendThresholds.voltageDeltaV * 2 ? 'significant' : 'moderate',
            status: 'Flagged Anomaly',
            explanation: `Unexpected voltage variation of ${deltaV.toFixed(3)} V between Cycle ${prev.cycle} (${prev.value.toFixed(3)} V) and Cycle ${curr.cycle} (${curr.value.toFixed(3)} V).`,
          });
        }
      }

      if (mKey === 'dischargeDuration' && settings.enabledRules.abnormalDurationChange && prev.value > 0) {
        const chgPct = (Math.abs(curr.value - prev.value) / prev.value) * 100;
        if (chgPct >= settings.trendThresholds.durationChangePct) {
          flaggedCycleSet.add(curr.cycle);
          anomalies.push({
            id: `tr-dur-${batteryId}-${curr.rawRowIndex}`,
            batteryId,
            cycle: curr.cycle,
            rawRowIndex: curr.rawRowIndex,
            rawRow: curr.rawRow,
            measurementKey: mKey,
            measurementLabel: meta.label,
            unit: meta.unit,
            measuredValue: curr.value,
            detectionMethod: 'Trend Rule',
            category: meta.category,
            thresholdLabel: `|Δt| ≥ ${settings.trendThresholds.durationChangePct}%`,
            severity: chgPct >= settings.trendThresholds.durationChangePct * 2 ? 'significant' : 'moderate',
            status: 'Flagged Anomaly',
            explanation: `Abnormal discharge duration change of ${chgPct.toFixed(1)}% between Cycle ${prev.cycle} (${prev.value.toFixed(1)} s) and Cycle ${curr.cycle} (${curr.value.toFixed(1)} s).`,
          });
        }
      }
    }

    seriesByMeasurement[mKey] = points.map((p) => ({
      cycle: p.cycle,
      value: p.value,
      isAnomaly: flaggedCycleSet.has(p.cycle),
    }));
  }

  const affectedCycles = Array.from(new Set(anomalies.map((a) => a.cycle))).sort((a, b) => a - b);

  const catMap = new Map<AnomalyCategory, number>();
  for (const a of anomalies) {
    catMap.set(a.category, (catMap.get(a.category) ?? 0) + 1);
  }
  const categoryCounts = Array.from(catMap.entries())
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count);

  const mostFrequentCategory = categoryCounts.length > 0 ? categoryCounts[0].category : 'None';

  const timelineMap = new Map<number, number>();
  for (const a of anomalies) {
    timelineMap.set(a.cycle, (timelineMap.get(a.cycle) ?? 0) + 1);
  }
  const cycleTimeline = Array.from(timelineMap.entries())
    .map(([cycle, anomalyCount]) => ({ cycle, anomalyCount }))
    .sort((a, b) => a.cycle - b.cycle);

  const { level, rationale } = classifyRiskIndicator(totalObservations, anomalies);

  return {
    batteryId,
    sufficientData: totalObservations >= MIN_OBSERVATIONS_FOR_RISK,
    observationsAnalysed: totalObservations,
    validCyclesAnalysed: distinctValidCycles.size,
    totalAnomalies: anomalies.length,
    affectedCyclesCount: affectedCycles.length,
    affectedCycles,
    mostFrequentCategory,
    riskLevel: level,
    riskRationale: rationale,
    anomalies: anomalies.sort((a, b) => a.cycle - b.cycle),
    categoryCounts,
    cycleTimeline,
    seriesByMeasurement,
  };
}
