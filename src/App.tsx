import React, { useMemo, useState } from 'react';
import { useNavigation } from './hooks/useNavigation';
import type { ColumnMapping, ParsedDataset, StandardFieldKey } from './types/dataset';
import { createEmptyColumnMapping } from './types/dataset';
import type { TrainedModelResult } from './types/machineLearning';
import type { SimulationConfig } from './types/simulation';
import { DEFAULT_SIMULATION_CONFIG } from './types/simulation';
import { validateBatteryDataset } from './services/datasetValidator';
import { analyzeBatteryDegradation, extractBatteryIds } from './services/degradationService';
import { runUpsSimulation } from './services/simulation/runtimeCalculator';
import { AppShell } from './components/layout/AppShell';
import { DashboardPage } from './pages/DashboardPage';
import type { ActivityEntry } from './pages/DashboardPage';
import { DatasetExplorerPage } from './pages/DatasetExplorerPage';
import { StatisticalAnalysisPage } from './pages/StatisticalAnalysisPage';
import { DegradationAnalysisPage } from './pages/DegradationAnalysisPage';
import { AdvancedAnalyticsDashboard } from './components/advanced/AdvancedAnalyticsDashboard';
import { BatteryRiskAnalysisPage } from './pages/BatteryRiskAnalysisPage';
import type { BatteryRiskAssessment } from './types/anomalyDetection';
import { PredictionLabPage } from './pages/PredictionLabPage';
import { DataCentreSimulatorPage } from './pages/DataCentreSimulatorPage';
import { EnergyOptimisationLabPage } from './pages/EnergyOptimisationLabPage';
import { ModelComparisonPage } from './pages/ModelComparisonPage';
import { ResearchReportsPage } from './pages/ResearchReportsPage';
import { AboutPage } from './pages/AboutPage';

export default function App() {
  const { activeSection, mobileMenuOpen, setMobileMenuOpen, navigate } = useNavigation();
  const [uploadedDataset, setUploadedDataset] = useState<ParsedDataset | null>(null);
  const [columnMapping, setColumnMapping] = useState<ColumnMapping>(createEmptyColumnMapping);
  const [trainedResults, setTrainedResults] = useState<TrainedModelResult[]>([]);
  const [riskAssessments, setRiskAssessments] = useState<BatteryRiskAssessment[]>([]);
  const [simulationConfig, setSimulationConfig] = useState<SimulationConfig>(DEFAULT_SIMULATION_CONFIG);
  const [activityLog, setActivityLog] = useState<ActivityEntry[]>([]);

  const recordActivity = (category: ActivityEntry['category'], message: string) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setActivityLog((prev) => [{ id: `${Date.now()}-${prev.length}`, category, message, timestamp }, ...prev].slice(0, 15));
  };

  const validationReport = useMemo(
    () => (uploadedDataset ? validateBatteryDataset(uploadedDataset, columnMapping) : null),
    [uploadedDataset, columnMapping]
  );

  const primaryDegradation = useMemo(() => {
    if (!uploadedDataset || !columnMapping.cycleNumber || !columnMapping.dischargeCapacity) return null;
    const { batteryIds } = extractBatteryIds(uploadedDataset, columnMapping);
    if (batteryIds.length === 0) return null;
    return analyzeBatteryDegradation(uploadedDataset, columnMapping, {
      selectedBatteryId: batteryIds[0],
      referenceMode: 'first-valid-measured',
      userNominalCapacityAh: null,
      cycleRangeMin: null,
      cycleRangeMax: null,
    });
  }, [uploadedDataset, columnMapping]);

  const simulationResult = useMemo(() => runUpsSimulation(simulationConfig), [simulationConfig]);

  const handleDatasetLoaded = (dataset: ParsedDataset) => {
    setUploadedDataset(dataset);
    setColumnMapping(createEmptyColumnMapping());
    setTrainedResults([]);
    setRiskAssessments([]);
    recordActivity('Dataset', `Loaded "${dataset.fileName}" (${dataset.rowCount} rows, ${dataset.columnCount} columns).`);
  };

  const handleMappingChange = (field: StandardFieldKey, column: string | null) => {
    setColumnMapping((prev) => ({ ...prev, [field]: column }));
    setTrainedResults([]);
    if (column) recordActivity('Dataset', `Mapped ${field} → "${column}".`);
  };

  const handleResetDataset = () => {
    setUploadedDataset(null);
    setColumnMapping(createEmptyColumnMapping());
    setTrainedResults([]);
    recordActivity('Dataset', 'Cleared dataset from browser memory.');
  };

  const renderSection = (): React.ReactNode => {
    switch (activeSection) {
      case 'dashboard':
        return (
          <DashboardPage
            dataset={uploadedDataset}
            degradation={primaryDegradation}
            trainedResults={trainedResults}
            simulationResult={simulationResult}
            activityLog={activityLog}
            onNavigate={navigate}
          />
        );
      case 'dataset-explorer':
        return (
          <DatasetExplorerPage
            dataset={uploadedDataset}
            mapping={columnMapping}
            onDatasetLoaded={handleDatasetLoaded}
            onMappingChange={handleMappingChange}
            onApplyProposedMapping={(nextMap) => {
              setColumnMapping(nextMap);
              setTrainedResults([]);
              recordActivity('Dataset', 'Accepted exact-match standard column mappings.');
            }}
            onApplyProposedMapping={(nextMap) => {
              setColumnMapping(nextMap);
              setTrainedResults([]);
              recordActivity('Dataset', 'Accepted exact-match standard column mappings.');
            }}
            onClearMapping={() => {
              setColumnMapping(createEmptyColumnMapping());
              setTrainedResults([]);
            }}
            onResetDataset={handleResetDataset}
          />
        );
      case 'statistical-analysis':
        return (
          <StatisticalAnalysisPage
            dataset={uploadedDataset}
            mapping={columnMapping}
            onNavigate={navigate}
          />
        );
      case 'degradation-analysis':
        return (
          <DegradationAnalysisPage
            dataset={uploadedDataset}
            mapping={columnMapping}
            onNavigate={navigate}
          />
        );
      case 'advanced-analytics':
        return (
          <AdvancedAnalyticsDashboard
            dataset={uploadedDataset}
            mapping={columnMapping}
            trainedResults={trainedResults}
            onNavigate={navigate}
          />
        );
      case 'battery-risk':
        return (
          <BatteryRiskAnalysisPage
            dataset={uploadedDataset}
            mapping={columnMapping}
            onAssessmentsComputed={setRiskAssessments}
            onNavigate={navigate}
          />
        );
      case 'prediction-lab':
        return (
          <PredictionLabPage
            dataset={uploadedDataset}
            mapping={columnMapping}
            trainedResults={trainedResults}
            onTrainedResultsChange={(results) => {
              setTrainedResults(results);
              recordActivity('ML', `Trained ${results.map((r) => r.modelLabel).join(', ')}.`);
            }}
            onNavigate={navigate}
          />
        );
      case 'data-centre-simulator':
        return (
          <DataCentreSimulatorPage
            dataset={uploadedDataset}
            mapping={columnMapping}
            config={simulationConfig}
            onConfigChange={(next) => {
              setSimulationConfig(next);
            }}
          />
        );
      case 'energy-optimisation':
        return (
          <EnergyOptimisationLabPage
            dataset={uploadedDataset}
            mapping={columnMapping}
          />
        );
      case 'model-comparison':
        return <ModelComparisonPage trainedResults={trainedResults} onNavigate={navigate} />;
      case 'research-reports':
        return (
          <ResearchReportsPage
            dataset={uploadedDataset}
            mapping={columnMapping}
            validation={validationReport}
            degradation={primaryDegradation}
            trainedResults={trainedResults}
            simulationConfig={simulationConfig}
            simulationResult={simulationResult}
            onReportExported={() => recordActivity('Report', 'Exported research report summary CSV.')}
          />
        );
      case 'about':
        return <AboutPage />;
      default:
        return (
          <DashboardPage
            dataset={uploadedDataset}
            degradation={primaryDegradation}
            trainedResults={trainedResults}
            simulationResult={simulationResult}
            activityLog={activityLog}
            onNavigate={navigate}
          />
        );
    }
  };

  return (
    <AppShell
      activeSection={activeSection}
      mobileMenuOpen={mobileMenuOpen}
      onSelectSection={navigate}
      onOpenMobileMenu={() => setMobileMenuOpen(true)}
      onCloseMobileMenu={() => setMobileMenuOpen(false)}
    >
      {renderSection()}
    </AppShell>
  );
}
