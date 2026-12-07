import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { SimulationResult } from '../../types/simulation';

interface EnergyBreakdownProps {
  result: SimulationResult;
}

export const EnergyBreakdown: React.FC<EnergyBreakdownProps> = ({ result }) => {
  const data = [
    { stage: 'Nominal', kWh: Number(result.totalNominalEnergyKwh.toFixed(2)) },
    { stage: 'SOH-Adjusted', kWh: Number(result.sohAdjustedEnergyKwh.toFixed(2)) },
    { stage: 'Available DC', kWh: Number(result.availableDcEnergyKwh.toFixed(2)) },
    { stage: 'Usable AC', kWh: Number(result.usableAcEnergyKwh.toFixed(2)) },
  ];

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-xs font-semibold text-slate-900">A. Battery Energy Breakdown (Simulated)</h3>
        <span className="font-mono text-[11px] text-slate-500">Unit: kWh</span>
      </div>
      <div className="h-60 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="stage" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v: number) => [`${v.toFixed(2)} kWh`, 'Energy']} />
            <Bar dataKey="kWh" fill="#2563eb" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
