import React, { useEffect, useMemo, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import type { SectionId } from '../types/cellsense';
import type { ColumnMapping, ParsedDataset } from '../types/dataset';
import type { AnomalyDetectionSettings, BatteryRiskAssessment } from '../types/anomalyDetection';
import { DEFAULT_ANOMALY_SETTINGS } from '../types/anomalyDetection';
import { extractBatteryIds } from '../services/degradationService';
import { analyzeBatteryAnomalies } from '../services/anomaly/anomalyDetectionService';
import { buildAnomalyReportCsv } from '../services/anomaly/anomalyExportService';
import { SectionHeader } from '../components/common/SectionHeader';
import { EmptyState } from '../components/common/EmptyState';
import { StatusBadge } from '../components/common/StatusBadge';
import { RiskControlsPanel } from '../components/anomaly/RiskControlsPanel';
import { AnomalyCharts } from '../components/anomaly/AnomalyCharts';
import { AnomalyDetailTable } from '../components/anomaly/AnomalyDetailTable';
import { RiskScientificExplanation } from '../components/anomaly/RiskScientificExplanation';

interface BatteryRiskAnalysisPageProps {
  dataset: ParsedDataset | null;
  mapping: ColumnMapping;
  onAssessmentsComputed?: (assessments: BatteryRiskAssessment[]) => void;
  onNavigate: (id: SectionId) => void;
}

export const BatteryRiskAnalysisPage: React.FC<BatteryRiskAnalysisPageProps> = ({
  dataset,
  mapping,
  onAssessmentsComputed,
  onNavigate,
}) => {
  const batteryInfo = useMemo(
    () => (dataset ? extractBatteryIds(dataset, mapping) : { batteryIds: [], isAssumedSingleBattery: true }),
    [dataset, mapping]
  );

  const [selectedBatteryId, setSelectedBatteryId] = useState<string>('');
  const [settings, setSettings] = useState<AnomalyDetectionSettings>(DEFAULT_ANOMALY_SETTINGS);

  const activeBatteryId = batteryInfo.batteryIds.includes(selectedBatteryId)
    ? selectedBatteryId
    : batteryInfo.batteryIds[0] ?? '';

  const allAssessments = useMemo(() => {
    if (!dataset || !mapping.cycleNumber) return [];
    return batteryInfo.batteryIds.map((id) => analyzeBatteryAnomalies(dataset, mapping, id, settings));
  }, [dataset, mapping, batteryInfo.batteryIds, settings]);

  useEffect(() => {
    if (allAssessments.length > 0 && onAssessmentsComputed) {
      onAssessmentsComputed(allAssessments);
    }
  }, [allAssessments, onAssessmentsComputed]);

  const activeAssessment =
    allAssessments.find((a) => a.batteryId === activeBatteryId) ?? allAssessments[0] ?? null;

  const handleExportCsv = () => {
    if (!dataset || allAssessments.length === 0) return;
    const csv = buildAnomalyReportCsv(dataset.fileName, allAssessments, settings);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'cellsense_anomaly_report.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const riskBadgeStatus = (level: BatteryRiskAssessment['riskLevel']) =>
    level === 'Normal' ? 'normal' : level === 'Monitor' ? 'warning' : level === 'Elevated' ? 'critical' : 'neutral';

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Battery Risk & Anomaly Detection"
        subtitle="Transparent statistical (Z-score / IQR) and consecutive-cycle trend anomaly detection on uploaded battery datasets."
        origin={dataset && mapping.cycleNumber ? 'real-uploaded' : 'real-pending'}
        originLabel={dataset && mapping.cycleNumber ? `Educational Research Tool · ${dataset.fileName}` : 'Requires Uploaded & Mapped CSV'}
      />

      <div className="flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-950">
        <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700" />
        <span>Educational Research Indicator Only — Not a certified battery safety system or failure probability predictor.</span>
      </div>

      {!dataset || !mapping.cycleNumber ? (
        <EmptyState
          icon={ShieldAlert}
          badge="Real Research Dataset Required"
          title="Upload and Map a Battery CSV to Run Anomaly Detection"
          description="Upload a lithium-ion cycling CSV in Research Dataset Explorer and map Cycle Number plus at least one measurement column."
          actionLabel="Open Research Dataset Explorer"
          onAction={() => onNavigate('dataset-explorer')}
        />
      ) : activeAssessment ? (
        <>
          <RiskControlsPanel
            batteryIds={batteryInfo.batteryIds}
            selectedBatteryId={activeBatteryId}
            mapping={mapping}
            settings={settings}
            onBatteryChange={setSelectedBatteryId}
            onSettingsChange={setSettings}
            onReset={() => setSettings(DEFAULT_ANOMALY_SETTINGS)}
            onExportCsv={handleExportCsv}
          />

          {/* 1. Risk Overview KPIs */}
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 xl:grid-cols-6 text-xs">
            <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm">
              <p className="text-[10px] uppercase text-slate-500">Research Indicator</p>
              <div className="mt-1.5">
                <StatusBadge status={riskBadgeStatus(activeAssessment.riskLevel)} label={activeAssessment.riskLevel} />
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm">
              <p className="text-[10px] uppercase text-slate-500">Selected Battery</p>
              <p className="mt-1 truncate font-mono text-sm font-semibold">{activeAssessment.batteryId}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm">
              <p className="text-[10px] uppercase text-slate-500">Observations Analysed</p>
              <p className="mt-1 font-mono text-base font-semibold">{activeAssessment.observationsAnalysed}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm">
              <p className="text-[10px] uppercase text-slate-500">Total Anomalies</p>
              <p className="mt-1 font-mono text-base font-semibold text-red-700">{activeAssessment.totalAnomalies}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm">
              <p className="text-[10px] uppercase text-slate-500">Affected Cycles</p>
              <p className="mt-1 font-mono text-base font-semibold">{activeAssessment.affectedCyclesCount}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm">
              <p className="text-[10px] uppercase text-slate-500">Top Category</p>
              <p className="mt-1 truncate font-semibold text-slate-900">{activeAssessment.mostFrequentCategory}</p>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm text-xs text-slate-700">
            <strong>Indicator Rationale:</strong> {activeAssessment.riskRationale}
          </div>

          <AnomalyCharts assessment={activeAssessment} allAssessments={allAssessments} />
          <AnomalyDetailTable anomalies={activeAssessment.anomalies} />
          <RiskScientificExplanation />
        </>
      ) : null}
    </div>
  );
};
