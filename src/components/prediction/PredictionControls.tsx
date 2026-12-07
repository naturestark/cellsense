import React from 'react';
import { Sliders } from 'lucide-react';
import type {
  MlFeatureKey,
  MlModelType,
  SplitStrategy,
} from '../../types/machineLearning';
import { ML_FEATURES } from '../../types/machineLearning';

interface PredictionControlsProps {
  datasetFileName: string;
  batteryIds: string[];
  isAssumedSingleBattery: boolean;
  splitStrategy: SplitStrategy;
  selectedBatteryId: string;
  holdoutTestBatteryIds: string[];
  trainRatio: number;
  availableFeatures: MlFeatureKey[];
  selectedFeatures: MlFeatureKey[];
  selectedModel: MlModelType;
  polynomialDegree: number;
  randomForestTrees: number;
  futureCyclesText: string;
  onSplitStrategyChange: (s: SplitStrategy) => void;
  onSelectedBatteryChange: (id: string) => void;
  onToggleHoldoutBattery: (id: string) => void;
  onTrainRatioChange: (ratio: number) => void;
  onToggleFeature: (f: MlFeatureKey) => void;
  onModelChange: (m: MlModelType) => void;
  onPolynomialDegreeChange: (d: number) => void;
  onRandomForestTreesChange: (n: number) => void;
  onFutureCyclesTextChange: (txt: string) => void;
}

export const PredictionControls: React.FC<PredictionControlsProps> = ({
  datasetFileName,
  batteryIds,
  isAssumedSingleBattery,
  splitStrategy,
  selectedBatteryId,
  holdoutTestBatteryIds,
  trainRatio,
  availableFeatures,
  selectedFeatures,
  selectedModel,
  polynomialDegree,
  randomForestTrees,
  futureCyclesText,
  onSplitStrategyChange,
  onSelectedBatteryChange,
  onToggleHoldoutBattery,
  onTrainRatioChange,
  onToggleFeature,
  onModelChange,
  onPolynomialDegreeChange,
  onRandomForestTreesChange,
  onFutureCyclesTextChange,
}) => {
  const canBatteryHoldout = !isAssumedSingleBattery && batteryIds.length > 1;

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-blue-700" />
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Prediction &amp; Training Configuration</h2>
            <p className="text-xs text-slate-500">Dataset: <span className="font-mono text-slate-700">{datasetFileName}</span> · Target: Future Discharge Capacity (Ah)</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {/* Validation Strategy */}
        <div>
          <label htmlFor="ml-split-strategy" className="block text-xs font-medium text-slate-700">
            Leakage-Free Validation Split
          </label>
          <select
            id="ml-split-strategy"
            value={splitStrategy}
            onChange={(e) => onSplitStrategyChange(e.target.value as SplitStrategy)}
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
          >
            <option value="chronological">Chronological Split (Single Battery)</option>
            <option value="battery-holdout" disabled={!canBatteryHoldout}>
              Battery-Wise Holdout {canBatteryHoldout ? '(Recommended Multi-Battery)' : '(Requires ≥ 2 Battery IDs)'}
            </option>
          </select>
          <p className="mt-1 text-[11px] text-slate-500">
            Never randomly shuffles cycles from the same battery.
          </p>
        </div>

        {/* Battery Selector or Holdout Selector */}
        {splitStrategy === 'chronological' ? (
          <div>
            <label htmlFor="ml-battery-select" className="block text-xs font-medium text-slate-700">
              Selected Battery
            </label>
            <select
              id="ml-battery-select"
              value={selectedBatteryId}
              disabled={isAssumedSingleBattery}
              onChange={(e) => onSelectedBatteryChange(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 disabled:bg-slate-100"
            >
              {batteryIds.map((id) => (
                <option key={id} value={id}>{id}</option>
              ))}
            </select>
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-600">
              <span>Train / Test split:</span>
              <select
                aria-label="Chronological train ratio"
                value={trainRatio}
                onChange={(e) => onTrainRatioChange(Number(e.target.value))}
                className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[11px]"
              >
                <option value={0.7}>70% / 30%</option>
                <option value={0.8}>80% / 20%</option>
              </select>
            </div>
          </div>
        ) : (
          <div>
            <span className="block text-xs font-medium text-slate-700">Held-Out Test Battery ID(s)</span>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {batteryIds.map((id) => {
                const isTest = holdoutTestBatteryIds.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onToggleHoldoutBattery(id)}
                    className={`rounded border px-2 py-1 font-mono text-[11px] ${
                      isTest
                        ? 'border-blue-600 bg-blue-50 font-semibold text-blue-900'
                        : 'border-slate-300 bg-white text-slate-600'
                    }`}
                  >
                    {id} {isTest ? '(Test)' : '(Train)'}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Model Selection & Hyperparameters */}
        <div>
          <label htmlFor="ml-model-select" className="block text-xs font-medium text-slate-700">
            Primary Model
          </label>
          <select
            id="ml-model-select"
            value={selectedModel}
            onChange={(e) => onModelChange(e.target.value as MlModelType)}
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
          >
            <option value="linear">Linear Regression (Baseline)</option>
            <option value="polynomial">Polynomial Regression</option>
            <option value="random-forest">Random Forest Regression</option>
          </select>

          {selectedModel === 'polynomial' && (
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-700">
              <label htmlFor="poly-degree">Degree (2–4):</label>
              <select
                id="poly-degree"
                value={polynomialDegree}
                onChange={(e) => onPolynomialDegreeChange(Number(e.target.value))}
                className="rounded border border-slate-300 bg-white px-2 py-0.5 font-mono text-[11px]"
              >
                <option value={2}>2 (Quadratic)</option>
                <option value={3}>3 (Cubic)</option>
                <option value={4}>4 (Quartic — watch overfitting)</option>
              </select>
            </div>
          )}

          {selectedModel === 'random-forest' && (
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-700">
              <label htmlFor="rf-trees">Trees:</label>
              <select
                id="rf-trees"
                value={randomForestTrees}
                onChange={(e) => onRandomForestTreesChange(Number(e.target.value))}
                className="rounded border border-slate-300 bg-white px-2 py-0.5 font-mono text-[11px]"
              >
                <option value={15}>15 trees</option>
                <option value={25}>25 trees</option>
                <option value={40}>40 trees</option>
              </select>
            </div>
          )}
        </div>

        {/* Future Cycle Forecast Input */}
        <div>
          <label htmlFor="ml-future-cycles" className="block text-xs font-medium text-slate-700">
            Future Cycle Numbers to Predict
          </label>
          <input
            id="ml-future-cycles"
            type="text"
            value={futureCyclesText}
            onChange={(e) => onFutureCyclesTextChange(e.target.value)}
            placeholder="e.g. 120, 140, 160, 180"
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900"
          />
          <p className="mt-1 text-[11px] text-slate-500">
            Comma-separated future cycle numbers. Extrapolation far past training range is flagged.
          </p>
        </div>
      </div>

      {/* Feature Selection Checkboxes */}
      <div className="border-t border-slate-100 pt-4">
        <p className="text-xs font-semibold text-slate-900">
          Input Feature Selection (Only Mapped Dataset Columns Offered)
        </p>
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {ML_FEATURES.map((feat) => {
            const isAvail = availableFeatures.includes(feat.key);
            const isChecked = selectedFeatures.includes(feat.key);
            return (
              <label
                key={feat.key}
                className={`flex items-start gap-2 rounded-md border p-2.5 text-xs ${
                  !isAvail
                    ? 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-400'
                    : isChecked
                    ? 'cursor-pointer border-blue-300 bg-blue-50/50 text-slate-900'
                    : 'cursor-pointer border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <input
                  type="checkbox"
                  disabled={!isAvail}
                  checked={isChecked}
                  onChange={() => onToggleFeature(feat.key)}
                  className="mt-0.5 accent-blue-700"
                />
                <span>
                  <span className="font-medium">{feat.label}</span>{' '}
                  <span className="text-[10px] opacity-75">({feat.unit})</span>
                  {!isAvail && <span className="block text-[10px]">Not mapped</span>}
                </span>
              </label>
            );
          })}
        </div>
      </div>
    </section>
  );
};
