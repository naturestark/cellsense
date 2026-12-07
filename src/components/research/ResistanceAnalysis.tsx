import React from 'react';
import { Gauge, Info } from 'lucide-react';
import type { ResistanceSummary } from '../../types/batteryAnalysis';

interface ResistanceAnalysisProps {
  summary: ResistanceSummary;
}

export const ResistanceAnalysis: React.FC<ResistanceAnalysisProps> = ({ summary }) => (
  <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
    <div className="mb-3 flex items-center gap-2">
      <Gauge className="h-4 w-4 text-purple-700" />
      <h2 className="text-sm font-semibold text-slate-900">Internal Resistance Analysis</h2>
    </div>

    {!summary.available ? (
      <p className="text-xs text-slate-600">
        Not available — no valid numeric internal resistance column is mapped. Resistance is never inferred from terminal voltage.
      </p>
    ) : (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
            <p className="text-[10px] font-semibold uppercase text-slate-500">Average Resistance</p>
            <p className="mt-1 font-mono text-sm font-semibold text-slate-900">{summary.meanOhm?.toFixed(4)} Ω</p>
          </div>
          <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
            <p className="text-[10px] font-semibold uppercase text-slate-500">Min Resistance</p>
            <p className="mt-1 font-mono text-sm font-semibold text-slate-900">{summary.minOhm?.toFixed(4)} Ω</p>
          </div>
          <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
            <p className="text-[10px] font-semibold uppercase text-slate-500">Max Resistance</p>
            <p className="mt-1 font-mono text-sm font-semibold text-slate-900">{summary.maxOhm?.toFixed(4)} Ω</p>
          </div>
          <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
            <p className="text-[10px] font-semibold uppercase text-slate-500">Change Over Period</p>
            <p className="mt-1 font-mono text-sm font-semibold text-purple-800">
              {summary.resistanceChangeOhm !== null
                ? `${summary.resistanceChangeOhm >= 0 ? '+' : ''}${summary.resistanceChangeOhm.toFixed(4)} Ω`
                : 'Not available'}
            </p>
          </div>
        </div>
        <div className="flex items-start gap-2 rounded-md border border-slate-200 bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-700" />
          <span>
            Increasing internal resistance can be an indicator of battery ageing, but its interpretation depends on measurement conditions (SOC, temperature, EIS/pulse methodology) in the source dataset.
          </span>
        </div>
      </div>
    )}
  </section>
);
