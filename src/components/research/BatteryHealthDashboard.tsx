import React from 'react';
import {
  Activity,
  AlertTriangle,
  Battery,
  Layers,
  RefreshCw,
  TrendingDown,
} from 'lucide-react';
import type { BatteryComparisonRow, BatteryDegradationResult } from '../../types/batteryAnalysis';
import { StatusBadge } from '../common/StatusBadge';

interface BatteryHealthDashboardProps {
  result: BatteryDegradationResult;
  comparisonRows: BatteryComparisonRow[];
  onSelectBattery?: (batteryId: string) => void;
}

const fmt = (val: number | null, suffix = '', digits = 4): string =>
  val === null || !Number.isFinite(val) ? 'Not available' : `${val.toFixed(digits)}${suffix}`;

export const BatteryHealthDashboard: React.FC<BatteryHealthDashboardProps> = ({
  result,
  comparisonRows,
  onSelectBattery,
}) => {
  const sohStatus =
    result.latestSohPercent === null
      ? 'neutral'
      : result.latestSohPercent < 80
      ? 'critical'
      : result.latestSohPercent < 88
      ? 'warning'
      : 'normal';

  const metrics = [
    { label: 'Selected Battery ID', value: result.batteryId, sub: result.isAssumedSingleBattery ? 'Assumed single series' : 'Isolated by Battery ID', icon: Battery },
    { label: 'Valid Cycles Analysed', value: String(result.validCycleCount), sub: `${result.totalRawRowsForBattery} raw rows in battery`, icon: RefreshCw },
    { label: 'Reference Capacity', value: fmt(result.referenceCapacityAh, ' Ah'), sub: 'Active SOH baseline', icon: Activity },
    { label: 'Latest Measured Capacity', value: fmt(result.latestMeasuredCapacityAh, ' Ah'), sub: 'Direct uploaded measurement', icon: Battery },
    { label: 'Latest State of Health (SOH)', value: fmt(result.latestSohPercent, '%', 2), sub: 'Calculated: (Current / Ref) × 100', icon: Activity, status: sohStatus as 'normal' | 'warning' | 'critical' | 'neutral' },
    { label: 'Total Capacity Fade', value: fmt(result.totalCapacityFadePercent, '%', 2), sub: 'Calculated: 100 − Retention (%)', icon: TrendingDown },
    { label: 'Absolute Capacity Loss', value: fmt(result.absoluteCapacityLossAh, ' Ah'), sub: 'Calculated: Reference − Latest', icon: TrendingDown },
    {
      label: 'Average Degradation Rate',
      value: fmt(result.averageDegradationRateAhPerCycle, ' Ah/cyc', 5),
      sub:
        result.averageDegradationRatePercentPerCycle !== null
          ? `${result.averageDegradationRatePercentPerCycle.toFixed(4)}%/cycle over selected range`
          : 'Requires ≥ 2 distinct valid cycles',
      icon: TrendingDown,
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <section aria-labelledby="health-kpi-heading">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 id="health-kpi-heading" className="text-sm font-semibold text-slate-900">
            Battery Health &amp; Degradation Summary
          </h2>
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
            Calculated from Uploaded Data
          </span>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((m) => {
            const Icon = m.icon;
            return (
              <div key={m.label} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{m.label}</p>
                  <Icon className="h-4 w-4 shrink-0 text-blue-700" />
                </div>
                <p className="mt-2 truncate font-mono text-lg font-semibold text-slate-900" title={m.value}>
                  {m.value}
                </p>
                <div className="mt-2 flex items-center justify-between gap-2 border-t border-slate-100 pt-2">
                  <span className="text-[11px] text-slate-500">{m.sub}</span>
                  {m.status && (
                    <StatusBadge
                      status={m.status}
                      label={m.status === 'critical' ? '<80%' : m.status === 'warning' ? 'Monitor' : m.status === 'normal' ? 'Healthy' : 'N/A'}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Data Quality Warnings */}
      {result.warnings.length > 0 && (
        <section className="rounded-lg border border-amber-200 bg-amber-50/70 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-950">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            Data Quality Notices ({result.warnings.length}) — Original Records Preserved
          </div>
          <ul className="mt-2 space-y-1.5 text-xs text-amber-900">
            {result.warnings.map((w) => (
              <li key={w.id}>
                <strong>{w.title}:</strong> {w.detail}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Multi-Battery Comparison Table */}
      {comparisonRows.length > 1 && (
        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-blue-700" />
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Multi-Battery Independent Comparison</h3>
                <p className="text-xs text-slate-500">
                  Each battery is analysed separately with its own reference capacity; cycles are never merged across batteries.
                </p>
              </div>
            </div>
          </div>
          <div className="overflow-x-auto rounded-md border border-slate-200">
            <table className="w-full min-w-[680px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                  <th className="px-3 py-2">Battery ID</th>
                  <th className="px-3 py-2 text-right">Valid Cycles</th>
                  <th className="px-3 py-2 text-right">Ref Capacity (Ah)</th>
                  <th className="px-3 py-2 text-right">Latest Cap (Ah)</th>
                  <th className="px-3 py-2 text-right">Latest SOH (%)</th>
                  <th className="px-3 py-2 text-right">Total Fade (%)</th>
                  <th className="px-3 py-2 text-right">Avg Loss (Ah/cyc)</th>
                  <th className="px-3 py-2">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {comparisonRows.map((row) => (
                  <tr
                    key={row.batteryId}
                    className={row.batteryId === result.batteryId ? 'bg-blue-50/60' : 'hover:bg-slate-50'}
                  >
                    <td className="px-3 py-2 font-mono font-semibold text-slate-900">{row.batteryId}</td>
                    <td className="px-3 py-2 text-right font-mono">{row.validCycleCount}</td>
                    <td className="px-3 py-2 text-right font-mono">{fmt(row.referenceCapacityAh, '', 4)}</td>
                    <td className="px-3 py-2 text-right font-mono">{fmt(row.latestMeasuredCapacityAh, '', 4)}</td>
                    <td className="px-3 py-2 text-right font-mono font-semibold text-blue-800">{fmt(row.latestSohPercent, '%', 2)}</td>
                    <td className="px-3 py-2 text-right font-mono">{fmt(row.totalCapacityFadePercent, '%', 2)}</td>
                    <td className="px-3 py-2 text-right font-mono">{fmt(row.averageDegradationRateAhPerCycle, '', 5)}</td>
                    <td className="px-3 py-2">
                      {onSelectBattery && (
                        <button
                          type="button"
                          onClick={() => onSelectBattery(row.batteryId)}
                          className="rounded border border-slate-300 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                        >
                          {row.batteryId === result.batteryId ? 'Active' : 'Select'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Per-Cycle Degradation Table (sample of first/last cycles) */}
      {result.cycleSeries.length > 0 && (
        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Cycle-by-Cycle Degradation Table</h3>
              <p className="text-xs text-slate-500">
                Consecutive valid cycle deltas showing measured capacity, SOH, capacity fade, and per-cycle change.
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500">{result.cycleSeries.length} valid cycle(s)</span>
          </div>
          <div className="max-h-72 overflow-auto rounded-md border border-slate-200">
            <table className="w-full min-w-[720px] border-collapse text-left text-xs">
              <thead className="sticky top-0 bg-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-3 py-2">Cycle</th>
                  <th className="px-3 py-2 text-right">Rows</th>
                  <th className="px-3 py-2 text-right">Capacity (Ah)</th>
                  <th className="px-3 py-2 text-right">SOH (%)</th>
                  <th className="px-3 py-2 text-right">Fade (%)</th>
                  <th className="px-3 py-2 text-right">Δ Cap (Ah)</th>
                  <th className="px-3 py-2 text-right">Δ %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {result.cycleSeries.slice(0, 100).map((pt) => (
                  <tr key={pt.cycle} className="hover:bg-slate-50/70">
                    <td className="px-3 py-1.5 font-mono font-medium text-slate-900">{pt.cycle}</td>
                    <td className="px-3 py-1.5 text-right font-mono text-slate-500">{pt.measurementCount}</td>
                    <td className="px-3 py-1.5 text-right font-mono text-slate-800">{pt.measuredCapacityAh.toFixed(4)}</td>
                    <td className="px-3 py-1.5 text-right font-mono text-blue-800">{fmt(pt.sohPercent, '%', 2)}</td>
                    <td className="px-3 py-1.5 text-right font-mono text-slate-700">{fmt(pt.capacityFadePercent, '%', 2)}</td>
                    <td className="px-3 py-1.5 text-right font-mono text-slate-700">
                      {pt.capacityChangeAh === null ? '—' : `${pt.capacityChangeAh >= 0 ? '+' : ''}${pt.capacityChangeAh.toFixed(4)}`}
                    </td>
                    <td className="px-3 py-1.5 text-right font-mono text-slate-700">
                      {pt.percentChangeFromPrev === null ? '—' : `${pt.percentChangeFromPrev >= 0 ? '+' : ''}${pt.percentChangeFromPrev.toFixed(2)}%`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {result.cycleSeries.length > 100 && (
            <p className="mt-2 text-[11px] text-slate-500">
              Showing first 100 cycles in table; all {result.cycleSeries.length} valid cycles are plotted in charts and included in summary metrics.
            </p>
          )}
        </section>
      )}
    </div>
  );
};
