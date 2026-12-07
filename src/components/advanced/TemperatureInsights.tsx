import React from 'react';
import { Info, Thermometer } from 'lucide-react';
import {
  CartesianGrid,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { BatteryDegradationResult } from '../../types/batteryAnalysis';
import { calculatePearsonCorrelationStrict, calculateSpearmanCorrelation } from '../../services/advanced/correlationService';

interface TemperatureInsightsProps {
  degradation: BatteryDegradationResult;
}

export const TemperatureInsights: React.FC<TemperatureInsightsProps> = ({ degradation }) => {
  const paired = degradation.cycleSeries
    .filter((p) => p.temperatureC !== null)
    .map((p) => ({ cycle: p.cycle, tempC: p.temperatureC as number, capAh: p.measuredCapacityAh }));

  if (paired.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-600">
        Temperature data is unavailable for {degradation.batteryId}. Map a numeric Temperature column in Research Dataset Explorer.
      </div>
    );
  }

  const temps = paired.map((p) => p.tempC);
  const caps = paired.map((p) => p.capAh);
  const pearson = calculatePearsonCorrelationStrict(temps, caps);
  const spearman = calculateSpearmanCorrelation(temps, caps);

  // Temperature-group comparison (Below vs Above Median Temp when n >= 6)
  const sortedTemps = [...temps].sort((a, b) => a - b);
  const medianTemp = sortedTemps[Math.floor(sortedTemps.length / 2)];
  const lowGroup = paired.filter((p) => p.tempC <= medianTemp);
  const highGroup = paired.filter((p) => p.tempC > medianTemp);
  const lowMeanCap = lowGroup.length > 0 ? lowGroup.reduce((s, p) => s + p.capAh, 0) / lowGroup.length : null;
  const highMeanCap = highGroup.length > 0 ? highGroup.reduce((s, p) => s + p.capAh, 0) / highGroup.length : null;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[10px] uppercase text-slate-500">Paired Observations</p>
          <p className="mt-1 font-mono text-lg font-semibold">{paired.length}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[10px] uppercase text-slate-500">Pearson r (Temp vs Cap)</p>
          <p className="mt-1 font-mono text-lg font-semibold text-blue-800">{pearson.r !== null ? pearson.r.toFixed(4) : 'Not available'}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[10px] uppercase text-slate-500">Spearman ρ (Rank)</p>
          <p className="mt-1 font-mono text-lg font-semibold text-cyan-800">{spearman.rho !== null ? spearman.rho.toFixed(4) : 'Not available'}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[10px] uppercase text-slate-500">Temp Range (°C)</p>
          <p className="mt-1 font-mono text-lg font-semibold">
            {Math.min(...temps).toFixed(1)} – {Math.max(...temps).toFixed(1)}
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Thermometer className="h-4 w-4 text-amber-600" />
            <h3 className="text-xs font-semibold text-slate-900">Temperature (°C) vs. Discharge Capacity (Ah) Scatter ({degradation.batteryId})</h3>
          </div>
          <span className="font-mono text-[11px] text-slate-500">n = {paired.length}</span>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 10, right: 16, bottom: 16, left: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis type="number" dataKey="tempC" name="Temperature" unit=" °C" tick={{ fontSize: 11 }} />
              <YAxis type="number" dataKey="capAh" name="Capacity" unit=" Ah" domain={['auto', 'auto']} tick={{ fontSize: 11 }} />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} />
              <Scatter name="Cycle Measurement" data={paired} fill="#d97706" />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

      {paired.length >= 6 && lowGroup.length > 0 && highGroup.length > 0 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <p className="font-semibold text-slate-900">Lower Temp Group (≤ {medianTemp.toFixed(1)} °C · n={lowGroup.length})</p>
            <p className="mt-1 font-mono text-base text-blue-800">Mean Capacity: {lowMeanCap?.toFixed(4)} Ah</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <p className="font-semibold text-slate-900">Higher Temp Group (&gt; {medianTemp.toFixed(1)} °C · n={highGroup.length})</p>
            <p className="mt-1 font-mono text-base text-amber-800">Mean Capacity: {highMeanCap?.toFixed(4)} Ah</p>
          </div>
        </div>
      )}

      <div className="flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
        <span>
          Correlation does not prove causation. Temperature readings may represent ambient chamber setpoints or discharge self-heating at different experimental stages, and battery chemistry and protocol strongly influence thermal behaviour.
        </span>
      </div>
    </div>
  );
};
