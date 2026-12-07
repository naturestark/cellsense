import React, { useState } from 'react';
import { Table } from 'lucide-react';
import type { ParsedDataset } from '../../types/dataset';
import { isMissingValue } from '../../services/statisticsService';

interface DatasetPreviewProps {
  dataset: ParsedDataset;
}

export const DatasetPreview: React.FC<DatasetPreviewProps> = ({ dataset }) => {
  const [previewCount, setPreviewCount] = useState<number>(15);
  const visibleRows = dataset.rawRows.slice(0, previewCount);

  return (
    <section aria-labelledby="preview-section-heading" className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Table className="h-4 w-4 text-blue-700" />
          <div>
            <h2 id="preview-section-heading" className="text-sm font-semibold text-slate-900">
              3. Dataset Preview (Raw Unmodified Measurements)
            </h2>
            <p className="text-xs text-slate-500">
              Showing first {visibleRows.length} of {dataset.rowCount.toLocaleString()} raw rows directly from {dataset.fileName}.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <label htmlFor="preview-rows-select" className="text-slate-600">
            Preview rows:
          </label>
          <select
            id="preview-rows-select"
            value={previewCount}
            onChange={(e) => setPreviewCount(Number(e.target.value))}
            className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs text-slate-800"
          >
            <option value={10}>10 rows</option>
            <option value={15}>15 rows</option>
            <option value={20}>20 rows</option>
          </select>
        </div>
      </div>

      <div className="max-h-96 overflow-auto rounded-md border border-slate-200">
        <table className="w-full border-collapse text-left text-xs">
          <thead className="sticky top-0 bg-slate-100 text-[11px] font-semibold text-slate-700">
            <tr>
              <th className="border-b border-slate-200 px-3 py-2 font-mono text-slate-500">#</th>
              {dataset.headers.map((header) => (
                <th key={header} className="whitespace-nowrap border-b border-slate-200 px-3 py-2 font-mono">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visibleRows.map((row, idx) => (
              <tr key={idx} className="hover:bg-slate-50/80">
                <td className="whitespace-nowrap px-3 py-2 font-mono text-slate-400">{idx + 1}</td>
                {dataset.headers.map((header) => {
                  const val = row[header];
                  const missing = isMissingValue(val);
                  return (
                    <td key={header} className="whitespace-nowrap px-3 py-2 font-mono">
                      {missing ? (
                        <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-sans font-medium text-amber-800">
                          Missing
                        </span>
                      ) : (
                        <span className="text-slate-800">{val}</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
