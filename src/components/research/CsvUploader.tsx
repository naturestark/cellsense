import React, { useState } from 'react';
import { FileSpreadsheet, Trash2, Upload } from 'lucide-react';
import type { ParsedDataset } from '../../types/dataset';
import { LoadingState } from '../common/LoadingState';
import { ErrorState } from '../common/ErrorState';

interface CsvUploaderProps {
  dataset: ParsedDataset | null;
  isLoading: boolean;
  error: string | null;
  onFileSelected: (file: File) => void;
  onReset: () => void;
  onDismissError: () => void;
}

export const CsvUploader: React.FC<CsvUploaderProps> = ({
  dataset,
  isLoading,
  error,
  onFileSelected,
  onReset,
  onDismissError,
}) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) onFileSelected(file);
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) onFileSelected(file);
    event.target.value = '';
  };

  return (
    <section aria-labelledby="upload-section-heading" className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="upload-section-heading" className="text-sm font-semibold text-slate-900">
            1. Upload Dataset
          </h2>
          <p className="text-xs text-slate-500">
            Upload a comma-separated (.csv) lithium-ion cycling file. Processed strictly in browser memory — never uploaded to any server.
          </p>
        </div>
        {dataset && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-800 hover:bg-red-100"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remove Dataset
          </button>
        )}
      </div>

      {isLoading ? (
        <LoadingState label="Parsing and inspecting uploaded CSV file..." />
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-8 text-center transition-colors ${
            isDragging ? 'border-blue-600 bg-blue-50/70' : 'border-slate-300 bg-slate-50 hover:border-slate-400'
          }`}
        >
          <div className="rounded-full border border-blue-200 bg-blue-50 p-3 text-blue-700">
            <Upload className="h-6 w-6" />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-900">
            Drag and drop a battery research CSV file here
          </p>
          <p className="mt-1 max-w-lg text-xs text-slate-600">
            Supports comma-separated CSV files (up to 25 MB), including preprocessed NASA PCoE battery ageing CSV files. Direct MATLAB <code className="rounded bg-slate-200 px-1 py-0.5 text-[11px]">.mat</code> files are not supported yet and require preprocessing to CSV first.
          </p>
          <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-md bg-blue-700 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-800">
            <FileSpreadsheet className="h-4 w-4" />
            Choose CSV File
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={handleInputChange}
              className="sr-only"
              aria-label="Upload battery research CSV file"
            />
          </label>
        </div>
      )}

      {error && (
        <div className="mt-4">
          <ErrorState title="CSV Upload Rejected" message={error} onRetry={onDismissError} />
        </div>
      )}
    </section>
  );
};
