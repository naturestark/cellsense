import type { CycleDegradationPoint } from '../../types/batteryAnalysis';
import type { EarlyLateComparison, RollingPoint } from '../../types/advancedAnalytics';

/**
 * Computes trailing moving average and rolling OLS degradation rate (Ah lost per cycle)
 * over sliding windows of sorted valid cycle points.
 */
export function computeRollingAnalysis(
  series: CycleDegradationPoint[],
  windowSize = 5
): RollingPoint[] {
  const w = Math.max(2, Math.min(25, Math.round(windowSize)));
  return series.map((pt, idx) => {
    if (idx + 1 < w) {
      return {
        cycle: pt.cycle,
        measuredCapacityAh: pt.measuredCapacityAh,
        movingAvgCapacityAh: null,
        rollingFadeRateAhPerCycle: null,
      };
    }

    const slice = series.slice(idx - w + 1, idx + 1);
    const meanCap = slice.reduce((s, p) => s + p.measuredCapacityAh, 0) / w;
    const meanCyc = slice.reduce((s, p) => s + p.cycle, 0) / w;

    let cov = 0;
    let varCyc = 0;
    for (const item of slice) {
      const dc = item.cycle - meanCyc;
      cov += dc * (item.measuredCapacityAh - meanCap);
      varCyc += dc * dc;
    }

    // Positive fade rate means capacity decreases as cycle increases
    const rollingFadeRateAhPerCycle = varCyc > 1e-12 ? -(cov / varCyc) : null;

    return {
      cycle: pt.cycle,
      measuredCapacityAh: pt.measuredCapacityAh,
      movingAvgCapacityAh: meanCap,
      rollingFadeRateAhPerCycle,
    };
  });
}

export function compareEarlyVsLateDegradation(
  series: CycleDegradationPoint[],
  referenceCapacityAh: number | null
): EarlyLateComparison {
  if (series.length < 6) {
    return {
      sufficientData: false,
      earlyCycleCount: series.length,
      lateCycleCount: 0,
      earlyRateAhPerCycle: null,
      lateRateAhPerCycle: null,
      earlyRatePctPerCycle: null,
      lateRatePctPerCycle: null,
      rateRatioLateOverEarly: null,
      note: `Insufficient data (${series.length} valid cycles). Requires at least 6 valid cycles to compare early-life and later-life degradation rates.`,
    };
  }

  const mid = Math.floor(series.length / 2);
  const early = series.slice(0, mid);
  const late = series.slice(mid);

  const earlySpan = early[early.length - 1].cycle - early[0].cycle;
  const lateSpan = late[late.length - 1].cycle - late[0].cycle;

  const earlyRateAhPerCycle =
    earlySpan > 0 ? (early[0].measuredCapacityAh - early[early.length - 1].measuredCapacityAh) / earlySpan : null;
  const lateRateAhPerCycle =
    lateSpan > 0 ? (late[0].measuredCapacityAh - late[late.length - 1].measuredCapacityAh) / lateSpan : null;

  const earlyRatePctPerCycle =
    earlyRateAhPerCycle !== null && referenceCapacityAh && referenceCapacityAh > 0
      ? (earlyRateAhPerCycle / referenceCapacityAh) * 100
      : null;
  const lateRatePctPerCycle =
    lateRateAhPerCycle !== null && referenceCapacityAh && referenceCapacityAh > 0
      ? (lateRateAhPerCycle / referenceCapacityAh) * 100
      : null;

  const rateRatioLateOverEarly =
    earlyRateAhPerCycle !== null && lateRateAhPerCycle !== null && Math.abs(earlyRateAhPerCycle) > 1e-9
      ? lateRateAhPerCycle / earlyRateAhPerCycle
      : null;

  return {
    sufficientData: true,
    earlyCycleCount: early.length,
    lateCycleCount: late.length,
    earlyRateAhPerCycle,
    lateRateAhPerCycle,
    earlyRatePctPerCycle,
    lateRatePctPerCycle,
    rateRatioLateOverEarly,
    note: `Split at midpoint: early half (${early[0].cycle}–${early[early.length - 1].cycle}, n=${early.length}) vs. late half (${late[0].cycle}–${late[late.length - 1].cycle}, n=${late.length}).`,
  };
}
