import React from 'react';
import type { ColumnMapping, ParsedDataset, StandardFieldKey } from '../../types/dataset';
import { STANDARD_FIELDS } from '../../types/dataset';
import { StatusBadge } from '../common/StatusBadge';

interface ColumnMapperProps {
  dataset: ParsedDataset;
  mapping: ColumnMapping;
  onChange: (field: StandardFieldKey, column: string | null) => void;
  onClearAll: () => void;
}

export const ColumnMapper: React.FC<ColumnMapperProps> = ({
  dataset,
  mapping,
  onChange,
  onClearAll,
}) => {
  const mappedCount = Object.values(mapping).filter(Boolean).length;

  return (
    <section aria-labelledby="mapping-section-heading" className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="mapping-section-heading" className="text-sm font-semibold text-slate-900">
            4. Manual Column Mapping
          </h2>
          <p className="text-xs text-slate-500">
            Explicitly assign uploaded CSV columns to standard CellSense fields. Unmapped optional fields are allowed; columns are never silently guessed.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge
            status={mappedCount > 0 ? 'normal' : 'neutral'}
            label={`${mappedCount} / ${STANDARD_FIELDS.length} Mapped`}
          />
          {mappedCount > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {STANDARD_FIELDS.map((field) => {
          const selected = mapping[field.key];
          return (
            <div key={field.key} className="rounded-md border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={`map-${field.key}`} className="text-xs font-semibold text-slate-900">
                  {field.label}{' '}
                  <span className="font-normal text-slate-500">({field.unit})</span>
                </label>
                {selected ? (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                    Available
                  </span>
                ) : (
                  <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                    {field.coreAnalysis ? 'Unmapped (Core)' : 'Unmapped'}
                  </span>
                )}
              </div>

              <select
                id={`map-${field.key}`}
                value={selected ?? ''}
                onChange={(e) => onChange(field.key, e.target.value === '' ? null : e.target.value)}
                className="mt-2 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
              >
                <option value="">— Leave unmapped —</option>
                {dataset.columnProfiles.map((col) => (
                  <option key={col.name} value={col.name}>
                    {col.name} ({col.isNumeric ? 'numeric' : 'text'})
                  </option>
                ))}
              </select>

              <p className="mt-1.5 text-[11px] text-slate-500">
                Common/NASA headers: <span className="font-mono">{field.nasaExamples}</span>
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
};
