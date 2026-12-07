import React from 'react';
import { AlertTriangle, Download, Info } from 'lucide-react';
import type { TrainedModelResult } from '../../types/machineLearning';
import { buildPredictionsCsvExport } from '../../services/ml/predictionService';
import { StatusBadge } from '../common/StatusBadge';

interface PredictionResultsProps {
  result: TrainedModelResult;
}

export const PredictionResults: React.FC<PredictionResultsProps> = ({ result }) => {
  const handleExportCsv = () => {
    const csv = buildPredictionsCsvExport(result);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cellsense_${result.modelType}_predictions.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const hasClamped =
    result.futurePredictions.some((p) => p.wasClampedFromNegative) ||
    result.testPredictions.some((p) => p.wasClampedFromNegative);
  const hasFarExtrapolation = result.futurePredictions.some((p) => p.isFarExtrapolation);

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold text-slate-900">{result.modelLabel} — Held-Out Evaluation &amp; Predictions</h2>
            <span className="rounded-full border border-purple-200 bg-purple-50 px-2.5 py-0.5 text-[11px] font-medium text-purple-800">
              Model Predictions (Not Measured)
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {result.hyperparametersSummary} · Features: <span className="font-mono">{result.selectedFeatures.join(', ')}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800"
        >
          <Download className="h-3.5 w-3.5" />
          Export Predictions CSV
        </button>
      </div>

      {/* Held-Out Test Metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
          <p className="text-[10px] font-semibold uppercase text-slate-500">MAE (Held-Out Test)</p>
          <p className="mt-1 font-mono text-base font-semibold text-slate-900">{result.metrics.maeAh.toFixed(4)} Ah</p>
        </div>
        <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
          <p className="text-[10px] font-semibold uppercase text-slate-500">RMSE (Held-Out Test)</p>
          <p className="mt-1 font-mono text-base font-semibold text-slate-900">{result.metrics.rmseAh.toFixed(4)} Ah</p>
        </div>
        <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
          <p className="text-[10px] font-semibold uppercase text-slate-500">R² Score (Not % Accuracy)</p>
          <p className="mt-1 font-mono text-base font-semibold text-blue-800">
            {result.metrics.r2Score !== null ? result.metrics.r2Score.toFixed(4) : 'Not available'}
          </p>
        </div>
        <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
          <p className="text-[10px] font-semibold uppercase text-slate-500">Train / Test Samples</p>
          <p className="mt-1 font-mono text-base font-semibold text-slate-900">
            {result.metrics.trainSampleCount} / {result.metrics.testSampleCount}
          </p>
        </div>
        <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
          <p className="text-[10px] font-semibold uppercase text-slate-500">Validation Method</p>
          <p className="mt-1 text-xs font-medium text-slate-800">{result.splitStrategy === 'battery-holdout' ? 'Battery Holdout' : 'Chronological'}</p>
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-md border border-blue-100 bg-blue-50/60 p-3 text-[11px] text-blue-950">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-700" />
        <span>
          <strong>Metric Note:</strong> R² measures variance explained relative to the test mean and can be <strong>negative</strong> when a model performs worse than predicting the mean baseline. {result.implementationNote}
        </span>
      </div>

      {(hasClamped || hasFarExtrapolation) && (
        <div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div className="space-y-1">
            {hasClamped && (
              <p><strong>Negative Capacity Guard Triggered:</strong> One or more raw predictions fell below 0 Ah and were clamped to 0.0000 Ah so physically invalid negative capacities are not presented as real.</p>
            )}
            {hasFarExtrapolation && (
              <p><strong>Extrapolation Warning:</strong> Requested future cycle(s) extend significantly beyond the observed training range; forecast uncertainty is high.</p>
            )}
          </div>
        </div>
      )}

      {/* Future Capacity Forecast Table */}
      {result.futurePredictions.length > 0 && (
        <div>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-700">
            Future Discharge Capacity Predictions (Model Estimates — Not Measured)
          </h3>
          <div className="overflow-x-auto rounded-md border border-slate-200">
            <table className="w-full min-w-[620px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-600">
                  <th className="px-3 py-2">Future Cycle</th>
                  <th className="px-3 py-2 text-right">Predicted Capacity (Ah)</th>
                  <th className="px-3 py-2 text-right">Est. SOH (%)</th>
                  <th className="px-3 py-2 text-right">Retention (%)</th>
                  <th className="px-3 py-2">Diagnostic Flag</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {result.futurePredictions.map((fp) => (
                  <tr key={fp.cycle} className="hover:bg-slate-50/70">
                    <td className="px-3 py-2 font-mono font-medium text-slate-900">{fp.cycle}</td>
                    <td className="px-3 py-2 text-right font-mono font-semibold text-purple-900">
                      {fp.predictedCapacityAh.toFixed(4)} Ah
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-blue-800">
                      {fp.estimatedSohPercent !== null ? `${fp.estimatedSohPercent.toFixed(2)}%` : 'Not available'}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-slate-700">
                      {fp.capacityRetentionPercent !== null ? `${fp.capacityRetentionPercent.toFixed(2)}%` : 'Not available'}
                    </td>
                    <td className="px-3 py-2">
                      {fp.wasClampedFromNegative ? (
                        <StatusBadge status="critical" label={`Clamped from ${fp.rawPredictedCapacityAh.toFixed(3)} Ah`} />
                      ) : fp.isFarExtrapolation ? (
                        <StatusBadge status="warning" label="Far Extrapolation" />
                      ) : (
                        <StatusBadge status="neutral" label="Near-Horizon Forecast" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
};
