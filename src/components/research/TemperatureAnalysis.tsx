import React from 'react';
import { Info, Thermometer } from 'lucide-react';
import type { TemperatureSummary } from '../../types/batteryAnalysis';

interface TemperatureAnalysisProps {
  summary: TemperatureSummary;
}

export const TemperatureAnalysis: React.FC<TemperatureAnalysisProps> = ({ summary }) => (
  <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
    <div className="mb-3 flex items-center gap-2">
      <Thermometer className="h-4 w-4 text-amber-600" />
      <h2 className="text-sm font-semibold text-slate-900">Temperature Analysis</h2>
    </div>

    {!summary.available ? (
      <p className="text-xs text-slate-600">
        Not available — no valid numeric temperature column is mapped for this battery.
      </p>
    ) : (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
            <p className="text-[10px] font-semibold uppercase text-slate-500">Mean Temp</p>
            <p className="mt-1 font-mono text-sm font-semibold text-slate-900">{summary.meanC?.toFixed(2)} °C</p>
          </div>
          <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
            <p className="text-[10px] font-semibold uppercase text-slate-500">Min Temp</p>
            <p className="mt-1 font-mono text-sm font-semibold text-slate-900">{summary.minC?.toFixed(2)} °C</p>
          </div>
          <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
            <p className="text-[10px] font-semibold uppercase text-slate-500">Max Temp</p>
            <p className="mt-1 font-mono text-sm font-semibold text-slate-900">{summary.maxC?.toFixed(2)} °C</p>
          </div>
          <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
            <p className="text-[10px] font-semibold uppercase text-slate-500">Temp vs. Capacity (r)</p>
            <p className="mt-1 font-mono text-sm font-semibold text-blue-800">
              {summary.tempCapacityCorrelationR !== null ? summary.tempCapacityCorrelationR.toFixed(4) : 'Not available'}
            </p>
          </div>
        </div>
        <div className="flex items-start gap-2 rounded-md border border-slate-200 bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-700" />
          <span>
            Temperature and battery capacity degradation can be statistically associated ({summary.pairedPointCount} paired cycles), but correlation alone does not prove causation. CellSense makes no claims regarding safe operating temperature limits.
          </span>
        </div>
      </div>
    )}
  </section>
);
