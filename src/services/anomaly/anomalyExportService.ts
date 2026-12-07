import type { AnomalyDetectionSettings, BatteryRiskAssessment } from '../../types/anomalyDetection';

function csvEscape(val: string | number): string {
  const s = String(val);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function buildAnomalyReportCsv(
  datasetName: string,
  assessments: BatteryRiskAssessment[],
  settings: AnomalyDetectionSettings
): string {
  const totalObs = assessments.reduce((s, a) => s + a.observationsAnalysed, 0);
  const totalAnom = assessments.reduce((s, a) => s + a.totalAnomalies, 0);
  const methodStr =
    settings.statisticalMethod === 'z-score'
      ? `Z-Score (|z| > ${settings.zScoreThreshold})`
      : `IQR (${settings.iqrMultiplier}xIQR)`;

  const headerLines = [
    '# CellSense Battery Risk & Anomaly Detection Export (Educational Research Tool — Not a Certified Safety System)',
    `# Dataset,${csvEscape(datasetName)}`,
    `# Batteries Analysed,${assessments.length}`,
    `# Total Valid Observations,${totalObs}`,
    `# Statistical Method,${csvEscape(methodStr)}`,
    `# Total Flagged Anomalies,${totalAnom}`,
    '# Limitations,"Statistical anomalies may arise from noise, protocol changes, or data-entry errors and do not prove a battery is unsafe or will fail."',
    '',
    'Battery ID,Cycle Number,Measurement Name,Measured Value,Detection Method,Threshold,Anomaly Status,Explanation',
  ];

  const dataLines: string[] = [];
  for (const assess of assessments) {
    for (const a of assess.anomalies) {
      dataLines.push(
        [
          csvEscape(a.batteryId),
          a.cycle,
          csvEscape(`${a.measurementLabel} (${a.unit})`),
          a.measuredValue.toFixed(6),
          csvEscape(a.detectionMethod),
          csvEscape(a.thresholdLabel),
          csvEscape(a.status),
          csvEscape(a.explanation),
        ].join(',')
      );
    }
  }

  return [...headerLines, ...dataLines].join('\n');
}
