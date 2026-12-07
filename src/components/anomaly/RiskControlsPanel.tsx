import React from 'react';
import { Download, RefreshCw, Sliders } from 'lucide-react';
import type {
  AnomalyDetectionSettings,
  AnomalyMeasurementKey,
  StatisticalAnomalyMethod,
} from '../../types/anomalyDetection';
import { ANOMALY_MEASUREMENT_META } from '../../types/anomalyDetection';
import type { ColumnMapping } from '../../types/dataset';

interface RiskControlsPanelProps {
  batteryIds: string[];
  selectedBatteryId: string;
  mapping: ColumnMapping;
  settings: AnomalyDetectionSettings;
  onBatteryChange: (id: string) => void;
  onSettingsChange: (next: AnomalyDetectionSettings) => void;
  onReset: () => void;
  onExportCsv: () => void;
}

export const RiskControlsPanel: React.FC<RiskControlsPanelProps> = ({
  batteryIds,
  selectedBatteryId,
  mapping,
  settings,
  onBatteryChange,
  onSettingsChange,
  onReset,
  onExportCsv,
}) => {
  const allKeys = Object.keys(ANOMALY_MEASUREMENT_META) as AnomalyMeasurementKey[];

  const toggleMeasurement = (key: AnomalyMeasurementKey) => {
    const next = settings.selectedMeasurements.includes(key)
      ? settings.selectedMeasurements.filter((k) => k !== key)
      : [...settings.selectedMeasurements, key];
    onSettingsChange({ ...settings, selectedMeasurements: next });
  };

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-blue-700" />
          <h2 className="text-sm font-semibold text-slate-900">Anomaly Detection Controls &amp; Thresholds</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onReset} className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
            <RefreshCw className="h-3.5 w-3.5" /> Reset Settings
          </button>
          <button type="button" onClick={onExportCsv} className="inline-flex items-center gap-1 rounded bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800">
            <Download className="h-3.5 w-3.5" /> Export Anomaly CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4 text-xs">
        <div>
          <label htmlFor="risk-bat-sel" className="block font-medium text-slate-700">Selected Battery ID</label>
          <select id="risk-bat-sel" value={selectedBatteryId} onChange={(e) => onBatteryChange(e.target.value)} className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono">
            {batteryIds.map((id) => <option key={id} value={id}>{id}</option>)}
          </select>
        </div>

        <div>
          <label htmlFor="risk-method" className="block font-medium text-slate-700">Statistical Method</label>
          <select
            id="risk-method"
            value={settings.statisticalMethod}
            onChange={(e) => onSettingsChange({ ...settings, statisticalMethod: e.target.value as StatisticalAnomalyMethod })}
            className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5"
          >
            <option value="z-score">Z-Score Method</option>
            <option value="iqr">Interquartile Range (IQR)</option>
          </select>
        </div>

        <div>
          {settings.statisticalMethod === 'z-score' ? (
            <>
              <label htmlFor="risk-z" className="flex justify-between font-medium text-slate-700">
                <span>Z-Score Threshold</span>
                <span className="font-mono text-blue-700">|z| &gt; {settings.zScoreThreshold.toFixed(1)}</span>
              </label>
              <input
                id="risk-z"
                type="range"
                min={1.5}
                max={4.0}
                step={0.1}
                value={settings.zScoreThreshold}
                onChange={(e) => onSettingsChange({ ...settings, zScoreThreshold: Number(e.target.value) })}
                className="mt-2 w-full accent-blue-700"
              />
            </>
          ) : (
            <>
              <label htmlFor="risk-iqr" className="flex justify-between font-medium text-slate-700">
                <span>IQR Multiplier</span>
                <span className="font-mono text-blue-700">{settings.iqrMultiplier.toFixed(1)}×IQR</span>
              </label>
              <input
                id="risk-iqr"
                type="range"
                min={1.0}
                max={3.0}
                step={0.1}
                value={settings.iqrMultiplier}
                onChange={(e) => onSettingsChange({ ...settings, iqrMultiplier: Number(e.target.value) })}
                className="mt-2 w-full accent-blue-700"
              />
            </>
          )}
        </div>

        <div>
          <label htmlFor="risk-cap-drop" className="block font-medium text-slate-700">Sudden Capacity Drop (%)</label>
          <input
            id="risk-cap-drop"
            type="number"
            min={0.5}
            max={50}
            step={0.5}
            value={settings.trendThresholds.capacityDropPct}
            onChange={(e) =>
              onSettingsChange({
                ...settings,
                trendThresholds: { ...settings.trendThresholds, capacityDropPct: Math.max(0.5, Number(e.target.value) || 5) },
              })
            }
            className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono"
          />
        </div>
      </div>

      {/* Measurements & Rules Toggles */}
      <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-3 lg:grid-cols-2 text-xs">
        <div>
          <p className="font-semibold text-slate-800">Analysed Measurements (Mapped Only)</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {allKeys.map((k) => {
              const mapped = Boolean(mapping[k]);
              const checked = settings.selectedMeasurements.includes(k);
              return (
                <label key={k} className={`inline-flex items-center gap-1.5 rounded border px-2 py-1 ${!mapped ? 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-400' : checked ? 'cursor-pointer border-blue-400 bg-blue-50 text-blue-900' : 'cursor-pointer border-slate-200'}`}>
                  <input type="checkbox" disabled={!mapped} checked={checked && mapped} onChange={() => toggleMeasurement(k)} className="accent-blue-700" />
                  {ANOMALY_MEASUREMENT_META[k].label}
                </label>
              );
            })}
          </div>
        </div>

        <div>
          <p className="font-semibold text-slate-800">Enable / Disable Detection Rules</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {(
              [
                ['statisticalOutliers', 'Statistical Outliers'],
                ['suddenCapacityDrop', 'Sudden Capacity Drop'],
                ['unusualTempIncrease', 'Temp Spike'],
                ['suddenResistanceIncrease', 'Resistance Jump'],
                ['unexpectedVoltageVariation', 'Voltage Variation'],
                ['abnormalDurationChange', 'Duration Shift'],
              ] as const
            ).map(([rk, lbl]) => (
              <label key={rk} className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-slate-200 px-2 py-1">
                <input
                  type="checkbox"
                  checked={settings.enabledRules[rk]}
                  onChange={() =>
                    onSettingsChange({
                      ...settings,
                      enabledRules: { ...settings.enabledRules, [rk]: !settings.enabledRules[rk] },
                    })
                  }
                  className="accent-blue-700"
                />
                {lbl}
              </label>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
