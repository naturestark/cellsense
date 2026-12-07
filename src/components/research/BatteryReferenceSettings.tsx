import React from 'react';
import { Info, RefreshCw, Sliders } from 'lucide-react';
import type { BatteryAnalysisSettings, ReferenceCapacityMode } from '../../types/batteryAnalysis';
import { StatusBadge } from '../common/StatusBadge';

interface BatteryReferenceSettingsProps {
  batteryIds: string[];
  isAssumedSingleBattery: boolean;
  settings: BatteryAnalysisSettings;
  firstValidMeasuredCapacityAh: number | null;
  minAvailableCycle: number | null;
  maxAvailableCycle: number | null;
  referenceSourceLabel: string;
  onChange: (next: BatteryAnalysisSettings) => void;
  onResetRange: () => void;
}

export const BatteryReferenceSettings: React.FC<BatteryReferenceSettingsProps> = ({
  batteryIds,
  isAssumedSingleBattery,
  settings,
  firstValidMeasuredCapacityAh,
  minAvailableCycle,
  maxAvailableCycle,
  referenceSourceLabel,
  onChange,
  onResetRange,
}) => {
  const handleModeChange = (mode: ReferenceCapacityMode) => {
    onChange({ ...settings, referenceMode: mode });
  };

  const nominalInvalid =
    settings.referenceMode === 'user-nominal' &&
    (settings.userNominalCapacityAh === null || settings.userNominalCapacityAh <= 0);

  return (
    <section aria-labelledby="ref-settings-heading" className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-blue-700" />
          <div>
            <h2 id="ref-settings-heading" className="text-sm font-semibold text-slate-900">
              Reference Capacity &amp; Analysis Settings
            </h2>
            <p className="text-xs text-slate-500">
              Select battery ID, reference capacity definition, and cycle window. Each battery is analysed independently.
            </p>
          </div>
        </div>
        <StatusBadge
          status={isAssumedSingleBattery ? 'warning' : 'normal'}
          label={isAssumedSingleBattery ? 'Single Battery Assumed' : `${batteryIds.length} Battery ID(s)`}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {/* Battery Selector */}
        <div>
          <label htmlFor="degradation-battery-select" className="block text-xs font-medium text-slate-700">
            Selected Battery ID
          </label>
          <select
            id="degradation-battery-select"
            value={settings.selectedBatteryId}
            onChange={(e) =>
              onChange({
                ...settings,
                selectedBatteryId: e.target.value,
                cycleRangeMin: null,
                cycleRangeMax: null,
              })
            }
            disabled={isAssumedSingleBattery}
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 disabled:bg-slate-100 disabled:text-slate-600"
          >
            {batteryIds.map((id) => (
              <option key={id} value={id}>
                {id}
              </option>
            ))}
          </select>
          <p className="mt-1 text-[11px] text-slate-500">
            {isAssumedSingleBattery
              ? 'No Battery ID column mapped; treating CSV as one battery.'
              : 'Measurements from other batteries are strictly isolated.'}
          </p>
        </div>

        {/* Reference Capacity Mode */}
        <div>
          <span className="block text-xs font-medium text-slate-700">Reference Capacity Source</span>
          <div className="mt-1 space-y-1.5">
            <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
              <input
                type="radio"
                name="reference-mode"
                checked={settings.referenceMode === 'first-valid-measured'}
                onChange={() => handleModeChange('first-valid-measured')}
                className="accent-blue-700"
              />
              <span>
                First valid measured{' '}
                {firstValidMeasuredCapacityAh !== null ? `(${firstValidMeasuredCapacityAh.toFixed(4)} Ah)` : '(N/A)'}
              </span>
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
              <input
                type="radio"
                name="reference-mode"
                checked={settings.referenceMode === 'user-nominal'}
                onChange={() => handleModeChange('user-nominal')}
                className="accent-blue-700"
              />
              <span>User-provided nominal capacity (Ah)</span>
            </label>
          </div>
        </div>

        {/* User Nominal Capacity Input */}
        <div>
          <label htmlFor="nominal-capacity-input" className="block text-xs font-medium text-slate-700">
            Nominal / Reference Capacity (Ah)
          </label>
          <input
            id="nominal-capacity-input"
            type="number"
            min={0.001}
            step={0.1}
            disabled={settings.referenceMode !== 'user-nominal'}
            placeholder="e.g. 2.00"
            value={settings.userNominalCapacityAh ?? ''}
            onChange={(e) => {
              const raw = e.target.value;
              onChange({
                ...settings,
                userNominalCapacityAh: raw === '' ? null : Number(raw),
              });
            }}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-slate-900 disabled:bg-slate-100 disabled:text-slate-500"
          />
          {nominalInvalid ? (
            <p className="mt-1 text-[11px] font-medium text-red-700">
              Enter a positive capacity (&gt; 0 Ah) to compute SOH and fade.
            </p>
          ) : (
            <p className="mt-1 text-[11px] text-slate-500">Unit: Ampere-hours (Ah).</p>
          )}
        </div>

        {/* Analysis Cycle Range */}
        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-700">Analysis Cycle Range</span>
            <button
              type="button"
              onClick={onResetRange}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-700 hover:text-blue-900"
            >
              <RefreshCw className="h-3 w-3" />
              Reset
            </button>
          </div>
          <div className="mt-1 grid grid-cols-2 gap-2">
            <input
              type="number"
              aria-label="Start cycle"
              placeholder={minAvailableCycle !== null ? String(minAvailableCycle) : 'Min'}
              value={settings.cycleRangeMin ?? ''}
              onChange={(e) =>
                onChange({
                  ...settings,
                  cycleRangeMin: e.target.value === '' ? null : Number(e.target.value),
                })
              }
              className="w-full rounded-md border border-slate-300 px-2.5 py-2 text-xs text-slate-900"
            />
            <input
              type="number"
              aria-label="End cycle"
              placeholder={maxAvailableCycle !== null ? String(maxAvailableCycle) : 'Max'}
              value={settings.cycleRangeMax ?? ''}
              onChange={(e) =>
                onChange({
                  ...settings,
                  cycleRangeMax: e.target.value === '' ? null : Number(e.target.value),
                })
              }
              className="w-full rounded-md border border-slate-300 px-2.5 py-2 text-xs text-slate-900"
            />
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            Available: {minAvailableCycle ?? '—'} to {maxAvailableCycle ?? '—'} cycles
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-start gap-2 rounded-md border border-blue-100 bg-blue-50/60 px-3.5 py-2.5 text-xs text-blue-950">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
        <span>
          <strong>Active Reference Capacity:</strong> {referenceSourceLabel}
        </span>
      </div>
    </section>
  );
};
