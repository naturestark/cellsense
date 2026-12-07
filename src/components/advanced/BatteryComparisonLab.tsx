import React, { useState } from 'react';
import { AlertTriangle, Layers } from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ColumnMapping, ParsedDataset } from '../../types/dataset';
import { buildBatteryLabComparison } from '../../services/advanced/batteryComparisonService';

const PALETTE = ['#2563eb', '#0891b2', '#d97706', '#dc2626', '#7c3aed', '#059669'];

interface BatteryComparisonLabProps {
  dataset: ParsedDataset;
  mapping: ColumnMapping;
  batteryIds: string[];
}

export const BatteryComparisonLab: React.FC<BatteryComparisonLabProps> = ({
  dataset,
  mapping,
  batteryIds,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>(batteryIds.slice(0, 4));
  const activeIds = selectedIds.filter((id) => batteryIds.includes(id));
  const effectiveIds = activeIds.length > 0 ? activeIds : batteryIds.slice(0, 1);

  const comparison = buildBatteryLabComparison(dataset, mapping, effectiveIds);

  const toggleId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((x) => x !== id) : prev) : [...prev, id]
    );
  };

  return (
    <div className="space-y-5">
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-3">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-blue-700" />
          <h2 className="text-sm font-semibold text-slate-900">Battery Comparison Lab</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {batteryIds.map((id) => {
            const on = effectiveIds.includes(id);
            return (
              <button
                key={id}
                type="button"
                onClick={() => toggleId(id)}
                className={`rounded border px-2.5 py-1 font-mono text-xs ${
                  on ? 'border-blue-600 bg-blue-50 font-semibold text-blue-900' : 'border-slate-300 bg-white text-slate-600'
                }`}
              >
                {id}
              </button>
            );
          })}
        </div>

        {comparison.compatibilityWarnings.map((w) => (
          <div key={w} className="flex items-start gap-2 rounded border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>{w}</span>
          </div>
        ))}

        <div className="overflow-x-auto rounded border border-slate-200">
          <table className="w-full min-w-[740px] text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-600">
              <tr>
                <th className="px-3 py-2">Battery ID</th>
                <th className="px-2 py-2 text-right">Cycles</th>
                <th className="px-2 py-2 text-right">Retention (%)</th>
                <th className="px-2 py-2 text-right">Fade (%)</th>
                <th className="px-2 py-2 text-right">Avg Loss (Ah/cyc)</th>
                <th className="px-2 py-2 text-right">Mean Temp (°C)</th>
                <th className="px-2 py-2 text-right">Res Δ (%)</th>
                <th className="px-2 py-2">Missing Fields</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {comparison.rows.map((r) => (
                <tr key={r.batteryId}>
                  <td className="px-3 py-2 font-mono font-semibold">{r.batteryId}</td>
                  <td className="px-2 py-2 text-right font-mono">{r.cycleCount}</td>
                  <td className="px-2 py-2 text-right font-mono text-blue-800">{r.capacityRetentionPercent !== null ? `${r.capacityRetentionPercent.toFixed(2)}%` : 'N/A'}</td>
                  <td className="px-2 py-2 text-right font-mono">{r.capacityFadePercent !== null ? `${r.capacityFadePercent.toFixed(2)}%` : 'N/A'}</td>
                  <td className="px-2 py-2 text-right font-mono">{r.avgDegradationRateAhPerCycle !== null ? r.avgDegradationRateAhPerCycle.toFixed(5) : 'N/A'}</td>
                  <td className="px-2 py-2 text-right font-mono">{r.meanTemperatureC !== null ? r.meanTemperatureC.toFixed(1) : 'N/A'}</td>
                  <td className="px-2 py-2 text-right font-mono">{r.resistanceIncreasePercent !== null ? `${r.resistanceIncreasePercent.toFixed(1)}%` : 'N/A'}</td>
                  <td className="px-2 py-2 text-[11px] text-slate-500">{r.missingFields.join(', ') || 'None'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <h3 className="mb-3 text-xs font-semibold text-slate-900">Normalized Capacity Retention Overlay (%) — Independent Reference per Battery</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={comparison.normalizedOverlay}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="cycle" type="number" domain={['dataMin', 'dataMax']} tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              {effectiveIds.map((id, i) => (
                <Line key={id} type="monotone" dataKey={id} name={`${id} Retention (%)`} stroke={PALETTE[i % PALETTE.length]} strokeWidth={2} dot={false} connectNulls />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
};
