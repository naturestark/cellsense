import React from 'react';
import type { SectionId } from '../types/cellsense';
import type { TrainedModelResult } from '../types/machineLearning';
import { MODEL_BENCHMARK_CARDS } from '../data/simulatedData';
import { SectionHeader } from '../components/common/SectionHeader';
import { StatusBadge } from '../components/common/StatusBadge';
import { ModelComparison } from '../components/prediction/ModelComparison';

interface ModelComparisonPageProps {
  trainedResults: TrainedModelResult[];
  onNavigate: (id: SectionId) => void;
}

export const ModelComparisonPage: React.FC<ModelComparisonPageProps> = ({
  trainedResults,
  onNavigate,
}) => (
  <div className="space-y-6">
    <SectionHeader
      title="Model Comparison"
      subtitle="Structured benchmarking framework comparing Linear Regression, Polynomial Regression, and Random Forest on equivalent held-out test data."
      origin={trainedResults.length > 0 ? 'real-uploaded' : 'real-pending'}
      originLabel={
        trainedResults.length > 0
          ? `${trainedResults.length} Trained Model(s)`
          : 'No Fabricated Accuracy Scores'
      }
      rightSlot={
        <button
          type="button"
          onClick={() => onNavigate('prediction-lab')}
          className="rounded-md bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800"
        >
          Open Prediction Lab
        </button>
      }
    />

    {trainedResults.length > 0 && <ModelComparison results={trainedResults} />}

    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      {MODEL_BENCHMARK_CARDS.map((card) => {
        const key =
          card.name === 'Linear Regression'
            ? 'linear'
            : card.name === 'Polynomial Regression'
            ? 'polynomial'
            : 'random-forest';
        const match = trainedResults.find((r) => r.modelType === key);
        return (
          <div key={card.name} className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-slate-900">{card.name}</h2>
                <StatusBadge
                  status={match ? 'normal' : 'neutral'}
                  label={match ? 'Evaluated' : 'Untrained'}
                />
              </div>
              <p className="mt-1 text-[11px] font-medium uppercase tracking-wider text-blue-700">{card.family}</p>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600">{card.summary}</p>
              <p className="mt-2 text-xs text-slate-500">
                <strong className="text-slate-700">Expected role:</strong> {card.strengths}
              </p>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-center">
              <div className="rounded-md bg-slate-50 py-2">
                <p className="text-[10px] font-semibold uppercase text-slate-500">MAE (Ah)</p>
                <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900">
                  {match ? match.metrics.maeAh.toFixed(4) : '—'}
                </p>
              </div>
              <div className="rounded-md bg-slate-50 py-2">
                <p className="text-[10px] font-semibold uppercase text-slate-500">RMSE (Ah)</p>
                <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900">
                  {match ? match.metrics.rmseAh.toFixed(4) : '—'}
                </p>
              </div>
              <div className="rounded-md bg-slate-50 py-2">
                <p className="text-[10px] font-semibold uppercase text-slate-500">R²</p>
                <p className="mt-0.5 font-mono text-sm font-semibold text-blue-800">
                  {match && match.metrics.r2Score !== null ? match.metrics.r2Score.toFixed(4) : '—'}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  </div>
);
