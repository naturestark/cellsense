import React from 'react';
import { BarChart3 } from 'lucide-react';
import type { NumericColumnStats, ParsedDataset } from '../../types/dataset';
import { EmptyState } from '../common/EmptyState';

interface StatisticsTableProps {
  dataset: ParsedDataset;
  stats: NumericColumnStats[];
}

export const StatisticsTable: React.FC<StatisticsTableProps> = ({ dataset, stats }) => {
  const excludedTextCols = dataset.columnProfiles.filter((c) => !c.isNumeric).map((c) => c.name);
  const fmt = (val: number | null) => (val === null ? '—' : val.toFixed(4));

  return (
    <section aria-labelledby="stats-section-heading" className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="stats-section-heading" className="text-sm font-semibold text-slate-900">
            6. Statistical Summary (Calculated from Raw Numeric Columns)
          </h2>
          <p className="text-xs text-slate-500">
            Descriptive statistics computed strictly over valid numeric entries. Non-numeric and missing values are excluded.
          </p>
        </div>
        <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-800">
          Calculated Statistics
        </span>
      </div>

      {stats.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No Numeric Columns Available"
          description="Descriptive statistics require at least one numeric measurement column."
        />
      ) : (
        <div className="overflow-x-auto rounded-md border border-slate-200">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                <th className="px-3 py-2.5">Column</th>
                <th className="px-3 py-2.5 text-right">Count</th>
                <th className="px-3 py-2.5 text-right">Missing</th>
                <th className="px-3 py-2.5 text-right">Min</th>
                <th className="px-3 py-2.5 text-right">Max</th>
                <th className="px-3 py-2.5 text-right">Mean</th>
                <th className="px-3 py-2.5 text-right">Median</th>
                <th className="px-3 py-2.5 text-right">Std Dev (s)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stats.map((row) => (
                <tr key={row.columnName} className="hover:bg-slate-50/70">
                  <td className="px-3 py-2.5 font-mono font-semibold text-slate-900">{row.columnName}</td>
                  <td className="px-3 py-2.5 text-right font-mono text-slate-800">{row.count}</td>
                  <td className="px-3 py-2.5 text-right font-mono text-slate-600">{row.missingCount}</td>
                  <td className="px-3 py-2.5 text-right font-mono text-slate-800">{fmt(row.min)}</td>
                  <td className="px-3 py-2.5 text-right font-mono text-slate-800">{fmt(row.max)}</td>
                  <td className="px-3 py-2.5 text-right font-mono text-blue-800">{fmt(row.mean)}</td>
                  <td className="px-3 py-2.5 text-right font-mono text-slate-800">{fmt(row.median)}</td>
                  <td className="px-3 py-2.5 text-right font-mono text-slate-700">{fmt(row.stdDev)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {excludedTextCols.length > 0 && (
        <p className="mt-3 text-[11px] text-slate-500">
          Excluded non-numeric columns: <span className="font-mono text-slate-700">{excludedTextCols.join(', ')}</span>.
        </p>
      )}
    </section>
  );
};
