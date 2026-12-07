import type { BatteryDegradationResult } from '../../types/batteryAnalysis';
import type {
  BatteryLabComparisonRow,
  EarlyLateComparison,
  IqrSummary,
  ResearchInsight,
} from '../../types/advancedAnalytics';
import { calculateSpearmanCorrelation } from './correlationService';

/**
 * Deterministic, rule-based Research Intelligence generator (zero external AI APIs).
 * Every statement is strictly grounded in calculated values with explicit sample size and caveats.
 */
export function generateResearchInsights(params: {
  degradation: BatteryDegradationResult;
  earlyLate: EarlyLateComparison;
  comparisonRows: BatteryLabComparisonRow[];
  iqrSummaries: IqrSummary[];
}): ResearchInsight[] {
  const { degradation, earlyLate, comparisonRows, iqrSummaries } = params;
  const insights: ResearchInsight[] = [];

  if (degradation.validCycleCount < 2) {
    return [
      {
        id: 'ins-insufficient',
        category: 'Data Quality',
        statement: 'Insufficient data: at least 2 valid discharge cycles are required to generate quantitative degradation insights.',
        sampleSize: `n = ${degradation.validCycleCount} cycle(s)`,
        caution: 'Upload and map a cycling CSV dataset with multiple valid cycles.',
      },
    ];
  }

  if (degradation.totalCapacityFadePercent !== null) {
    insights.push({
      id: 'ins-fade',
      category: 'Degradation',
      statement: `Measured capacity for ${degradation.batteryId} decreased by ${degradation.totalCapacityFadePercent.toFixed(2)}% relative to its active reference capacity (${degradation.referenceCapacityAh?.toFixed(4)} Ah) across ${degradation.validCycleCount} valid cycles.`,
      sampleSize: `n = ${degradation.validCycleCount} valid cycles`,
      caution: 'Capacity fade percentage depends directly on the selected reference capacity definition.',
    });
  }

  if (earlyLate.sufficientData && earlyLate.earlyRateAhPerCycle !== null && earlyLate.lateRateAhPerCycle !== null) {
    const dir =
      earlyLate.lateRateAhPerCycle > earlyLate.earlyRateAhPerCycle
        ? 'higher'
        : earlyLate.lateRateAhPerCycle < earlyLate.earlyRateAhPerCycle
        ? 'lower'
        : 'equal';
    insights.push({
      id: 'ins-early-late',
      category: 'Degradation',
      statement: `Later-life average degradation rate (${earlyLate.lateRateAhPerCycle.toFixed(5)} Ah/cycle) is ${dir} than early-life rate (${earlyLate.earlyRateAhPerCycle.toFixed(5)} Ah/cycle).`,
      sampleSize: `Early n = ${earlyLate.earlyCycleCount}, Late n = ${earlyLate.lateCycleCount}`,
      caution: 'Observational rate changes do not by themselves prove a specific chemical knee mechanism.',
    });
  }

  if (comparisonRows.length >= 2) {
    const validRet = comparisonRows.filter((r) => r.capacityRetentionPercent !== null);
    if (validRet.length >= 2) {
      const sorted = [...validRet].sort((a, b) => (b.capacityRetentionPercent ?? 0) - (a.capacityRetentionPercent ?? 0));
      insights.push({
        id: 'ins-compare',
        category: 'Comparison',
        statement: `Among selected batteries, ${sorted[0].batteryId} shows a higher final measured capacity retention (${sorted[0].capacityRetentionPercent?.toFixed(2)}%) than ${sorted[sorted.length - 1].batteryId} (${sorted[sorted.length - 1].capacityRetentionPercent?.toFixed(2)}%).`,
        sampleSize: `${validRet.length} batteries compared`,
        caution: 'Verify cycle count, chemistry, and thermal protocol compatibility before interpreting differences.',
      });
    }
  }

  if (degradation.temperatureSummary.available && degradation.temperatureSummary.tempCapacityCorrelationR !== null) {
    const tPts = degradation.cycleSeries.filter((p) => p.temperatureC !== null);
    const sp = calculateSpearmanCorrelation(
      tPts.map((p) => p.temperatureC as number),
      tPts.map((p) => p.measuredCapacityAh)
    );
    const r = degradation.temperatureSummary.tempCapacityCorrelationR;
    const sign = r > 0.15 ? 'positive' : r < -0.15 ? 'negative' : 'weak';
    insights.push({
      id: 'ins-temp',
      category: 'Temperature',
      statement: `A ${sign} linear association (Pearson r = ${r.toFixed(3)}${sp.rho !== null ? `, Spearman ρ = ${sp.rho.toFixed(3)}` : ''}) was observed between available temperature and discharge capacity measurements.`,
      sampleSize: `n = ${degradation.temperatureSummary.pairedPointCount} paired cycles`,
      caution: 'Statistical correlation does not prove causation; temperature readings may reflect ambient chamber setpoints or discharge self-heating.',
    });
  }

  if (degradation.resistanceSummary.available && degradation.resistanceSummary.resistanceChangePercent !== null) {
    insights.push({
      id: 'ins-res',
      category: 'Resistance',
      statement: `Recorded internal resistance changed by ${degradation.resistanceSummary.resistanceChangePercent >= 0 ? '+' : ''}${degradation.resistanceSummary.resistanceChangePercent.toFixed(2)}% over the analysed cycle span (${degradation.resistanceSummary.firstCycleResistanceOhm?.toFixed(4)} Ω to ${degradation.resistanceSummary.lastCycleResistanceOhm?.toFixed(4)} Ω).`,
      sampleSize: `n = ${degradation.resistanceSummary.sampleCount} resistance measurements`,
      caution: 'Resistance interpretation depends on measurement SOC, temperature, and EIS/pulse protocol.',
    });
  }

  const totalOutliers = iqrSummaries.reduce((s, q) => s + q.outlierCount, 0);
  if (iqrSummaries.length > 0) {
    insights.push({
      id: 'ins-outliers',
      category: 'Data Quality',
      statement:
        totalOutliers > 0
          ? `1.5×IQR inspection flagged ${totalOutliers} value(s) across ${iqrSummaries.length} numeric column(s) for manual scientific review.`
          : `No values exceeded standard 1.5×IQR fences across ${iqrSummaries.length} inspected numeric column(s).`,
      sampleSize: `${iqrSummaries.length} numeric columns`,
      caution: 'Flagged IQR outliers are preserved untouched and are not automatically treated as measurement errors.',
    });
  }

  return insights;
}
