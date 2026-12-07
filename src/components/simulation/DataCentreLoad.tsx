import React from 'react';
import { Server } from 'lucide-react';
import type { DataCentreLoadConfig, LoadPresetDefinition } from '../../types/simulation';
import { ILLUSTRATIVE_LOAD_PRESETS } from '../../types/simulation';
import { calculateTotalLoadKw } from '../../services/simulation/loadCalculator';

interface DataCentreLoadProps {
  load: DataCentreLoadConfig;
  errors: Record<string, string>;
  onChange: (next: DataCentreLoadConfig) => void;
  onApplyPreset: (preset: LoadPresetDefinition) => void;
}

export const DataCentreLoad: React.FC<DataCentreLoadProps> = ({
  load,
  errors,
  onChange,
  onApplyPreset,
}) => {
  const totalKw = calculateTotalLoadKw(load);
  const fields: Array<{ key: keyof DataCentreLoadConfig; label: string }> = [
    { key: 'serverKw', label: 'Server Load (kW)' },
    { key: 'storageKw', label: 'Storage Load (kW)' },
    { key: 'networkingKw', label: 'Networking Load (kW)' },
    { key: 'coolingKw', label: 'Cooling Load (kW)' },
    { key: 'otherKw', label: 'Other Equipment (kW)' },
  ];

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <Server className="h-4 w-4 text-blue-700" />
          <h2 className="text-sm font-semibold text-slate-900">C. Data Centre Electrical Load</h2>
        </div>
        <span className="rounded-md bg-blue-50 px-2.5 py-1 font-mono text-xs font-semibold text-blue-900">
          Total: {totalKw.toFixed(1)} kW
        </span>
      </div>

      <div>
        <p className="text-[11px] font-medium text-slate-600">
          Illustrative Scenario Presets (Not Real Facility Measurements):
        </p>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {ILLUSTRATIVE_LOAD_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onApplyPreset(preset)}
              className="rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {fields.map((f) => (
          <div key={f.key}>
            <label htmlFor={`load-${f.key}`} className="block text-[11px] font-medium text-slate-700">
              {f.label}
            </label>
            <input
              id={`load-${f.key}`}
              type="number"
              min={0}
              step={0.5}
              value={load[f.key]}
              onChange={(e) => onChange({ ...load, [f.key]: Number(e.target.value) })}
              className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
            />
            {errors[f.key] && <p className="mt-1 text-[11px] text-red-700">{errors[f.key]}</p>}
          </div>
        ))}
      </div>
    </section>
  );
};
