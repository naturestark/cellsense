import React from 'react';
import { Download, Printer, ShieldAlert } from 'lucide-react';
import type { ColumnMapping, DatasetValidationReport, ParsedDataset } from '../types/dataset';
import type { BatteryDegradationResult } from '../types/batteryAnalysis';
import type { TrainedModelResult } from '../types/machineLearning';
import type { SimulationConfig, SimulationResult } from '../types/simulation';
import { SIM_CHEMISTRY_LABELS } from '../types/simulation';
import { buildReportSummaryCsv } from '../services/reportService';
import { SectionHeader } from '../components/common/SectionHeader';

interface ResearchReportsPageProps {
  dataset: ParsedDataset | null;
  mapping: ColumnMapping;
  validation: DatasetValidationReport | null;
  degradation: BatteryDegradationResult | null;
  trainedResults: TrainedModelResult[];
  simulationConfig: SimulationConfig;
  simulationResult: SimulationResult;
  onReportExported?: () => void;
}

const fmt = (val: number | null | undefined, suffix = '', digits = 4): string =>
  val === null || val === undefined || !Number.isFinite(val) ? 'Not available' : `${val.toFixed(digits)}${suffix}`;

export const ResearchReportsPage: React.FC<ResearchReportsPageProps> = ({
  dataset,
  mapping,
  validation,
  degradation,
  trainedResults,
  simulationConfig,
  simulationResult,
  onReportExported,
}) => {
  const generatedAt = new Date().toLocaleString();

  const handleExportCsv = () => {
    const csv = buildReportSummaryCsv({
      generatedAt,
      dataset,
      mapping,
      validation,
      degradation,
      trainedModels: trainedResults,
      simulationConfig,
      simulationResult,
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'cellsense_research_report_summary.csv';
    link.click();
    URL.revokeObjectURL(url);
    onReportExported?.();
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Research Reports"
        subtitle="Print-ready scientific and simulation synthesis compiled directly from active browser-session data."
        origin={dataset ? 'real-uploaded' : 'simulated'}
        originLabel={dataset ? 'Real Data + Simulation Report' : 'Simulation Only (No CSV Loaded)'}
        rightSlot={
          <div className="no-print flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / Save as PDF
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-3 py-2 text-xs font-medium text-white hover:bg-blue-800"
            >
              <Download className="h-3.5 w-3.5" />
              Export Summary CSV
            </button>
          </div>
        }
      />

      {/* A. Project Information */}
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-2 text-xs leading-relaxed text-slate-700">
        <h2 className="text-sm font-semibold text-slate-900">A. Project Information</h2>
        <p><strong>Platform:</strong> CellSense — AI-Powered Battery Health Monitoring, Degradation Prediction and Backup Runtime Estimation Platform (Applied Chemistry + Information Technology research prototype).</p>
        <p><strong>Problem Statement:</strong> Lithium-ion backup battery banks degrade non-linearly under cycling and thermal stress, creating reliability risks for critical data-centre UPS infrastructure when State of Health (SOH) and capacity fade are unmonitored.</p>
        <p><strong>Research Objectives:</strong> Validate real experimental battery cycling datasets, calculate genuine SOH and capacity fade, evaluate leakage-free regression models, and model constant-load UPS backup runtime scenarios.</p>
      </section>

      {/* B. Dataset Information */}
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-2 text-xs">
        <h2 className="text-sm font-semibold text-slate-900">B. Dataset Information</h2>
        {!dataset ? (
          <p className="text-slate-600">Not available — no research CSV dataset is currently uploaded.</p>
        ) : (
          <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            <div><dt className="text-slate-500">Uploaded Filename</dt><dd className="font-mono font-semibold text-slate-900">{dataset.fileName}</dd></div>
            <div><dt className="text-slate-500">Rows / Columns</dt><dd className="font-mono font-semibold text-slate-900">{dataset.rowCount.toLocaleString()} / {dataset.columnCount}</dd></div>
            <div><dt className="text-slate-500">Missing / Duplicate Rows</dt><dd className="font-mono font-semibold text-slate-900">{dataset.totalMissingCells} missing · {dataset.duplicateRowCount} duplicates</dd></div>
            <div><dt className="text-slate-500">Mapped Columns</dt><dd className="font-mono text-slate-800">{Object.entries(mapping).filter(([, v]) => v).map(([k, v]) => `${k}=${v}`).join(', ') || 'None'}</dd></div>
            <div><dt className="text-slate-500">Validation Summary</dt><dd className="text-slate-800">{validation ? `${validation.errors.length} error(s), ${validation.warnings.length} warning(s)` : 'Not available'}</dd></div>
          </dl>
        )}
      </section>

      {/* C. Scientific Analysis */}
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-2 text-xs">
        <h2 className="text-sm font-semibold text-slate-900">C. Scientific Battery Health &amp; Degradation Analysis</h2>
        {!degradation || degradation.validCycleCount === 0 ? (
          <p className="text-slate-600">Not available — upload a dataset and map Cycle Number and Discharge Capacity.</p>
        ) : (
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div><dt className="text-slate-500">Battery ID</dt><dd className="font-mono font-semibold">{degradation.batteryId}</dd></div>
            <div><dt className="text-slate-500">Latest SOH</dt><dd className="font-mono font-semibold text-blue-800">{fmt(degradation.latestSohPercent, '%', 2)}</dd></div>
            <div><dt className="text-slate-500">Capacity Retention</dt><dd className="font-mono font-semibold">{fmt(degradation.latestCapacityRetentionPercent, '%', 2)}</dd></div>
            <div><dt className="text-slate-500">Total Capacity Fade</dt><dd className="font-mono font-semibold">{fmt(degradation.totalCapacityFadePercent, '%', 2)}</dd></div>
            <div><dt className="text-slate-500">Avg Degradation Rate</dt><dd className="font-mono">{fmt(degradation.averageDegradationRateAhPerCycle, ' Ah/cyc', 5)}</dd></div>
            <div><dt className="text-slate-500">Mean Temperature</dt><dd className="font-mono">{degradation.temperatureSummary.available ? fmt(degradation.temperatureSummary.meanC, ' °C', 2) : 'Not available'}</dd></div>
            <div><dt className="text-slate-500">Avg Internal Resistance</dt><dd className="font-mono">{degradation.resistanceSummary.available ? fmt(degradation.resistanceSummary.meanOhm, ' Ω', 4) : 'Not available'}</dd></div>
            <div><dt className="text-slate-500">Reference Capacity</dt><dd className="font-mono">{fmt(degradation.referenceCapacityAh, ' Ah', 4)}</dd></div>
          </dl>
        )}
      </section>

      {/* D. Machine Learning */}
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-2 text-xs">
        <h2 className="text-sm font-semibold text-slate-900">D. Machine Learning Evaluation (Held-Out Test Set)</h2>
        {trainedResults.length === 0 ? (
          <p className="text-slate-600">Not available — no regression models have been trained in this session.</p>
        ) : (
          <div className="overflow-x-auto rounded border border-slate-200">
            <table className="w-full min-w-[600px] text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-600">
                <tr><th className="px-3 py-2">Model</th><th className="px-3 py-2">Features</th><th className="px-3 py-2 text-right">Train/Test</th><th className="px-3 py-2 text-right">MAE (Ah)</th><th className="px-3 py-2 text-right">RMSE (Ah)</th><th className="px-3 py-2 text-right">R²</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {trainedResults.map((m) => (
                  <tr key={m.modelType}>
                    <td className="px-3 py-2 font-semibold">{m.modelLabel}</td>
                    <td className="px-3 py-2 font-mono text-[11px]">{m.selectedFeatures.join(', ')}</td>
                    <td className="px-3 py-2 text-right font-mono">{m.metrics.trainSampleCount} / {m.metrics.testSampleCount}</td>
                    <td className="px-3 py-2 text-right font-mono">{m.metrics.maeAh.toFixed(4)}</td>
                    <td className="px-3 py-2 text-right font-mono">{m.metrics.rmseAh.toFixed(4)}</td>
                    <td className="px-3 py-2 text-right font-mono">{m.metrics.r2Score !== null ? m.metrics.r2Score.toFixed(4) : 'Not available'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* E. Data-Centre Simulation */}
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-2 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900">E. Data-Centre UPS Simulation Summary</h2>
          <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">SIMULATION MODE — No Live Hardware</span>
        </div>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div><dt className="text-slate-500">Chemistry &amp; Packs</dt><dd className="font-semibold">{SIM_CHEMISTRY_LABELS[simulationConfig.battery.chemistry]} × {simulationConfig.battery.packCount}</dd></div>
          <div><dt className="text-slate-500">SOC / SOH / Min SOC</dt><dd className="font-mono">{simulationConfig.battery.socPercent}% / {simulationConfig.battery.sohPercent}% / {simulationConfig.battery.minSocPercent}%</dd></div>
          <div><dt className="text-slate-500">UPS Eff. / Reserve</dt><dd className="font-mono">{simulationConfig.ups.efficiencyPercent}% / {simulationConfig.ups.reserveMarginPercent}%</dd></div>
          <div><dt className="text-slate-500">Total Electrical Load</dt><dd className="font-mono font-semibold">{simulationResult.totalLoadKw.toFixed(1)} kW</dd></div>
          <div><dt className="text-slate-500">Usable AC Energy</dt><dd className="font-mono font-semibold">{simulationResult.usableAcEnergyKwh.toFixed(2)} kWh</dd></div>
          <div><dt className="text-slate-500">Est. Backup Runtime</dt><dd className="font-mono font-bold text-blue-800">{simulationResult.runtimeMinutes !== null ? `${simulationResult.runtimeMinutes.toFixed(1)} min` : 'Not available'}</dd></div>
        </dl>
      </section>

      {/* F. Limitations */}
      <section className="rounded-lg border border-amber-200 bg-amber-50/60 p-5 shadow-sm text-xs leading-relaxed text-amber-950">
        <div className="flex items-center gap-2 font-semibold">
          <ShieldAlert className="h-4 w-4 text-amber-700" />
          F. Scientific &amp; Engineering Limitations
        </div>
        <ul className="mt-2 list-disc space-y-1 pl-4">
          <li><strong>Dataset limitations:</strong> Observational cycling CSV data cannot prove internal chemical failure mechanisms without dedicated electrochemical/post-mortem testing.</li>
          <li><strong>Model generalization:</strong> Models trained on one cell chemistry or lab protocol may not generalize to other cells; extrapolation far beyond observed cycles is uncertain.</li>
          <li><strong>Simplified runtime assumptions:</strong> UPS backup estimates use a constant-load equation and ignore Peukert C-rate effects, temperature derating, voltage sag, and inverter curves.</li>
          <li><strong>No hardware or safety certification:</strong> CellSense is an educational prototype with zero live BMS/UPS connections and is not a certified battery safety system.</li>
        </ul>
      </section>
    </div>
  );
};
