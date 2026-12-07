import React from 'react';
import { Zap } from 'lucide-react';
import type { UpsConfig } from '../../types/simulation';

interface UpsConfigurationProps {
  ups: UpsConfig;
  errors: Record<string, string>;
  onChange: (next: UpsConfig) => void;
}

export const UpsConfiguration: React.FC<UpsConfigurationProps> = ({ ups, errors, onChange }) => {
  const update = <K extends keyof UpsConfig>(key: K, val: UpsConfig[K]) => {
    onChange({ ...ups, [key]: val });
  };

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
        <Zap className="h-4 w-4 text-blue-700" />
        <h2 className="text-sm font-semibold text-slate-900">B. UPS Configuration</h2>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <div>
          <label htmlFor="ups-eff" className="block text-xs font-medium text-slate-700">UPS Efficiency (%)</label>
          <input
            id="ups-eff"
            type="number"
            min={1}
            max={100}
            step={0.5}
            value={ups.efficiencyPercent}
            onChange={(e) => update('efficiencyPercent', Number(e.target.value))}
            className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
          />
          {errors.efficiencyPercent && <p className="mt-1 text-[11px] text-red-700">{errors.efficiencyPercent}</p>}
        </div>

        <div>
          <label htmlFor="ups-rated" className="block text-xs font-medium text-slate-700">UPS Rated Output (kW)</label>
          <input
            id="ups-rated"
            type="number"
            min={1}
            step={1}
            value={ups.ratedOutputPowerKw}
            onChange={(e) => update('ratedOutputPowerKw', Number(e.target.value))}
            className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
          />
          {errors.ratedOutputPowerKw && <p className="mt-1 text-[11px] text-red-700">{errors.ratedOutputPowerKw}</p>}
        </div>

        <div>
          <label htmlFor="ups-margin" className="block text-xs font-medium text-slate-700">Reserve Margin (%)</label>
          <input
            id="ups-margin"
            type="number"
            min={0}
            max={99}
            step={1}
            value={ups.reserveMarginPercent}
            onChange={(e) => update('reserveMarginPercent', Number(e.target.value))}
            className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
          />
          {errors.reserveMarginPercent && <p className="mt-1 text-[11px] text-red-700">{errors.reserveMarginPercent}</p>}
          <p className="mt-1 text-[10px] text-slate-500">Formula: Usable AC × (1 − Margin/100)</p>
        </div>
      </div>
    </section>
  );
};
