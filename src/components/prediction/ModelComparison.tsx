import React from 'react';
import type { TrainedModelResult } from '../../types/machineLearning';

interface ModelComparisonProps {
  results: TrainedModelResult[];
}

export const ModelComparison: React.FC<ModelComparisonProps> = ({ results }) => {
  if (results.length === 0) return null;

  const sortedByRmse = [...results].sort((a, b) => a.metrics.rmseAh - b.metrics.rmseAh);

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Model Comparison Table (Equivalent Held-Out Test Set)</h2>
          <p className="text-xs text-slate-500">
            All rows below were evaluated on the exact same held-out test samples and discharge capacity target.
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-md border border-slate-200">
        <table className="w-full min-w-[700px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-600">
              <th className="px-3 py-2">Model</th>
              <th className="px-3 py-2 text-right">MAE (Ah)</th>
              <th className="px-3 py-2 text-right">RMSE (Ah)</th>
              <th className="px-3 py-2 text-right">R² Score</th>
              <th className="px-3 py-2 text-right">Train</th>
              <th className="px-3 py-2 text-right">Test</th>
              <th className="px-3 py-2">Validation Method</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sortedByRmse.map((r) => (
              <tr key={r.modelType} className="hover:bg-slate-50/70">
                <td className="px-3 py-2 font-semibold text-slate-900">{r.modelLabel}</td>
                <td className="px-3 py-2 text-right font-mono">{r.metrics.maeAh.toFixed(4)}</td>
                <td className="px-3 py-2 text-right font-mono font-semibold text-blue-800">{r.metrics.rmseAh.toFixed(4)}</td>
                <td className="px-3 py-2 text-right font-mono">
                  {r.metrics.r2Score !== null ? r.metrics.r2Score.toFixed(4) : 'Not available'}
                </td>
                <td className="px-3 py-2 text-right font-mono">{r.metrics.trainSampleCount}</td>
                <td className="px-3 py-2 text-right font-mono">{r.metrics.testSampleCount}</td>
                <td className="px-3 py-2 text-slate-600">{r.validationMethod}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-[11px] leading-relaxed text-slate-600">
        <strong>Interpretation:</strong> Lower MAE and RMSE indicate smaller capacity prediction errors in Ampere-hours on held-out test cycles. R² compares model residuals against a constant test-mean baseline and can be negative if a model overfits or fails to generalize across ageing regimes.
      </p>
    </section>
  );
};
