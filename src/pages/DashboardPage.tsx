import React from 'react';
import {
  Activity,
  Battery,
  ChevronRight,
  Clock,
  Cpu,
  Database,
  FileText,
  Server,
  TrendingDown,
} from 'lucide-react';
import type { SectionId } from '../types/cellsense';
import type { ParsedDataset } from '../types/dataset';
import type { BatteryDegradationResult } from '../types/batteryAnalysis';
import type { TrainedModelResult } from '../types/machineLearning';
import type { SimulationResult } from '../types/simulation';
import { SectionHeader } from '../components/common/SectionHeader';
import { StatusBadge } from '../components/common/StatusBadge';
import { DataOriginBadge } from '../components/common/DataOriginBadge';

export interface ActivityEntry {
  id: string;
  category: 'Dataset' | 'Degradation' | 'ML' | 'Simulation' | 'Report';
  message: string;
  timestamp: string;
}

interface DashboardPageProps {
  dataset: ParsedDataset | null;
  degradation: BatteryDegradationResult | null;
  trainedResults: TrainedModelResult[];
  simulationResult: SimulationResult;
  activityLog: ActivityEntry[];
  onNavigate: (id: SectionId) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  dataset,
  degradation,
  trainedResults,
  simulationResult,
  activityLog,
  onNavigate,
}) => {
  const hasResearch = Boolean(dataset && degradation && degradation.validCycleCount > 0);
  const latestModel = trainedResults[0] ?? null;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="CellSense Integrated Dashboard"
        subtitle="Live workspace state across uploaded battery research datasets, degradation analysis, machine learning models, and UPS simulation."
        origin={dataset ? 'real-uploaded' : 'real-pending'}
        originLabel={dataset ? `Dataset: ${dataset.fileName}` : 'No Dataset Uploaded'}
        rightSlot={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigate('dataset-explorer')}
              className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-3 py-2 text-xs font-medium text-white hover:bg-blue-800"
            >
              <Database className="h-3.5 w-3.5" />
              {dataset ? 'Inspect Dataset' : 'Upload CSV'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('research-reports')}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <FileText className="h-3.5 w-3.5" />
              View Report
            </button>
          </div>
        }
      />

      {/* Real Research Status KPIs (Never Fabricated) */}
      <section aria-labelledby="dash-research-heading">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 id="dash-research-heading" className="text-sm font-semibold text-slate-900">
            Scientific Research State (Uploaded Data Only)
          </h2>
          <DataOriginBadge
            origin={hasResearch ? 'real-uploaded' : 'real-pending'}
            label={hasResearch ? 'Calculated from Uploaded CSV' : 'No Research Dataset Calculated'}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase text-slate-500">Current Dataset</p>
              <Database className="h-4 w-4 text-blue-700" />
            </div>
            <p className="mt-2 truncate font-mono text-sm font-semibold text-slate-900">
              {dataset ? dataset.fileName : 'No dataset uploaded'}
            </p>
            <p className="mt-1.5 text-xs text-slate-500">
              {dataset ? `${dataset.rowCount.toLocaleString()} rows · ${dataset.columnCount} columns` : 'Upload a CSV in Research Dataset Explorer'}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase text-slate-500">Selected Battery &amp; Capacity</p>
              <Battery className="h-4 w-4 text-blue-700" />
            </div>
            <p className="mt-2 truncate font-mono text-sm font-semibold text-slate-900">
              {hasResearch && degradation?.latestMeasuredCapacityAh !== null
                ? `${degradation!.latestMeasuredCapacityAh.toFixed(4)} Ah`
                : 'Not available'}
            </p>
            <p className="mt-1.5 truncate text-xs text-slate-500">
              {hasResearch ? `Battery: ${degradation!.batteryId}` : 'Map Cycle & Capacity columns'}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase text-slate-500">Calculated SOH &amp; Fade</p>
              <TrendingDown className="h-4 w-4 text-blue-700" />
            </div>
            <p className="mt-2 font-mono text-sm font-semibold text-slate-900">
              {hasResearch && degradation?.latestSohPercent !== null
                ? `${degradation!.latestSohPercent.toFixed(2)}% SOH`
                : 'Not available'}
            </p>
            <p className="mt-1.5 text-xs text-slate-500">
              {hasResearch && degradation?.totalCapacityFadePercent !== null
                ? `Capacity Fade: ${degradation!.totalCapacityFadePercent.toFixed(2)}%`
                : 'Calculated from uploaded data'}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase text-slate-500">Latest ML Prediction</p>
              <Cpu className="h-4 w-4 text-purple-700" />
            </div>
            <p className="mt-2 truncate text-sm font-semibold text-slate-900">
              {latestModel ? latestModel.modelLabel : 'No model trained'}
            </p>
            <p className="mt-1.5 text-xs text-slate-500">
              {latestModel
                ? `Held-out RMSE: ${latestModel.metrics.rmseAh.toFixed(4)} Ah (Prediction)`
                : 'Train models in Prediction Lab'}
            </p>
          </div>
        </div>
      </section>

      {/* Simulation Track + Recent Activity */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Server className="h-4 w-4 text-blue-700" />
              <h2 className="text-sm font-semibold text-slate-900">Data Centre UPS Simulation Status</h2>
            </div>
            <DataOriginBadge origin="simulated" label="SIMULATION MODE · No Live Hardware" />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-md border border-blue-200 bg-blue-50/50 p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase text-blue-900">
                <Clock className="h-3.5 w-3.5" /> Est. Backup Runtime (Sim)
              </div>
              <p className="mt-1.5 font-mono text-xl font-bold text-slate-900">
                {simulationResult.runtimeMinutes !== null
                  ? `${simulationResult.runtimeMinutes.toFixed(1)} min`
                  : 'Not available'}
              </p>
            </div>
            <div className="rounded-md border border-slate-200 bg-slate-50 p-3.5">
              <p className="text-[11px] font-semibold uppercase text-slate-500">Usable AC Energy (Sim)</p>
              <p className="mt-1.5 font-mono text-xl font-semibold text-slate-900">
                {simulationResult.usableAcEnergyKwh.toFixed(2)} kWh
              </p>
            </div>
            <div className="rounded-md border border-slate-200 bg-slate-50 p-3.5">
              <p className="text-[11px] font-semibold uppercase text-slate-500">Total Load (Sim)</p>
              <p className="mt-1.5 font-mono text-xl font-semibold text-slate-900">
                {simulationResult.totalLoadKw.toFixed(1)} kW
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
            <div className="flex flex-wrap gap-2">
              <StatusBadge status={simulationResult.batteryStatus.level} label={simulationResult.batteryStatus.label} />
              <StatusBadge status={simulationResult.upsStatus.level} label={simulationResult.upsStatus.label} />
            </div>
            <button
              type="button"
              onClick={() => onNavigate('data-centre-simulator')}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-900"
            >
              Configure Simulator <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center gap-2">
            <Activity className="h-4 w-4 text-blue-700" />
            <h2 className="text-sm font-semibold text-slate-900">Recent Analysis Activity</h2>
          </div>
          {activityLog.length === 0 ? (
            <p className="text-xs text-slate-500">
              No analysis actions recorded in this browser session yet. Upload a CSV or configure the simulator to begin.
            </p>
          ) : (
            <ul className="space-y-2.5 text-xs">
              {activityLog.slice(0, 6).map((item) => (
                <li key={item.id} className="border-b border-slate-100 pb-2 last:border-b-0 last:pb-0">
                  <div className="flex items-center justify-between text-[10px] text-slate-500">
                    <span className="font-semibold uppercase text-blue-700">{item.category}</span>
                    <span>{item.timestamp}</span>
                  </div>
                  <p className="mt-0.5 text-slate-700">{item.message}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};
