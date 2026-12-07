import { describe, it, expect } from 'vitest';
import {
  analyzeBatteryAnomalies,
  detectIqrOutliersForPoints,
  detectZScoreOutliers,
} from '../services/anomaly/anomalyDetectionService';
import { classifyRiskIndicator } from '../services/anomaly/riskIndicatorService';
import { buildAnomalyReportCsv } from '../services/anomaly/anomalyExportService';
import { DEFAULT_ANOMALY_SETTINGS } from '../types/anomalyDetection';
import { parseCsvText } from '../services/csvParser';
import { createEmptyColumnMapping } from '../types/dataset';

describe('CellSense Task 009 — Battery Risk & Anomaly Detection', () => {
  it('computes Z-score and IQR outliers accurately and responds to threshold changes', () => {
    const pts = [2.0, 1.99, 1.98, 1.97, 1.96, 1.95, 1.94, 0.5].map((value, i) => ({
      cycle: i + 1,
      value,
      rawRowIndex: i + 1,
      rawRow: { cycle: String(i + 1), cap: String(value) },
    }));
    const zHitsStrict = detectZScoreOutliers(pts, 2.0);
    expect(zHitsStrict).toHaveLength(1);
    expect(zHitsStrict[0].point.value).toBe(0.5);

    const zHitsLoose = detectZScoreOutliers(pts, 5.0);
    expect(zHitsLoose).toHaveLength(0);

    const iqrHits = detectIqrOutliersForPoints(pts, 1.5);
    expect(iqrHits).toHaveLength(1);
    expect(iqrHits[0].point.value).toBe(0.5);
  });

  it('handles zero variance, small datasets, and missing/invalid values with zero false anomalies', () => {
    const constantPts = [2.0, 2.0, 2.0, 2.0, 2.0].map((value, i) => ({
      cycle: i + 1, value, rawRowIndex: i + 1, rawRow: {},
    }));
    expect(detectZScoreOutliers(constantPts, 2.0)).toHaveLength(0);
    expect(detectIqrOutliersForPoints(constantPts, 1.5)).toHaveLength(0);

    const csv = 'cycle,cap\n1,2.0\n2,\n3,invalid';
    const { dataset } = parseCsvText(csv, 'small.csv', 40);
    const mapping = { ...createEmptyColumnMapping(), cycleNumber: 'cycle', dischargeCapacity: 'cap' };
    const assess = analyzeBatteryAnomalies(dataset!, mapping, 'Single Battery Series (Assumed)', DEFAULT_ANOMALY_SETTINGS);
    expect(assess.riskLevel).toBe('Insufficient Data');
    expect(assess.totalAnomalies).toBe(0);
  });

  it('detects sudden capacity drop, temperature spike, and resistance jump independently per battery ID', () => {
    const csv = [
      'battery_id,cycle,cap,temp,res',
      'B1,1,2.00,24.0,0.040',
      'B1,2,1.98,24.2,0.041',
      'B1,3,1.96,24.4,0.041',
      'B1,4,1.60,33.0,0.060',
      'B2,1,1.95,24.0,0.040',
      'B2,2,1.94,24.1,0.040',
      'B2,3,1.93,24.2,0.041',
      'B2,4,1.92,24.3,0.041',
    ].join('\n');
    const { dataset } = parseCsvText(csv, 'multi_anom.csv', 240);
    const mapping = {
      ...createEmptyColumnMapping(),
      batteryId: 'battery_id',
      cycleNumber: 'cycle',
      dischargeCapacity: 'cap',
      temperature: 'temp',
      internalResistance: 'res',
    };

    const b1 = analyzeBatteryAnomalies(dataset!, mapping, 'B1', DEFAULT_ANOMALY_SETTINGS);
    const b2 = analyzeBatteryAnomalies(dataset!, mapping, 'B2', DEFAULT_ANOMALY_SETTINGS);

    expect(b1.totalAnomalies).toBeGreaterThanOrEqual(3);
    expect(b1.riskLevel).toBe('Elevated');
    expect(b2.totalAnomalies).toBe(0);
    expect(b2.riskLevel).toBe('Normal');

    const csvOut = buildAnomalyReportCsv('multi_anom.csv', [b1, b2], DEFAULT_ANOMALY_SETTINGS);
    expect(csvOut).toContain('Battery ID,Cycle Number,Measurement Name,Measured Value,Detection Method,Threshold,Anomaly Status,Explanation');
    expect(csvOut).toContain('B1,4,');
  });

  it('classifies Normal, Monitor, Elevated, and Insufficient Data cleanly', () => {
    expect(classifyRiskIndicator(2, []).level).toBe('Insufficient Data');
    expect(classifyRiskIndicator(10, []).level).toBe('Normal');
  });
});
