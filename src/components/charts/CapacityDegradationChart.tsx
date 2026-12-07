import React from 'react';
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
import { ILLUSTRATIVE_DEGRADATION_SERIES } from '../../data/simulatedData';
import { DataOriginBadge } from '../common/DataOriginBadge';

export const CapacityDegradationChart: React.FC = () => (
  <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
    <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-sm font-semibold text-slate-900">
          Capacity Degradation Trend (Illustrative Placeholder)
        </h2>
        <p className="text-xs text-slate-500">
          Demonstrates normalized State of Health (SOH %) vs. charge–discharge cycles against an 80% end-of-life marker.
        </p>
      </div>
      <DataOriginBadge origin="simulated" label="Simulated Curve" />
    </div>
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={ILLUSTRATIVE_DEGRADATION_SERIES} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis
            dataKey="cycle"
            tick={{ fontSize: 12, fill: '#475569' }}
            label={{ value: 'Cycle Count (Illustrative)', position: 'insideBottom', offset: -2, fontSize: 11, fill: '#64748b' }}
          />
          <YAxis
            domain={[70, 102]}
            tick={{ fontSize: 12, fill: '#475569' }}
            label={{ value: 'SOH (%)', angle: -90, position: 'insideLeft', fontSize: 11, fill: '#64748b' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#0f172a',
              borderColor: '#1e293b',
              borderRadius: '8px',
              color: '#f8fafc',
              fontSize: '12px',
            }}
            formatter={(value: number, name: string) => [`${value.toFixed(1)}% (Simulated)`, name]}
            labelFormatter={(cycle) => `Cycle ${cycle} (Illustrative)`}
          />
          <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
          <ReferenceLine
            y={80}
            stroke="#dc2626"
            strokeDasharray="4 4"
            label={{ value: '80% EOL Reference', position: 'insideTopRight', fill: '#dc2626', fontSize: 11 }}
          />
          <Line
            type="monotone"
            dataKey="illustrativePackA"
            name="Simulated LFP Baseline (25 °C)"
            stroke="#2563eb"
            strokeWidth={2.5}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
          />
          <Line
            type="monotone"
            dataKey="illustrativePackB"
            name="Simulated NMC Warm Stress (35 °C)"
            stroke="#06b6d4"
            strokeWidth={2.5}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
    <p className="mt-3 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
      Notice: Values plotted above are synthetic demo curves for Task 001 layout verification. Real experimental trajectories will render only after uploading a validated research dataset.
    </p>
  </div>
);
