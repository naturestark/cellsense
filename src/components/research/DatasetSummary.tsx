import React from 'react';
import type { ParsedDataset } from '../../types/dataset';
import { formatFileSize } from '../../services/csvParser';
import { DataOriginBadge } from '../common/DataOriginBadge';

interface DatasetSummaryProps {
  dataset: ParsedDataset;
}

export const DatasetSummary: React.FC<DatasetSummaryProps> = ({ dataset }) => {
  const numericCount = dataset.columnProfiles.filter((c) => c.isNumeric).length;
  const nonNumericCount = dataset.columnCount - numericCount;

  return (
    <section aria-labelledby="overview-section-heading" className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="overview-section-heading" className="text-sm font-semibold text-slate-900">
            2. Dataset Overview
          </h2>
          <p className="text-xs text-slate-500">
            Raw file metadata and structural inventory for <span className="font-mono font-medium text-slate-800">{dataset.fileName}</span>.
          </p>
        </div>
        <DataOriginBadge origin="real-uploaded" label="Raw Uploaded CSV" />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: 'File Name', value: dataset.fileName, mono: true },
          { label: 'File Size', value: formatFileSize(dataset.fileSizeBytes), mono: true },
          { label: 'Total Rows', value: dataset.rowCount.toLocaleString(), mono: true },
          { label: 'Total Columns', value: `${dataset.columnCount} (${numericCount} num / ${nonNumericCount} text)`, mono: false },
          { label: 'Missing Cells', value: dataset.totalMissingCells.toLocaleString(), mono: true },
          { label: 'Duplicate Rows', value: dataset.duplicateRowCount.toLocaleString(), mono: true },
        ].map((item) => (
          <div key={item.label} className="rounded-md border border-slate-200 bg-slate-50 p-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{item.label}</p>
            <p className={`mt-1 truncate text-xs font-semibold text-slate-900 ${item.mono ? 'font-mono' : ''}`} title={item.value}>
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Detected Columns &amp; Type Classification
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {dataset.columnProfiles.map((col) => (
            <span
              key={col.name}
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs ${
                col.isNumeric
                  ? 'border-blue-200 bg-blue-50 text-blue-900'
                  : 'border-slate-200 bg-slate-100 text-slate-700'
              }`}
            >
              <span className="font-mono font-medium">{col.name}</span>
              <span className="text-[10px] uppercase opacity-75">
                {col.isNumeric ? 'Numeric' : 'Text'}
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};
