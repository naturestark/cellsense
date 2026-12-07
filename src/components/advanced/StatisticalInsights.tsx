import React, { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import type { ParsedDataset } from '../../types/dataset';
import type { FlaggedOutlierRecord, IqrSummary } from '../../types/advancedAnalytics';
import { buildDatasetCorrelationMatrix } from '../../services/advanced/correlationService';

interface StatisticalInsightsProps {
  dataset: ParsedDataset;
  iqrSummaries: IqrSummary[];
  flaggedOutliers: FlaggedOutlierRecord[];
}

export const StatisticalInsights: React.FC<StatisticalInsightsProps> = ({
  dataset,
  iqrSummaries,
  flaggedOutliers,
}) => {
  const [corrMode, setCorrMode] = useState<'pearson' | 'spearman'>('pearson');
  const matrix = buildDatasetCorrelationMatrix(dataset, 7);

  const lookup = (x: string, y: string) =>
    matrix.pairs.find((p) => p.xCol === x && p.yCol === y);

  return (
    <div className="space-y-6">
      {/* Correlation Heatmap Table */}
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Correlation Heatmap ({corrMode === 'pearson' ? 'Pearson r — Linear' : 'Spearman ρ — Monotonic Rank'})
            </h2>
            <p className="text-xs text-slate-500">Measures association strength (−1 to +1) over paired valid numeric observations. Never implies causation.</p>
          </div>
          <div className="inline-flex rounded border border-slate-200 p-0.5 text-xs">
            <button type="button" onClick={() => setCorrMode('pearson')} className={`rounded px-2.5 py-1 ${corrMode === 'pearson' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>Pearson r</button>
            <button type="button" onClick={() => setCorrMode('spearman')} className={`rounded px-2.5 py-1 ${corrMode === 'spearman' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>Spearman ρ</button>
          </div>
        </div>

        {matrix.columns.length < 2 ? (
          <p className="text-xs text-slate-600">Insufficient data — requires at least 2 numeric columns.</p>
        ) : (
          <div className="overflow-x-auto rounded border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] text-slate-600">
                <tr>
                  <th className="px-3 py-2">Column</th>
                  {matrix.columns.map((c) => <th key={c} className="px-2 py-2 text-right font-mono">{c}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {matrix.columns.map((rCol) => (
                  <tr key={rCol}>
                    <td className="px-3 py-2 font-mono font-semibold text-slate-900">{rCol}</td>
                    {matrix.columns.map((cCol) => {
                      const pair = lookup(rCol, cCol);
                      const val = corrMode === 'pearson' ? pair?.pearsonR ?? null : pair?.spearmanRho ?? null;
                      const heat =
                        val === null || rCol === cCol
                          ? 'bg-white text-slate-500'
                          : val >= 0.7
                          ? 'bg-blue-100 font-semibold text-blue-950'
                          : val <= -0.7
                          ? 'bg-red-100 font-semibold text-red-950'
                          : Math.abs(val) >= 0.4
                          ? 'bg-cyan-50 text-slate-900'
                          : 'bg-white text-slate-700';
                      return (
                        <td key={cCol} className={`px-2 py-2 text-right font-mono ${heat}`} title={`n = ${pair?.n ?? 0}`}>
                          {val === null ? '—' : val.toFixed(3)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* IQR & Spread Table */}
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Dispersion &amp; 1.5×IQR Outlier Summary</h2>
          <p className="text-xs text-slate-500">Transparent non-destructive outlier fences (Q1 − 1.5×IQR to Q3 + 1.5×IQR). Flagged records are never auto-deleted.</p>
        </div>
        <div className="overflow-x-auto rounded border border-slate-200">
          <table className="w-full min-w-[660px] text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-600">
              <tr><th className="px-3 py-2">Column</th><th className="px-2 py-2 text-right">n</th><th className="px-2 py-2 text-right">Std Dev</th><th className="px-2 py-2 text-right">Q1</th><th className="px-2 py-2 text-right">Median</th><th className="px-2 py-2 text-right">Q3</th><th className="px-2 py-2 text-right">IQR</th><th className="px-2 py-2 text-right">Flagged</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {iqrSummaries.map((q) => (
                <tr key={q.columnName}>
                  <td className="px-3 py-2 font-mono font-semibold">{q.columnName}</td>
                  <td className="px-2 py-2 text-right font-mono">{q.n}</td>
                  <td className="px-2 py-2 text-right font-mono">{q.stdDev !== null ? q.stdDev.toFixed(4) : '—'}</td>
                  <td className="px-2 py-2 text-right font-mono">{q.q1 !== null ? q.q1.toFixed(4) : '—'}</td>
                  <td className="px-2 py-2 text-right font-mono">{q.median !== null ? q.median.toFixed(4) : '—'}</td>
                  <td className="px-2 py-2 text-right font-mono">{q.q3 !== null ? q.q3.toFixed(4) : '—'}</td>
                  <td className="px-2 py-2 text-right font-mono">{q.iqr !== null ? q.iqr.toFixed(4) : '—'}</td>
                  <td className="px-2 py-2 text-right font-mono font-semibold text-amber-800">{q.outlierCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {flaggedOutliers.length > 0 && (
          <div className="rounded border border-amber-200 bg-amber-50/60 p-3 text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-amber-950">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-700" />
              Inspect Flagged IQR Records (Showing up to 25 of {flaggedOutliers.length} — None Deleted)
            </div>
            <ul className="mt-2 max-h-40 space-y-1 overflow-auto font-mono text-[11px] text-amber-900">
              {flaggedOutliers.slice(0, 25).map((f, idx) => (
                <li key={`${f.columnName}-${f.rowIndex}-${idx}`}>
                  Row #{f.rowIndex}{f.cycle !== null ? ` (Cycle ${f.cycle})` : ''} · {f.columnName} = {f.value.toFixed(4)} ({f.boundExceeded}, fence {f.fenceValue.toFixed(4)})
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
};
