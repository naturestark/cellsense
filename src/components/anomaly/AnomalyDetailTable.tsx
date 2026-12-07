import React, { useState } from 'react';
import { Eye } from 'lucide-react';
import type { DetectedAnomaly } from '../../types/anomalyDetection';
import { StatusBadge } from '../common/StatusBadge';

interface AnomalyDetailTableProps {
  anomalies: DetectedAnomaly[];
}

export const AnomalyDetailTable: React.FC<AnomalyDetailTableProps> = ({ anomalies }) => {
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const inspected = anomalies.find((a) => a.id === inspectedId) ?? null;

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-900">Detailed Anomaly Table ({anomalies.length} Flagged)</h2>
        <span className="text-xs text-slate-500">Click Inspect Row to view original unmodified CSV record</span>
      </div>

      {anomalies.length === 0 ? (
        <p className="text-xs text-slate-600">No anomalies flagged under current rules and thresholds.</p>
      ) : (
        <div className="max-h-80 overflow-auto rounded border border-slate-200">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead className="sticky top-0 bg-slate-100 text-[11px] uppercase text-slate-600">
              <tr>
                <th className="px-3 py-2">Cycle</th>
                <th className="px-2 py-2">Measurement</th>
                <th className="px-2 py-2 text-right">Value</th>
                <th className="px-2 py-2">Method</th>
                <th className="px-2 py-2">Threshold</th>
                <th className="px-2 py-2">Explanation</th>
                <th className="px-2 py-2">Raw Row</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {anomalies.slice(0, 100).map((a) => (
                <tr key={a.id} className="hover:bg-slate-50">
                  <td className="px-3 py-2 font-mono font-semibold">{a.cycle}</td>
                  <td className="px-2 py-2">{a.measurementLabel}</td>
                  <td className="px-2 py-2 text-right font-mono">{a.measuredValue.toFixed(4)} {a.unit}</td>
                  <td className="px-2 py-2">
                    <StatusBadge status={a.severity === 'significant' ? 'critical' : 'warning'} label={a.detectionMethod} />
                  </td>
                  <td className="px-2 py-2 font-mono text-[11px]">{a.thresholdLabel}</td>
                  <td className="px-2 py-2 text-slate-600">{a.explanation}</td>
                  <td className="px-2 py-2">
                    <button
                      type="button"
                      onClick={() => setInspectedId(inspectedId === a.id ? null : a.id)}
                      className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-0.5 text-[11px] hover:bg-slate-50"
                    >
                      <Eye className="h-3 w-3" /> #{a.rawRowIndex}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {inspected && (
        <div className="rounded border border-blue-200 bg-blue-50/50 p-3 text-xs">
          <p className="font-semibold text-blue-950">
            Original Unmodified CSV Row #{inspected.rawRowIndex} (Battery {inspected.batteryId}, Cycle {inspected.cycle})
          </p>
          <pre className="mt-1.5 overflow-x-auto rounded bg-white p-2 font-mono text-[11px] text-slate-800">
            {JSON.stringify(inspected.rawRow, null, 2)}
          </pre>
        </div>
      )}
    </section>
  );
};
