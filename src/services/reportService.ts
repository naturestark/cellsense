import type { ColumnMapping, DatasetValidationReport, ParsedDataset } from '../types/dataset';
import type { BatteryDegradationResult } from '../types/batteryAnalysis';
import type { TrainedModelResult } from '../types/machineLearning';
import type { SimulationConfig, SimulationResult } from '../types/simulation';
import { SIM_CHEMISTRY_LABELS } from '../types/simulation';

export interface ResearchReportSnapshot {
  generatedAt: string;
  dataset: ParsedDataset | null;
  mapping: ColumnMapping;
  validation: DatasetValidationReport | null;
  degradation: BatteryDegradationResult | null;
  trainedModels: TrainedModelResult[];
  simulationConfig: SimulationConfig;
  simulationResult: SimulationResult;
}

export function buildReportSummaryCsv(snapshot: ResearchReportSnapshot): string {
  const rows: string[] = [
    'section,metric,value,data_origin',
    `Project,Platform,"CellSense — AI-Powered Battery Health Monitoring, Degradation Prediction and Backup Runtime Estimation Platform",Reference`,
    `Project,Generated At,"${snapshot.generatedAt}",System`,
  ];

  if (snapshot.dataset) {
    rows.push(`Dataset,File Name,"${snapshot.dataset.fileName}",Measured CSV`);
    rows.push(`Dataset,Total Rows,${snapshot.dataset.rowCount},Measured CSV`);
    rows.push(`Dataset,Total Columns,${snapshot.dataset.columnCount},Measured CSV`);
    rows.push(`Dataset,Missing Cells,${snapshot.dataset.totalMissingCells},Measured CSV`);
    rows.push(`Dataset,Duplicate Rows,${snapshot.dataset.duplicateRowCount},Measured CSV`);
  } else {
    rows.push('Dataset,Status,No dataset uploaded,None');
  }

  if (snapshot.degradation && snapshot.degradation.validCycleCount > 0) {
    const d = snapshot.degradation;
    rows.push(`Degradation,Battery ID,"${d.batteryId}",Calculated`);
    rows.push(`Degradation,Valid Cycles,${d.validCycleCount},Calculated`);
    rows.push(`Degradation,Reference Capacity (Ah),${d.referenceCapacityAh ?? 'Not available'},Calculated`);
    rows.push(`Degradation,Latest Measured Capacity (Ah),${d.latestMeasuredCapacityAh ?? 'Not available'},Measured CSV`);
    rows.push(`Degradation,Latest SOH (%),${d.latestSohPercent !== null ? d.latestSohPercent.toFixed(2) : 'Not available'},Calculated`);
    rows.push(`Degradation,Total Capacity Fade (%),${d.totalCapacityFadePercent !== null ? d.totalCapacityFadePercent.toFixed(2) : 'Not available'},Calculated`);
    rows.push(`Degradation,Absolute Capacity Loss (Ah),${d.absoluteCapacityLossAh !== null ? d.absoluteCapacityLossAh.toFixed(4) : 'Not available'},Calculated`);
  } else {
    rows.push('Degradation,Status,Not available,None');
  }

  if (snapshot.trainedModels.length > 0) {
    for (const m of snapshot.trainedModels) {
      rows.push(`Machine Learning,"${m.modelLabel} MAE (Ah)",${m.metrics.maeAh.toFixed(5)},Model Evaluation`);
      rows.push(`Machine Learning,"${m.modelLabel} RMSE (Ah)",${m.metrics.rmseAh.toFixed(5)},Model Evaluation`);
      rows.push(`Machine Learning,"${m.modelLabel} R2",${m.metrics.r2Score !== null ? m.metrics.r2Score.toFixed(5) : 'Not available'},Model Evaluation`);
    }
  } else {
    rows.push('Machine Learning,Status,Not available,None');
  }

  const sc = snapshot.simulationConfig;
  const sr = snapshot.simulationResult;
  rows.push(`Simulation,Chemistry,"${SIM_CHEMISTRY_LABELS[sc.battery.chemistry]}",Simulated`);
  rows.push(`Simulation,Battery Packs,${sc.battery.packCount},Simulated`);
  rows.push(`Simulation,Total Nominal Energy (kWh),${sr.totalNominalEnergyKwh.toFixed(2)},Simulated`);
  rows.push(`Simulation,Usable AC Energy (kWh),${sr.usableAcEnergyKwh.toFixed(2)},Simulated`);
  rows.push(`Simulation,Total Electrical Load (kW),${sr.totalLoadKw.toFixed(2)},Simulated`);
  rows.push(
    `Simulation,Estimated Backup Runtime (min),${sr.runtimeMinutes !== null ? sr.runtimeMinutes.toFixed(1) : 'Not available'},Simulated`
  );

  return rows.join('\n');
}
