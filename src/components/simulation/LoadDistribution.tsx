import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { SimulationConfig } from '../../types/simulation';
import {
  buildLoadSensitivitySeries,
  buildSohImpactSeries,
} from '../../services/simulation/scenarioService';

interface LoadDistributionProps {
  config: SimulationConfig;
}

export const LoadDistribution: React.FC<LoadDistributionProps> = ({ config }) => {
  const loadData = [
    { category: 'Server', kW: config.load.serverKw },
    { category: 'Storage', kW: config.load.storageKw },
    { category: 'Network', kW: config.load.networkingKw },
    { category: 'Cooling', kW: config.load.coolingKw },
    { category: 'Other', kW: config.load.otherKw },
  ];

  const loadSensitivity = buildLoadSensitivitySeries(config);
  const sohImpact = buildSohImpactSeries(config);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-xs font-semibold text-slate-900">B. Load Distribution</h3>
          <span className="font-mono text-[11px] text-slate-500">Unit: kW</span>
        </div>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={loadData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="category" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: number) => [`${v.toFixed(1)} kW`, 'Load']} />
              <Bar dataKey="kW" fill="#0891b2" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-xs font-semibold text-slate-900">C. Runtime vs. Load Scenario</h3>
          <span className="font-mono text-[11px] text-slate-500">Unit: min</span>
        </div>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={loadSensitivity}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="label" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: number) => [`${v.toFixed(1)} min`, 'Est. Runtime']} />
              <Bar dataKey="runtimeMinutes" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-xs font-semibold text-slate-900">D. Battery Health (SOH) Impact</h3>
          <span className="font-mono text-[11px] text-slate-500">Unit: min</span>
        </div>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sohImpact}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="sohLabel" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: number) => [`${v.toFixed(1)} min`, 'Est. Runtime']} />
              <Line type="monotone" dataKey="runtimeMinutes" stroke="#d97706" strokeWidth={2.2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
