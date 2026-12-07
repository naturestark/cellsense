import React, { useMemo, useState } from 'react';
import { Microscope } from 'lucide-react';
import type { SectionId } from '../../types/cellsense';
import type { ColumnMapping, ParsedDataset } from '../../types/dataset';
import type { TrainedModelResult } from '../../types/machineLearning';
import type { AdvancedAnalyticsTab } from '../../types/advancedAnalytics';
import { analyzeBatteryDegradation, extractBatteryIds } from '../../services/degradationService';
import { compareEarlyVsLateDegradation } from '../../services/advanced/rollingAnalysisService';
import { analyzeDegradationPhases } from '../../services/advanced/degradationPhaseService';
import { analyzeColumnIqrOutliers } from '../../services/advanced/outlierDetectionService';
import { buildBatteryLabComparison } from '../../services/advanced/batteryComparisonService';
import { generateResearchInsights } from '../../services/advanced/researchInsightsService';
import { SectionHeader } from '../common/SectionHeader';
import { EmptyState } from '../common/EmptyState';
import { DegradationIntelligence } from './DegradationIntelligence';
import { TemperatureInsights } from './TemperatureInsights';
import { ResistanceInsights } from './ResistanceInsights';
import { StatisticalInsights } from './StatisticalInsights';
import { BatteryComparisonLab } from './BatteryComparisonLab';
import { PredictionDiagnostics } from './PredictionDiagnostics';
import { ChemistryResearchPanel } from './ChemistryResearchPanel';

const TABS: Array<{ id: AdvancedAnalyticsTab; label: string }> = [
  { id: 'degradation-intelligence', label: 'Degradation Intelligence' },
  { id: 'temperature', label: 'Temperature Analysis' },
  { id: 'resistance', label: 'Resistance Analysis' },
  { id: 'statistics', label: 'Statistical Insights' },
  { id: 'comparison-lab', label: 'Battery Comparison Lab' },
  { id: 'prediction-diagnostics', label: 'Prediction Diagnostics' },
  { id: 'chemistry-connection', label: 'Chemistry Connection' },
];

interface AdvancedAnalyticsDashboardProps {
  dataset: ParsedDataset | null;
  mapping: ColumnMapping;
  trainedResults: TrainedModelResult[];
  onNavigate: (id: SectionId) => void;
}

export const AdvancedAnalyticsDashboard: React.FC<AdvancedAnalyticsDashboardProps> = ({
  dataset,
  mapping,
  trainedResults,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<AdvancedAnalyticsTab>('degradation-intelligence');
  const batteryInfo = useMemo(
    () => (dataset ? extractBatteryIds(dataset, mapping) : { batteryIds: [], isAssumedSingleBattery: true }),
    [dataset, mapping]
  );
  const [selectedBatteryId, setSelectedBatteryId] = useState<string>('');
  const activeBatteryId = batteryInfo.batteryIds.includes(selectedBatteryId)
    ? selectedBatteryId
    : batteryInfo.batteryIds[0] ?? '';

  const coreMapped = Boolean(dataset && mapping.cycleNumber && mapping.dischargeCapacity);

  const degradation = useMemo(() => {
    if (!dataset || !coreMapped || !activeBatteryId) return null;
    return analyzeBatteryDegradation(dataset, mapping, {
      selectedBatteryId: activeBatteryId,
      referenceMode: 'first-valid-measured',
      userNominalCapacityAh: null,
      cycleRangeMin: null,
      cycleRangeMax: null,
    });
  }, [dataset, mapping, coreMapped, activeBatteryId]);

  const earlyLate = useMemo(
    () => (degradation ? compareEarlyVsLateDegradation(degradation.cycleSeries, degradation.referenceCapacityAh) : null),
    [degradation]
  );

  const phases = useMemo(
    () => (degradation ? analyzeDegradationPhases(degradation.cycleSeries) : null),
    [degradation]
  );

  const outlierBundle = useMemo(() => {
    if (!dataset) return { summaries: [], flagged: [] };
    const numericCols = dataset.columnProfiles.filter((c) => c.isNumeric).map((c) => c.name);
    const summaries = [];
    const flagged = [];
    for (const col of numericCols) {
      const res = analyzeColumnIqrOutliers(dataset, col, mapping.cycleNumber);
      summaries.push(res.summary);
      flagged.push(...res.flagged);
    }
    return { summaries, flagged };
  }, [dataset, mapping.cycleNumber]);

  const comparison = useMemo(() => {
    if (!dataset || !coreMapped) return { rows: [], normalizedOverlay: [], compatibilityWarnings: [] };
    return buildBatteryLabComparison(dataset, mapping, batteryInfo.batteryIds.slice(0, 4));
  }, [dataset, mapping, coreMapped, batteryInfo.batteryIds]);

  const insights = useMemo(() => {
    if (!degradation || !earlyLate) return [];
    return generateResearchInsights({
      degradation,
      earlyLate,
      comparisonRows: comparison.rows,
      iqrSummaries: outlierBundle.summaries,
    });
  }, [degradation, earlyLate, comparison.rows, outlierBundle.summaries]);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Advanced Battery Analytics & Research Intelligence"
        subtitle="Rolling degradation rates, phase exploration, Pearson/Spearman correlations, 1.5×IQR outlier inspection, battery comparison, and prediction diagnostics."
        origin={coreMapped ? 'real-uploaded' : 'real-pending'}
        originLabel={coreMapped && dataset ? `Real CSV · ${dataset.fileName}` : 'Requires Uploaded & Mapped CSV'}
        rightSlot={
          coreMapped && batteryInfo.batteryIds.length > 1 ? (
            <select
              aria-label="Select battery for advanced analytics"
              value={activeBatteryId}
              onChange={(e) => setSelectedBatteryId(e.target.value)}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900"
            >
              {batteryInfo.batteryIds.map((id) => (
                <option key={id} value={id}>{id}</option>
              ))}
            </select>
          ) : undefined
        }
      />

      {!coreMapped || !dataset || !degradation || !earlyLate || !phases ? (
        <EmptyState
          icon={Microscope}
          badge="Real Research Dataset Required"
          title="Upload and Map a Battery CSV to Unlock Advanced Analytics"
          description="Upload a lithium-ion cycling CSV in Research Dataset Explorer and map Cycle Number and Discharge Capacity."
          actionLabel="Open Research Dataset Explorer"
          onAction={() => onNavigate('dataset-explorer')}
        />
      ) : (
        <>
          {/* Sub-module Tabs */}
          <div className="flex flex-wrap gap-1.5 rounded-lg border border-slate-200 bg-white p-1.5 shadow-sm">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeTab === tab.id ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'degradation-intelligence' && (
            <DegradationIntelligence
              degradation={degradation}
              earlyLate={earlyLate}
              phases={phases}
              insights={insights}
            />
          )}
          {activeTab === 'temperature' && <TemperatureInsights degradation={degradation} />}
          {activeTab === 'resistance' && <ResistanceInsights degradation={degradation} />}
          {activeTab === 'statistics' && (
            <StatisticalInsights
              dataset={dataset}
              iqrSummaries={outlierBundle.summaries}
              flaggedOutliers={outlierBundle.flagged}
            />
          )}
          {activeTab === 'comparison-lab' && (
            <BatteryComparisonLab
              dataset={dataset}
              mapping={mapping}
              batteryIds={batteryInfo.batteryIds}
            />
          )}
          {activeTab === 'prediction-diagnostics' && (
            <PredictionDiagnostics trainedResults={trainedResults} />
          )}
          {activeTab === 'chemistry-connection' && <ChemistryResearchPanel />}
        </>
      )}
    </div>
  );
};
