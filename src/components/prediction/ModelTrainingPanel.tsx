import React from 'react';
import { AlertTriangle, Cpu, GitCompare, Loader2, Play } from 'lucide-react';
import type { PreparedMlDataset } from '../../types/machineLearning';
import { MIN_TEST_SAMPLES, MIN_TRAIN_SAMPLES } from '../../services/ml/dataPreparation';
import { StatusBadge } from '../common/StatusBadge';

interface ModelTrainingPanelProps {
  prepared: PreparedMlDataset;
  isTraining: boolean;
  error: string | null;
  onTrainSelected: () => void;
  onTrainCompareAll: () => void;
}

export const ModelTrainingPanel: React.FC<ModelTrainingPanelProps> = ({
  prepared,
  isTraining,
  error,
  onTrainSelected,
  onTrainCompareAll,
}) => {
  const canTrain =
    prepared.trainSamples.length >= MIN_TRAIN_SAMPLES &&
    prepared.testSamples.length >= MIN_TEST_SAMPLES &&
    prepared.selectedFeatures.length > 0;

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold text-slate-900">Training Data Readiness &amp; Execution</h2>
            <StatusBadge
              status={canTrain ? 'normal' : 'warning'}
              label={canTrain ? 'Ready to Train' : 'Insufficient Samples'}
            />
          </div>
          <p className="mt-1 text-xs text-slate-600">{prepared.validationLabel}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!canTrain || isTraining}
            onClick={onTrainSelected}
            className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {isTraining ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
            Train Selected Model
          </button>
          <button
            type="button"
            disabled={!canTrain || isTraining}
            onClick={onTrainCompareAll}
            className="inline-flex items-center gap-1.5 rounded-md border border-blue-700 bg-white px-3.5 py-2 text-xs font-medium text-blue-800 hover:bg-blue-50 disabled:cursor-not-allowed disabled:border-slate-300 disabled:text-slate-400"
          >
            <GitCompare className="h-3.5 w-3.5" />
            Train &amp; Compare All 3 Models
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
          <p className="text-[10px] font-semibold uppercase text-slate-500">Usable Samples</p>
          <p className="mt-1 font-mono text-sm font-semibold text-slate-900">{prepared.allSamples.length}</p>
        </div>
        <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
          <p className="text-[10px] font-semibold uppercase text-slate-500">Training Samples</p>
          <p className="mt-1 font-mono text-sm font-semibold text-blue-800">{prepared.trainSamples.length}</p>
        </div>
        <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
          <p className="text-[10px] font-semibold uppercase text-slate-500">Held-Out Test Samples</p>
          <p className="mt-1 font-mono text-sm font-semibold text-cyan-800">{prepared.testSamples.length}</p>
        </div>
        <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
          <p className="text-[10px] font-semibold uppercase text-slate-500">Selected Features</p>
          <p className="mt-1 font-mono text-sm font-semibold text-slate-900">{prepared.selectedFeatures.length}</p>
        </div>
      </div>

      {!canTrain && (
        <div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          <Cpu className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <span>
            Training requires at least {MIN_TRAIN_SAMPLES} training samples, {MIN_TEST_SAMPLES} held-out test samples, and at least 1 selected feature.
          </span>
        </div>
      )}

      {prepared.warnings.length > 0 && (
        <div className="rounded-md border border-amber-200 bg-amber-50/60 p-3 text-xs text-amber-950">
          <div className="flex items-center gap-1.5 font-semibold">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
            Data Preparation Notices
          </div>
          <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[11px] text-amber-900">
            {prepared.warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-900">
          <strong>Training Error:</strong> {error}
        </div>
      )}
    </section>
  );
};
