import React, { useEffect, useMemo, useState } from 'react';
import { FlaskConical } from 'lucide-react';
import type { SectionId } from '../types/cellsense';
import type { ColumnMapping, ParsedDataset } from '../types/dataset';
import type { BatteryAnalysisSettings } from '../types/batteryAnalysis';
import {
  analyzeBatteryDegradation,
  buildBatteryComparison,
  extractBatteryIds,
} from '../services/degradationService';
import { SectionHeader } from '../components/common/SectionHeader';
import { EmptyState } from '../components/common/EmptyState';
import { BatteryReferenceSettings } from '../components/research/BatteryReferenceSettings';
import { BatteryHealthDashboard } from '../components/research/BatteryHealthDashboard';
import { DegradationCharts } from '../components/research/DegradationCharts';
import { TemperatureAnalysis } from '../components/research/TemperatureAnalysis';
import { ResistanceAnalysis } from '../components/research/ResistanceAnalysis';
import { ScientificInterpretation } from '../components/research/ScientificInterpretation';

interface DegradationAnalysisPageProps {
  dataset: ParsedDataset | null;
  mapping: ColumnMapping;
  onNavigate: (id: SectionId) => void;
}

export const DegradationAnalysisPage: React.FC<DegradationAnalysisPageProps> = ({
  dataset,
  mapping,
  onNavigate,
}) => {
  const batteryInfo = useMemo(
    () => (dataset ? extractBatteryIds(dataset, mapping) : { batteryIds: [], isAssumedSingleBattery: true }),
    [dataset, mapping]
  );

  const [settings, setSettings] = useState<BatteryAnalysisSettings>({
    selectedBatteryId: '',
    referenceMode: 'first-valid-measured',
    userNominalCapacityAh: null,
    cycleRangeMin: null,
    cycleRangeMax: null,
  });

  // Per-battery user nominal capacity map so each battery retains its own reference capacity
  const [nominalByBattery, setNominalByBattery] = useState<Record<string, number | null>>({});

  useEffect(() => {
    if (batteryInfo.batteryIds.length > 0 && !batteryInfo.batteryIds.includes(settings.selectedBatteryId)) {
      const firstId = batteryInfo.batteryIds[0];
      setSettings((prev) => ({
        ...prev,
        selectedBatteryId: firstId,
        userNominalCapacityAh: nominalByBattery[firstId] ?? null,
        cycleRangeMin: null,
        cycleRangeMax: null,
      }));
    }
  }, [batteryInfo.batteryIds, settings.selectedBatteryId, nominalByBattery]);

  const handleSettingsChange = (next: BatteryAnalysisSettings) => {
    setSettings(next);
    if (next.selectedBatteryId) {
      setNominalByBattery((prev) => ({
        ...prev,
        [next.selectedBatteryId]: next.userNominalCapacityAh,
      }));
    }
  };

  const result = useMemo(() => {
    if (!dataset) return null;
    return analyzeBatteryDegradation(dataset, mapping, settings);
  }, [dataset, mapping, settings]);

  const comparisonRows = useMemo(() => {
    if (!dataset || batteryInfo.batteryIds.length <= 1) return [];
    return buildBatteryComparison(dataset, mapping, settings.referenceMode, nominalByBattery);
  }, [dataset, mapping, batteryInfo.batteryIds.length, settings.referenceMode, nominalByBattery]);

  const coreMapped = Boolean(mapping.cycleNumber && mapping.dischargeCapacity);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Battery Health & Degradation Analysis"
        subtitle="Calculate genuine State of Health (SOH), capacity retention, capacity fade, degradation rates, and thermal/resistance trends from uploaded data."
        origin={dataset && coreMapped ? 'real-uploaded' : 'real-pending'}
        originLabel={
          dataset && coreMapped
            ? `Analysing: ${dataset.fileName}`
            : 'Requires Uploaded & Mapped CSV'
        }
      />

      {!dataset ? (
        <EmptyState
          icon={FlaskConical}
          badge="No Research Dataset Loaded"
          title="Upload a Battery Research CSV to Run Degradation Analysis"
          description="Upload a lithium-ion cycling CSV in Research Dataset Explorer and map Cycle Number and Discharge Capacity to compute SOH, capacity fade, and degradation trends."
          actionLabel="Go to Research Dataset Explorer"
          onAction={() => onNavigate('dataset-explorer')}
        />
      ) : !coreMapped ? (
        <EmptyState
          icon={FlaskConical}
          badge="Required Columns Unmapped"
          title="Map Cycle Number and Discharge Capacity First"
          description={`Dataset "${dataset.fileName}" is loaded in browser memory, but Cycle Number and Discharge Capacity must be mapped in Section 4 of Research Dataset Explorer before SOH and capacity fade can be calculated.`}
          actionLabel="Open Column Mapping"
          onAction={() => onNavigate('dataset-explorer')}
        />
      ) : result ? (
        <>
          <BatteryReferenceSettings
            batteryIds={batteryInfo.batteryIds}
            isAssumedSingleBattery={batteryInfo.isAssumedSingleBattery}
            settings={settings}
            firstValidMeasuredCapacityAh={result.firstValidMeasuredCapacityAh}
            minAvailableCycle={result.minAvailableCycle}
            maxAvailableCycle={result.maxAvailableCycle}
            referenceSourceLabel={result.referenceSourceLabel}
            onChange={handleSettingsChange}
            onResetRange={() => setSettings((prev) => ({ ...prev, cycleRangeMin: null, cycleRangeMax: null }))}
          />

          <BatteryHealthDashboard
            result={result}
            comparisonRows={comparisonRows}
            onSelectBattery={(id) =>
              setSettings((prev) => ({
                ...prev,
                selectedBatteryId: id,
                userNominalCapacityAh: nominalByBattery[id] ?? null,
                cycleRangeMin: null,
                cycleRangeMax: null,
              }))
            }
          />

          <DegradationCharts result={result} />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <TemperatureAnalysis summary={result.temperatureSummary} />
            <ResistanceAnalysis summary={result.resistanceSummary} />
          </div>

          <ScientificInterpretation />
        </>
      ) : null}
    </div>
  );
};
