import type { DetectedAnomaly, RiskIndicatorLevel } from '../../types/anomalyDetection';

export const MIN_OBSERVATIONS_FOR_RISK = 4;

/**
 * Transparent rule-based research indicator classification.
 * Never represents a certified failure probability or safety certification.
 */
export function classifyRiskIndicator(
  observationsAnalysed: number,
  anomalies: DetectedAnomaly[]
): { level: RiskIndicatorLevel; rationale: string } {
  if (observationsAnalysed < MIN_OBSERVATIONS_FOR_RISK) {
    return {
      level: 'Insufficient Data',
      rationale: `Only ${observationsAnalysed} valid observation(s) available (requires at least ${MIN_OBSERVATIONS_FOR_RISK} valid observations for statistical/trend evaluation).`,
    };
  }

  if (anomalies.length === 0) {
    return {
      level: 'Normal',
      rationale: `No configured statistical or consecutive-cycle anomaly rules were triggered across ${observationsAnalysed} valid observations.`,
    };
  }

  const significantCount = anomalies.filter((a) => a.severity === 'significant').length;
  const distinctCategories = new Set(anomalies.map((a) => a.category)).size;

  if (significantCount >= 1 || anomalies.length >= 3 || distinctCategories >= 2) {
    return {
      level: 'Elevated',
      rationale: `${anomalies.length} anomaly indicator(s) triggered (${significantCount} significant deviation(s) across ${distinctCategories} category/categories). Warrants manual inspection of raw records; does not prove impending failure.`,
    };
  }

  return {
    level: 'Monitor',
    rationale: `${anomalies.length} moderate anomaly indicator(s) triggered across ${observationsAnalysed} observations. Inspect flagged cycle(s) for noise, test-protocol shifts, or early degradation.`,
  };
}
