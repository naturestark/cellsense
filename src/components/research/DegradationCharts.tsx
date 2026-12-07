import React from 'react';
import { Activity, Battery, Gauge, Thermometer, TrendingDown } from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { BatteryDegradationResult } from '../../types/batteryAnalysis';

interface DegradationChartsProps {
  result: BatteryDegradationResult;
}

const ChartEmpty: React.FC<{
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  reason: string;
}> = ({ icon: Icon, title, reason }) => (
  <div className="flex h-64 flex-col items-center justify-center rounded-md border border-dashed border-slate-300 bg-slate-50 px-5 text-center">
    <Icon className="h-6 w-6 text-slate-400" />
    <p className="mt-2 text-xs font-semibold text-slate-800">{title} — Not Available</p>
    <p className="mt-1 max-w-xs text-[11px] leading-relaxed text-slate-500">{reason}</p>
  </div>
);

export const DegradationCharts: React.FC<DegradationChartsProps> = ({ result }) => {
  const { cycleSeries } = result;
  const sohPoints = cycleSeries.filter((p) => p.sohPercent !== null);
  const fadePoints = cycleSeries.filter((p) => p.capacityFadePercent !== null);
  const tempPoints = cycleSeries.filter((p) => p.temperatureC !== null);
  const resPoints = cycleSeries.filter((p) => p.internalResistanceOhm !== null);

  return (
    <section aria-labelledby="degradation-charts-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="degradation-charts-heading" className="text-sm font-semibold text-slate-900">
          Scientific Degradation Charts ({result.batteryId})
        </h2>
        <span className="text-xs text-slate-500">Zero artificial interpolation — only actual valid points plotted</span>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Chart 1: Discharge Capacity vs Cycle Number */}
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-xs font-semibold text-slate-900">Chart 1: Discharge Capacity vs. Cycle Number</h3>
            <span className="font-mono text-[11px] text-slate-500">Unit: Ah</span>
          </div>
          {cycleSeries.length === 0 ? (
            <ChartEmpty icon={Battery} title="Discharge Capacity" reason="No valid cycle and discharge capacity pairs found in the selected range." />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={cycleSeries} margin={{ top: 8, right: 16, left: 4, bottom: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="cycle" type="number" domain={['dataMin', 'dataMax']} tick={{ fontSize: 11 }} label={{ value: 'Cycle Number', position: 'insideBottom', offset: -8, fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} domain={['auto', 'auto']} label={{ value: 'Capacity (Ah)', angle: -90, position: 'insideLeft', fontSize: 11 }} />
                  <Tooltip formatter={(v: number) => [`${v.toFixed(4)} Ah`, 'Measured Capacity']} labelFormatter={(c) => `Cycle ${c}`} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Line type="monotone" dataKey="measuredCapacityAh" name="Discharge Capacity (Ah)" stroke="#2563eb" strokeWidth={2} dot={cycleSeries.length <= 60 ? { r: 2.5 } : false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Chart 2: SOH vs Cycle Number */}
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-xs font-semibold text-slate-900">Chart 2: State of Health (SOH) vs. Cycle Number</h3>
            <span className="font-mono text-[11px] text-slate-500">Unit: %</span>
          </div>
          {sohPoints.length === 0 ? (
            <ChartEmpty icon={Activity} title="State of Health (SOH)" reason="Requires valid positive reference capacity (> 0 Ah) and measured discharge capacity." />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sohPoints} margin={{ top: 8, right: 16, left: 4, bottom: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="cycle" type="number" domain={['dataMin', 'dataMax']} tick={{ fontSize: 11 }} label={{ value: 'Cycle Number', position: 'insideBottom', offset: -8, fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} domain={['auto', 'auto']} label={{ value: 'SOH (%)', angle: -90, position: 'insideLeft', fontSize: 11 }} />
                  <Tooltip formatter={(v: number) => [`${v.toFixed(2)}%`, 'Calculated SOH']} labelFormatter={(c) => `Cycle ${c}`} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <ReferenceLine y={80} stroke="#dc2626" strokeDasharray="4 4" label={{ value: '80% Ref', position: 'insideTopRight', fill: '#dc2626', fontSize: 10 }} />
                  <Line type="monotone" dataKey="sohPercent" name="Calculated SOH (%)" stroke="#0891b2" strokeWidth={2} dot={sohPoints.length <= 60 ? { r: 2.5 } : false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Chart 3: Capacity Fade vs Cycle Number */}
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-xs font-semibold text-slate-900">Chart 3: Capacity Fade vs. Cycle Number</h3>
            <span className="font-mono text-[11px] text-slate-500">Unit: % loss</span>
          </div>
          {fadePoints.length === 0 ? (
            <ChartEmpty icon={TrendingDown} title="Capacity Fade" reason="Requires valid positive reference capacity (> 0 Ah) to calculate 100 − Retention (%)." />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={fadePoints} margin={{ top: 8, right: 16, left: 4, bottom: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="cycle" type="number" domain={['dataMin', 'dataMax']} tick={{ fontSize: 11 }} label={{ value: 'Cycle Number', position: 'insideBottom', offset: -8, fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} domain={['auto', 'auto']} label={{ value: 'Fade (%)', angle: -90, position: 'insideLeft', fontSize: 11 }} />
                  <Tooltip formatter={(v: number) => [`${v.toFixed(2)}%`, 'Capacity Fade']} labelFormatter={(c) => `Cycle ${c}`} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Line type="monotone" dataKey="capacityFadePercent" name="Capacity Fade (%)" stroke="#dc2626" strokeWidth={2} dot={fadePoints.length <= 60 ? { r: 2.5 } : false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Chart 4: Temperature vs Cycle Number */}
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-xs font-semibold text-slate-900">Chart 4: Temperature vs. Cycle Number</h3>
            <span className="font-mono text-[11px] text-slate-500">Unit: °C</span>
          </div>
          {tempPoints.length === 0 ? (
            <ChartEmpty icon={Thermometer} title="Temperature Trend" reason="No valid temperature measurements mapped for this battery and cycle range." />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={tempPoints} margin={{ top: 8, right: 16, left: 4, bottom: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="cycle" type="number" domain={['dataMin', 'dataMax']} tick={{ fontSize: 11 }} label={{ value: 'Cycle Number', position: 'insideBottom', offset: -8, fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} domain={['auto', 'auto']} label={{ value: 'Temp (°C)', angle: -90, position: 'insideLeft', fontSize: 11 }} />
                  <Tooltip formatter={(v: number) => [`${v.toFixed(2)} °C`, 'Temperature']} labelFormatter={(c) => `Cycle ${c}`} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Line type="monotone" dataKey="temperatureC" name="Temperature (°C)" stroke="#d97706" strokeWidth={2} dot={tempPoints.length <= 60 ? { r: 2.5 } : false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Chart 5: Internal Resistance vs Cycle Number */}
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-xs font-semibold text-slate-900">Chart 5: Internal Resistance vs. Cycle Number</h3>
            <span className="font-mono text-[11px] text-slate-500">Unit: Ω</span>
          </div>
          {resPoints.length === 0 ? (
            <ChartEmpty icon={Gauge} title="Internal Resistance Trend" reason="No valid internal resistance measurements mapped. CellSense never infers resistance from voltage." />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={resPoints} margin={{ top: 8, right: 16, left: 4, bottom: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="cycle" type="number" domain={['dataMin', 'dataMax']} tick={{ fontSize: 11 }} label={{ value: 'Cycle Number', position: 'insideBottom', offset: -8, fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} domain={['auto', 'auto']} label={{ value: 'Resistance (Ω)', angle: -90, position: 'insideLeft', fontSize: 11 }} />
                  <Tooltip formatter={(v: number) => [`${v.toFixed(4)} Ω`, 'Internal Resistance']} labelFormatter={(c) => `Cycle ${c}`} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Line type="monotone" dataKey="internalResistanceOhm" name="Internal Resistance (Ω)" stroke="#7c3aed" strokeWidth={2} dot={resPoints.length <= 60 ? { r: 2.5 } : false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
