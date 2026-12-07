import React, { useEffect, useMemo, useState } from 'react';
import { Cpu } from 'lucide-react';
import type { SectionId } from '../types/cellsense';
import type { ColumnMapping, ParsedDataset } from '../types/dataset';
import type {
  MlFeatureKey,
  MlModelType,
  SplitStrategy,
  TrainedModelResult,
} from '../types/machineLearning';
import { extractBatteryIds } from '../services/degradationService';
import { getAvailableMlFeatures, prepareMlDataset } from '../services/ml/dataPreparation';
import { parseFutureCyclesInput, trainAndEvaluateModel } from '../services/ml/predictionService';
import { SectionHeader } from '../components/common/SectionHeader';
import { EmptyState } from '../components/common/EmptyState';
import { PredictionControls } from '../components/prediction/PredictionControls';
import { ModelTrainingPanel } from '../components/prediction/ModelTrainingPanel';
import { PredictionResults } from '../components/prediction/PredictionResults';
import { PredictionCharts } from '../components/prediction/PredictionCharts';
import { ModelComparison } from '../components/prediction/ModelComparison';
import { MethodologyPanel } from '../components/prediction/MethodologyPanel';

interface PredictionLabPageProps {
  dataset: ParsedDataset | null;
  mapping: ColumnMapping;
  trainedResults: TrainedModelResult[];
  onTrainedResultsChange: (results: TrainedModelResult[]) => void;
  onNavigate: (id: SectionId) => void;
}

export const PredictionLabPage: React.FC<PredictionLabPageProps> = ({
  dataset,
  mapping,
  trainedResults,
  onTrainedResultsChange,
  onNavigate,
}) => {
  const batteryInfo = useMemo(
    () => (dataset ? extractBatteryIds(dataset, mapping) : { batteryIds: [], isAssumedSingleBattery: true }),
    [dataset, mapping]
  );
  const availableFeatures = useMemo(() => getAvailableMlFeatures(mapping), [mapping]);

  const [splitStrategy, setSplitStrategy] = useState<SplitStrategy>('chronological');
  const [selectedBatteryId, setSelectedBatteryId] = useState<string>('');
  const [holdoutTestBatteryIds, setHoldoutTestBatteryIds] = useState<string[]>([]);
  const [trainRatio, setTrainRatio] = useState<number>(0.8);
  const [selectedFeatures, setSelectedFeatures] = useState<MlFeatureKey[]>(['cycleNumber']);
  const [selectedModel, setSelectedModel] = useState<MlModelType>('linear');
  const [polynomialDegree, setPolynomialDegree] = useState<number>(2);
  const [randomForestTrees, setRandomForestTrees] = useState<number>(25);
  const [futureCyclesText, setFutureCyclesText] = useState<string>('');
  const [isTraining, setIsTraining] = useState(false);
  const [trainError, setTrainError] = useState<string | null>(null);

  useEffect(() => {
    if (batteryInfo.batteryIds.length > 0 && !batteryInfo.batteryIds.includes(selectedBatteryId)) {
      setSelectedBatteryId(batteryInfo.batteryIds[0]);
      if (batteryInfo.batteryIds.length > 1) {
        setHoldoutTestBatteryIds([batteryInfo.batteryIds[batteryInfo.batteryIds.length - 1]]);
      }
    }
  }, [batteryInfo.batteryIds, selectedBatteryId]);

  useEffect(() => {
    setSelectedFeatures((prev) => {
      const filtered = prev.filter((f) => availableFeatures.includes(f));
      if (filtered.length > 0) return filtered;
      return availableFeatures.includes('cycleNumber') ? ['cycleNumber'] : availableFeatures.slice(0, 1);
    });
  }, [availableFeatures]);

  const prepared = useMemo(() => {
    if (!dataset) return null;
    return prepareMlDataset(dataset, mapping, {
      splitStrategy,
      selectedBatteryId,
      holdoutTestBatteryIds,
      trainRatio,
      selectedFeatures,
    });
  }, [dataset, mapping, splitStrategy, selectedBatteryId, holdoutTestBatteryIds, trainRatio, selectedFeatures]);

  useEffect(() => {
    if (prepared?.maxObservedCycle && futureCyclesText.trim() === '') {
      const m = prepared.maxObservedCycle;
      setFutureCyclesText(`${m + 5}, ${m + 10}, ${m + 15}, ${m + 20}`);
    }
  }, [prepared?.maxObservedCycle, futureCyclesText]);

  const runTraining = (modelsToTrain: MlModelType[]) => {
    if (!prepared) return;
    setTrainError(null);
    setIsTraining(true);
    try {
      const futureCycles = parseFutureCyclesInput(futureCyclesText, prepared.maxObservedCycle);
      const results = modelsToTrain.map((mType) =>
        trainAndEvaluateModel(prepared, mType, {
          polynomialDegree,
          randomForestTrees,
          futureCycles,
        })
      );
      onTrainedResultsChange(results);
    } catch (err) {
      setTrainError(err instanceof Error ? err.message : 'Model training failed.');
    } finally {
      setIsTraining(false);
    }
  };

  const activeResult =
    trainedResults.find((r) => r.modelType === selectedModel) ?? trainedResults[0] ?? null;

  const coreMapped = Boolean(mapping.cycleNumber && mapping.dischargeCapacity);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Machine Learning Prediction Lab"
        subtitle="Train and evaluate browser-native Linear Regression, Polynomial Regression, and Random Forest models on uploaded battery data without data leakage."
        origin={dataset && coreMapped ? 'real-uploaded' : 'real-pending'}
        originLabel={dataset && coreMapped ? `Local Browser ML · ${dataset.fileName}` : 'Requires Uploaded & Mapped CSV'}
      />

      {!dataset || !coreMapped ? (
        <EmptyState
          icon={Cpu}
          badge="Real Research Dataset Required"
          title="Upload and Map a Battery CSV to Train ML Models"
          description="Upload a lithium-ion cycling CSV in Research Dataset Explorer and map Cycle Number and Discharge Capacity before training regression models."
          actionLabel="Go to Research Dataset Explorer"
          onAction={() => onNavigate('dataset-explorer')}
        />
      ) : prepared ? (
        <>
          <PredictionControls
            datasetFileName={dataset.fileName}
            batteryIds={batteryInfo.batteryIds}
            isAssumedSingleBattery={batteryInfo.isAssumedSingleBattery}
            splitStrategy={prepared.splitStrategy}
            selectedBatteryId={selectedBatteryId}
            holdoutTestBatteryIds={holdoutTestBatteryIds}
            trainRatio={trainRatio}
            availableFeatures={availableFeatures}
            selectedFeatures={selectedFeatures}
            selectedModel={selectedModel}
            polynomialDegree={polynomialDegree}
            randomForestTrees={randomForestTrees}
            futureCyclesText={futureCyclesText}
            onSplitStrategyChange={setSplitStrategy}
            onSelectedBatteryChange={setSelectedBatteryId}
            onToggleHoldoutBattery={(id) =>
              setHoldoutTestBatteryIds((prev) =>
                prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
              )
            }
            onTrainRatioChange={setTrainRatio}
            onToggleFeature={(f) =>
              setSelectedFeatures((prev) =>
                prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]
              )
            }
            onModelChange={setSelectedModel}
            onPolynomialDegreeChange={setPolynomialDegree}
            onRandomForestTreesChange={setRandomForestTrees}
            onFutureCyclesTextChange={setFutureCyclesText}
          />

          <ModelTrainingPanel
            prepared={prepared}
            isTraining={isTraining}
            error={trainError}
            onTrainSelected={() => runTraining([selectedModel])}
            onTrainCompareAll={() => runTraining(['linear', 'polynomial', 'random-forest'])}
          />

          {activeResult && (
            <>
              <PredictionResults result={activeResult} />
              <PredictionCharts
                prepared={prepared}
                activeResult={activeResult}
                comparedResults={trainedResults}
              />
              <ModelComparison results={trainedResults} />
            </>
          )}

          <MethodologyPanel />
        </>
      ) : null}
    </div>
  );
};
