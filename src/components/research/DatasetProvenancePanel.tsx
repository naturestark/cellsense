import React from 'react';
import { FileJson, ShieldCheck, Upload } from 'lucide-react';
import type { ParsedDataset } from '../../types/dataset';
import type { DatasetProvenanceMetadata } from '../../services/nasaSchemaService';
import { StatusBadge } from '../common/StatusBadge';

interface DatasetProvenancePanelProps {
  dataset: ParsedDataset;
  isNasaDerived: boolean;
  datasetNameFromRows: string | null;
  metadata: DatasetProvenanceMetadata | null;
  metadataError: string | null;
  onMetadataFileSelected: (file: File) => void;
}

export const DatasetProvenancePanel: React.FC<DatasetProvenancePanelProps> = ({
  dataset,
  isNasaDerived,
  datasetNameFromRows,
  metadata,
  metadataError,
  onMetadataFileSelected,
}) => {
  const batteryIds =
    metadata?.battery_identifiers && metadata.battery_identifiers.length > 0
      ? metadata.battery_identifiers
      : dataset.headers.includes('battery_id')
      ? Array.from(new Set(dataset.rawRows.map((r) => (r.battery_id ?? '').trim()).filter(Boolean)))
      : ['Not specified in CSV'];

  return (
    <section aria-labelledby="provenance-heading" className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-700" />
          <div>
            <h2 id="provenance-heading" className="text-sm font-semibold text-slate-900">
              Dataset Provenance &amp; Data Lineage
            </h2>
            <p className="text-xs text-slate-500">
              Traceable source metadata separating original measurements from extracted, cleaned, calculated, and predicted values.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isNasaDerived && <StatusBadge status="normal" label="NASA-Derived Standardized CSV" />}
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
            <FileJson className="h-3.5 w-3.5 text-blue-700" />
            Attach Metadata JSON
            <input
              type="file"
              accept=".json,application/json"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onMetadataFileSelected(f);
                e.target.value = '';
              }}
            />
          </label>
        </div>
      </div>

      {metadataError && (
        <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
          {metadataError}
        </p>
      )}

      <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <dt className="text-[10px] font-semibold uppercase text-slate-500">Original Source</dt>
          <dd className="mt-0.5 font-medium text-slate-900">
            {metadata?.dataset_source ?? (isNasaDerived ? 'NASA Ames PCoE (Detected from CSV)' : 'User-Uploaded Research CSV')}
          </dd>
        </div>
        <div>
          <dt className="text-[10px] font-semibold uppercase text-slate-500">Original Filename(s)</dt>
          <dd className="mt-0.5 font-mono text-slate-800">
            {metadata?.original_filenames?.join(', ') || dataset.fileName}
          </dd>
        </div>
        <div>
          <dt className="text-[10px] font-semibold uppercase text-slate-500">Dataset Identifier</dt>
          <dd className="mt-0.5 font-medium text-slate-800">
            {metadata?.dataset_name ?? datasetNameFromRows ?? dataset.fileName}
          </dd>
        </div>
        <div>
          <dt className="text-[10px] font-semibold uppercase text-slate-500">Battery Identifier(s)</dt>
          <dd className="mt-0.5 font-mono text-slate-800">{batteryIds.join(', ')}</dd>
        </div>
        <div>
          <dt className="text-[10px] font-semibold uppercase text-slate-500">Preprocessing Method</dt>
          <dd className="mt-0.5 text-slate-700">
            {metadata?.processing_method ?? 'Uploaded directly as CSV (attach cellsense_dataset_metadata.json for Colab details)'}
          </dd>
        </div>
        <div>
          <dt className="text-[10px] font-semibold uppercase text-slate-500">Export / Upload Date</dt>
          <dd className="mt-0.5 font-mono text-slate-700">{metadata?.processing_date_utc ?? dataset.uploadedAt}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-[10px] font-semibold uppercase text-slate-500">Available Measurements</dt>
          <dd className="mt-0.5 font-mono text-slate-700">
            {(metadata?.available_columns && metadata.available_columns.length > 0
              ? metadata.available_columns
              : dataset.headers
            ).join(', ')}
          </dd>
        </div>
      </dl>

      {/* 5-Stage Data Lineage Distinction */}
      <div className="grid grid-cols-1 gap-2 border-t border-slate-100 pt-3 text-[11px] sm:grid-cols-5">
        {[
          { step: '1. Original Experimental', desc: 'Lab .mat/.csv records' },
          { step: '2. Extracted Data', desc: 'Unaltered cycle rows' },
          { step: '3. Cleaned Data', desc: 'Standardized discharge CSV' },
          { step: '4. Calculated Features', desc: 'SOH, fade, stats (derived)' },
          { step: '5. Model Predictions', desc: 'Forecasts (never measured)' },
        ].map((stage) => (
          <div key={stage.step} className="rounded border border-slate-200 bg-slate-50 p-2">
            <p className="font-semibold text-slate-900">{stage.step}</p>
            <p className="text-slate-600">{stage.desc}</p>
          </div>
        ))}
      </div>

      {metadata?.known_limitations && metadata.known_limitations.length > 0 && (
        <div className="rounded border border-amber-200 bg-amber-50/60 p-3 text-[11px] text-amber-950">
          <p className="font-semibold">Documented Dataset Limitations:</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-4">
            {metadata.known_limitations.map((lim) => (
              <li key={lim}>{lim}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};
