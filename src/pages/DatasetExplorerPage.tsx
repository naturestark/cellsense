import React, { useMemo, useState } from 'react';
import { CheckCircle2, Database, Sparkles } from 'lucide-react';
import type { ColumnMapping, ParsedDataset, StandardFieldKey } from '../types/dataset';
import { parseCsvFile } from '../services/csvParser';
import { validateBatteryDataset } from '../services/datasetValidator';
import { computeNumericStatistics } from '../services/statisticsService';
import {
  detectStandardSchemaMatches,
  parseProvenanceMetadataJson,
} from '../services/nasaSchemaService';
import type { DatasetProvenanceMetadata } from '../services/nasaSchemaService';
import { SectionHeader } from '../components/common/SectionHeader';
import { EmptyState } from '../components/common/EmptyState';
import { CsvUploader } from '../components/research/CsvUploader';
import { DatasetProvenancePanel } from '../components/research/DatasetProvenancePanel';
import { DatasetSummary } from '../components/research/DatasetSummary';
import { DatasetPreview } from '../components/research/DatasetPreview';
import { ColumnMapper } from '../components/research/ColumnMapper';
import { ValidationReport } from '../components/research/ValidationReport';
import { StatisticsTable } from '../components/research/StatisticsTable';
import { DatasetCharts } from '../components/research/DatasetCharts';

interface DatasetExplorerPageProps {
  dataset: ParsedDataset | null;
  mapping: ColumnMapping;
  onDatasetLoaded: (dataset: ParsedDataset) => void;
  onMappingChange: (field: StandardFieldKey, column: string | null) => void;
  onApplyProposedMapping?: (mapping: ColumnMapping) => void;
  onClearMapping: () => void;
  onResetDataset: () => void;
}

export const DatasetExplorerPage: React.FC<DatasetExplorerPageProps> = ({
  dataset,
  mapping,
  onDatasetLoaded,
  onMappingChange,
  onApplyProposedMapping,
  onClearMapping,
  onResetDataset,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [provenanceMeta, setProvenanceMeta] = useState<DatasetProvenanceMetadata | null>(null);
  const [metaError, setMetaError] = useState<string | null>(null);
  const [proposalDismissed, setProposalDismissed] = useState(false);

  const handleFileSelected = async (file: File) => {
    setUploadError(null);
    setMetaError(null);
    setProvenanceMeta(null);
    setProposalDismissed(false);
    setIsLoading(true);
    const { dataset: parsed, error } = await parseCsvFile(file);
    setIsLoading(false);
    if (error || !parsed) {
      setUploadError(error ?? 'Unable to parse CSV file.');
      return;
    }
    onDatasetLoaded(parsed);
  };

  const handleMetadataFile = async (file: File) => {
    setMetaError(null);
    try {
      const txt = await file.text();
      const { metadata, error } = parseProvenanceMetadataJson(txt);
      if (error || !metadata) {
        setMetaError(error ?? 'Invalid metadata file.');
      } else {
        setProvenanceMeta(metadata);
      }
    } catch {
      setMetaError('Failed to read metadata JSON file.');
    }
  };

  const schemaDetection = useMemo(
    () => (dataset ? detectStandardSchemaMatches(dataset) : null),
    [dataset]
  );

  const validationReport = useMemo(
    () => (dataset ? validateBatteryDataset(dataset, mapping) : null),
    [dataset, mapping]
  );

  const stats = useMemo(
    () => (dataset ? computeNumericStatistics(dataset) : []),
    [dataset]
  );

  const handleAcceptProposed = () => {
    if (!schemaDetection) return;
    if (onApplyProposedMapping) {
      onApplyProposedMapping(schemaDetection.proposedMapping);
    } else {
      for (const m of schemaDetection.matchedFields) {
        onMappingChange(m.field, m.header);
      }
    }
    setProposalDismissed(true);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Research Dataset Explorer"
        subtitle="Upload, inspect, manually map, validate, summarize, and visualize generic or NASA-preprocessed lithium-ion battery CSV datasets in your browser."
        origin={dataset ? 'real-uploaded' : 'real-pending'}
        originLabel={
          dataset
            ? schemaDetection?.isNasaDerived
              ? `NASA-Derived CSV: ${dataset.fileName}`
              : `Loaded: ${dataset.fileName}`
            : 'Real Research CSV · Browser Only'
        }
      />

      <CsvUploader
        dataset={dataset}
        isLoading={isLoading}
        error={uploadError}
        onFileSelected={handleFileSelected}
        onReset={() => {
          onResetDataset();
          setUploadError(null);
          setProvenanceMeta(null);
          setMetaError(null);
          setProposalDismissed(false);
        }}
        onDismissError={() => setUploadError(null)}
      />

      {!dataset ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <EmptyState
            icon={Database}
            badge="In-Browser Scientific Analysis"
            title="Upload a Battery Research CSV to Begin"
            description="Upload any generic battery CSV or a standardized cellsense_battery_data.csv exported from the Google Colab NASA .mat preprocessing notebook."
          />
          <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-900">NASA .mat Preprocessing Workflow</h3>
            <ol className="mt-3 list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-slate-600">
              <li>Download official NASA PCoE battery ageing <code className="rounded bg-slate-100 px-1">.mat</code> files (e.g., B0005–B0018).</li>
              <li>Open <code className="rounded bg-slate-100 px-1">notebooks/cellsense_nasa_preprocessing.ipynb</code> in free Google Colab.</li>
              <li>Run all cells to inspect, validate, and export <code className="rounded bg-slate-100 px-1">cellsense_battery_data.csv</code> and <code className="rounded bg-slate-100 px-1">cellsense_dataset_metadata.json</code>.</li>
              <li>Upload the exported CSV above and review exact-match column mappings before accepting.</li>
            </ol>
          </div>
        </div>
      ) : (
        <>
          {/* Exact-Match Standard Schema Review Banner (Never Silent!) */}
          {schemaDetection && schemaDetection.matchedFields.length > 0 && !proposalDismissed && (
            <div className="flex flex-col gap-3 rounded-lg border border-blue-200 bg-blue-50/70 p-4 text-xs text-blue-950 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-2.5">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
                <div>
                  <p className="font-semibold">
                    Exact Standard Column Names Detected ({schemaDetection.matchedFields.length} fields) — Review Before Accepting
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-blue-900">
                    {schemaDetection.matchedFields.map((m) => `${m.field} ← ${m.header}`).join(' · ')}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={handleAcceptProposed}
                  className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Accept Proposed Mappings
                </button>
                <button
                  type="button"
                  onClick={() => setProposalDismissed(true)}
                  className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Map Manually
                </button>
              </div>
            </div>
          )}

          {/* Dataset Provenance Panel */}
          <DatasetProvenancePanel
            dataset={dataset}
            isNasaDerived={Boolean(schemaDetection?.isNasaDerived)}
            datasetNameFromRows={schemaDetection?.datasetNameFromRows ?? null}
            metadata={provenanceMeta}
            metadataError={metaError}
            onMetadataFileSelected={handleMetadataFile}
          />

          <DatasetSummary dataset={dataset} />
          <DatasetPreview dataset={dataset} />
          <ColumnMapper
            dataset={dataset}
            mapping={mapping}
            onChange={onMappingChange}
            onClearAll={onClearMapping}
          />
          {validationReport && <ValidationReport report={validationReport} />}
          <StatisticsTable dataset={dataset} stats={stats} />
          <DatasetCharts dataset={dataset} mapping={mapping} />
        </>
      )}
    </div>
  );
};
