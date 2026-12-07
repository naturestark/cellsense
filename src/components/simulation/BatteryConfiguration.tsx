import React from 'react';
import { Battery } from 'lucide-react';
import type { BatteryPackConfig, SimChemistry } from '../../types/simulation';
import { SIM_CHEMISTRY_LABELS } from '../../types/simulation';

interface BatteryConfigurationProps {
  battery: BatteryPackConfig;
  errors: Record<string, string>;
  onChange: (next: BatteryPackConfig) => void;
}

export const BatteryConfiguration: React.FC<BatteryConfigurationProps> = ({
  battery,
  errors,
  onChange,
}) => {
  const update = <K extends keyof BatteryPackConfig>(key: K, val: BatteryPackConfig[K]) => {
    onChange({ ...battery, [key]: val });
  };

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
        <Battery className="h-4 w-4 text-blue-700" />
        <h2 className="text-sm font-semibold text-slate-900">A. Battery Pack Configuration</h2>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div>
          <label htmlFor="sim-chem" className="block text-xs font-medium text-slate-700">Battery Chemistry</label>
          <select
            id="sim-chem"
            value={battery.chemistry}
            onChange={(e) => update('chemistry', e.target.value as SimChemistry)}
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
          >
            {(Object.keys(SIM_CHEMISTRY_LABELS) as SimChemistry[]).map((k) => (
              <option key={k} value={k}>{SIM_CHEMISTRY_LABELS[k]}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="sim-packs" className="block text-xs font-medium text-slate-700">Number of Battery Packs</label>
          <input
            id="sim-packs"
            type="number"
            min={1}
            step={1}
            value={battery.packCount}
            onChange={(e) => update('packCount', Number(e.target.value))}
            className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
          />
          {errors.packCount && <p className="mt-1 text-[11px] text-red-700">{errors.packCount}</p>}
        </div>

        <div>
          <label htmlFor="sim-kwh" className="block text-xs font-medium text-slate-700">Nominal Energy per Pack (kWh)</label>
          <input
            id="sim-kwh"
            type="number"
            min={0.1}
            step={0.1}
            value={battery.nominalEnergyPerPackKwh}
            onChange={(e) => update('nominalEnergyPerPackKwh', Number(e.target.value))}
            className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
          />
          {errors.nominalEnergyPerPackKwh && <p className="mt-1 text-[11px] text-red-700">{errors.nominalEnergyPerPackKwh}</p>}
        </div>

        <div>
          <label htmlFor="sim-volt" className="block text-xs font-medium text-slate-700">Nominal Voltage (V)</label>
          <input
            id="sim-volt"
            type="number"
            min={1}
            step={1}
            value={battery.nominalVoltageV}
            onChange={(e) => update('nominalVoltageV', Number(e.target.value))}
            className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
          />
          {errors.nominalVoltageV && <p className="mt-1 text-[11px] text-red-700">{errors.nominalVoltageV}</p>}
        </div>

        <div>
          <label htmlFor="sim-ah" className="block text-xs font-medium text-slate-700">Rated Capacity (Ah)</label>
          <input
            id="sim-ah"
            type="number"
            min={1}
            step={1}
            value={battery.ratedCapacityAh}
            onChange={(e) => update('ratedCapacityAh', Number(e.target.value))}
            className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
          />
          {errors.ratedCapacityAh && <p className="mt-1 text-[11px] text-red-700">{errors.ratedCapacityAh}</p>}
        </div>

        <div>
          <label htmlFor="sim-soc-in" className="block text-xs font-medium text-slate-700">State of Charge (SOC %)</label>
          <input
            id="sim-soc-in"
            type="number"
            min={0}
            max={100}
            step={1}
            value={battery.socPercent}
            onChange={(e) => update('socPercent', Number(e.target.value))}
            className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
          />
          {errors.socPercent && <p className="mt-1 text-[11px] text-red-700">{errors.socPercent}</p>}
        </div>

        <div>
          <label htmlFor="sim-soh-in" className="block text-xs font-medium text-slate-700">State of Health (SOH %)</label>
          <input
            id="sim-soh-in"
            type="number"
            min={0}
            max={100}
            step={0.5}
            value={battery.sohPercent}
            onChange={(e) => update('sohPercent', Number(e.target.value))}
            className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
          />
          {errors.sohPercent && <p className="mt-1 text-[11px] text-red-700">{errors.sohPercent}</p>}
        </div>

        <div>
          <label htmlFor="sim-min-soc" className="block text-xs font-medium text-slate-700">Minimum Permitted SOC (%)</label>
          <input
            id="sim-min-soc"
            type="number"
            min={0}
            max={100}
            step={1}
            value={battery.minSocPercent}
            onChange={(e) => update('minSocPercent', Number(e.target.value))}
            className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
          />
          {errors.minSocPercent && <p className="mt-1 text-[11px] text-red-700">{errors.minSocPercent}</p>}
        </div>
      </div>
    </section>
  );
};
