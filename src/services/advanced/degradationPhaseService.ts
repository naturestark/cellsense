import type { CycleDegradationPoint } from '../../types/batteryAnalysis';
import type { DegradationPhaseResult } from '../../types/advancedAnalytics';
import { computeRollingAnalysis } from './rollingAnalysisService';

function medianOf(values: number[]): number {
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 === 0 ? (s[mid - 1] + s[mid]) / 2 : s[mid];
}

/**
 * Transparent rule-based degradation phase exploration.
 * Never assumes every battery exhibits 3 phases; explicitly reports when data is insufficient.
 */
export function analyzeDegradationPhases(series: CycleDegradationPoint[]): DegradationPhaseResult {
  const ruleSummary =
    'Transparent heuristic rules: requires ≥ 12 valid cycles. Initial adjustment checks first 15% of cycles for capacity rise (> +0.5%) or >1.5× baseline fade; gradual degradation reflects middle-50% median rolling rate; accelerated degradation triggers only if final-25% median rolling fade exceeds 1.5× middle-50% baseline and is positive.';

  if (series.length < 12) {
    return {
      sufficientData: false,
      sampleCount: series.length,
      ruleSummary,
      phases: [],
    };
  }

  const rolling = computeRollingAnalysis(series, Math.min(5, Math.max(3, Math.floor(series.length / 6))));
  const validRates = rolling
    .map((r) => ({ cycle: r.cycle, rate: r.rollingFadeRateAhPerCycle }))
    .filter((x): x is { cycle: number; rate: number } => x.rate !== null);

  if (validRates.length < 6) {
    return { sufficientData: false, sampleCount: series.length, ruleSummary, phases: [] };
  }

  const n = validRates.length;
  const earlyEnd = Math.max(2, Math.floor(n * 0.2));
  const lateStart = Math.min(n - 2, Math.floor(n * 0.75));

  const earlyRates = validRates.slice(0, earlyEnd).map((x) => x.rate);
  const midRates = validRates.slice(earlyEnd, lateStart).map((x) => x.rate);
  const lateRates = validRates.slice(lateStart).map((x) => x.rate);

  const midMedian = midRates.length > 0 ? medianOf(midRates) : medianOf(validRates.map((x) => x.rate));
  const earlyMedian = medianOf(earlyRates);
  const lateMedian = medianOf(lateRates);

  const initSliceEnd = Math.max(2, Math.floor(series.length * 0.15));
  const initDeltaPct =
    series[0].measuredCapacityAh > 0
      ? ((series[initSliceEnd].measuredCapacityAh - series[0].measuredCapacityAh) / series[0].measuredCapacityAh) * 100
      : 0;

  const initialObserved =
    initDeltaPct > 0.5 || (midMedian > 1e-6 && earlyMedian > 1.5 * midMedian);
  const gradualObserved = midRates.length >= 2 && midMedian > 0;
  const acceleratedObserved =
    lateRates.length >= 2 && midMedian > 1e-6 && lateMedian > 1.5 * midMedian && lateMedian > 0;

  return {
    sufficientData: true,
    sampleCount: series.length,
    ruleSummary,
    phases: [
      {
        phase: 'Initial Capacity Adjustment',
        observed: initialObserved,
        cycleRange: `Cycles ${series[0].cycle}–${series[initSliceEnd].cycle}`,
        evidence: initialObserved
          ? `Early change of ${initDeltaPct >= 0 ? '+' : ''}${initDeltaPct.toFixed(2)}% (early median rate ${earlyMedian.toFixed(5)} Ah/cyc vs. middle baseline ${midMedian.toFixed(5)} Ah/cyc).`
          : `Not statistically distinct under current rule (early change ${initDeltaPct.toFixed(2)}%, early median rate ${earlyMedian.toFixed(5)} Ah/cyc).`,
      },
      {
        phase: 'Gradual Capacity Degradation',
        observed: gradualObserved,
        cycleRange: `Cycles ${validRates[earlyEnd].cycle}–${validRates[Math.max(earlyEnd, lateStart - 1)].cycle}`,
        evidence: gradualObserved
          ? `Observed middle-interval median fade rate of ${midMedian.toFixed(5)} Ah/cycle (n=${midRates.length} windows).`
          : `No consistent positive fade detected in middle interval (median ${midMedian.toFixed(5)} Ah/cycle).`,
      },
      {
        phase: 'Accelerated Capacity Degradation',
        observed: acceleratedObserved,
        cycleRange: `Cycles ${validRates[lateStart].cycle}–${validRates[n - 1].cycle}`,
        evidence: acceleratedObserved
          ? `Late-stage median fade (${lateMedian.toFixed(5)} Ah/cycle) exceeds 1.5× middle baseline (${midMedian.toFixed(5)} Ah/cycle).`
          : `Not observed in this cycle range (late median ${lateMedian.toFixed(5)} Ah/cycle vs. 1.5× threshold ${(1.5 * midMedian).toFixed(5)} Ah/cycle).`,
      },
    ],
  };
}
