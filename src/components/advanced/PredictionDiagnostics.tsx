import React from 'react';
import { Cpu, Info } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { TrainedModelResult } from '../../types/machineLearning';
import { computePredictionDiagnostics } from '../../services/advanced/predictionDiagnosticsService';

interface PredictionDiagnosticsProps {
  trainedResults: TrainedModelResult[];
}

export const PredictionDiagnostics: React.FC<PredictionDiagnosticsProps> = ({ trainedResults }) => {
  if (trainedResults.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-600">
        No trained ML models available yet. Train one or more models in the Prediction Lab to inspect held-out residuals and cycle-range error diagnostics.
      </div>
    );
  }

  const primary = trainedResults[0];
  const diag = computePredictionDiagnostics(primary);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[10px] uppercase text-slate-500">Inspected Model</p>
          <p className="mt-1 font-semibold text-slate-900">{diag.modelLabel}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[10px] uppercase text-slate-500">Mean Residual (Bias)</p>
          <p className="mt-1 font-mono text-base font-semibold">{diag.meanResidualBiasAh.toFixed(5)} Ah</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[10px] uppercase text-slate-500">Early vs. Late Test MAE</p>
          <p className="mt-1 font-mono text-sm font-semibold text-blue-800">
            {diag.earlyTestMaeAh !== null && diag.lateTestMaeAh !== null
              ? `${diag.earlyTestMaeAh.toFixed(4)} vs ${diag.lateTestMaeAh.toFixed(4)} Ah`
              : 'Insufficient test pts'}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[10px] uppercase text-slate-500">Residual Std Dev</p>
          <p className="mt-1 font-mono text-base font-semibold">{diag.residualStdDevAh.toFixed(5)} Ah</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-2 flex items-center gap-2">
            <Cpu className="h-4 w-4 text-purple-700" />
            <h3 className="text-xs font-semibold text-slate-900">Held-Out Residuals (Actual − Predicted, Ah) vs. Cycle</h3>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" dataKey="cycle" name="Cycle" tick={{ fontSize: 11 }} />
                <YAxis type="number" dataKey="residualAh" name="Residual" unit=" Ah" tick={{ fontSize: 11 }} />
                <ReferenceLine y={0} stroke="#475569" strokeDasharray="4 4" />
                <Tooltip />
                <Scatter name="Residual" data={diag.residuals} fill="#9333ea" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="mb-2 text-xs font-semibold text-slate-900">Held-Out Residual Distribution (Count per Bin)</h3>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={diag.histogramBins}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="rangeLabel" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
        <span>
          Residuals reflect held-out test evaluation strictly within observed data and are separate from future extrapolation uncertainty. CellSense does not display uncomputed statistical confidence intervals.
        </span>
      </div>
    </div>
  );
};
