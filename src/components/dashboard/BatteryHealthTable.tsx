import React from 'react';
import { SIMULATED_PACKS } from '../../data/simulatedData';
import { DataOriginBadge } from '../common/DataOriginBadge';
import { StatusBadge } from '../common/StatusBadge';

export const BatteryHealthTable: React.FC = () => (
  <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <div>
        <h2 className="text-sm font-semibold text-slate-900">Battery Health Overview</h2>
        <p className="text-xs text-slate-500">Illustrative pack-level telemetry table for data-centre backup strings.</p>
      </div>
      <DataOriginBadge origin="simulated" label="Simulated Packs" />
    </div>
    <div className="overflow-x-auto">
      <table className="w-full min-w-[540px] border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <th className="px-3 py-2.5">Pack ID</th>
            <th className="px-3 py-2.5">Location</th>
            <th className="px-3 py-2.5">Chemistry</th>
            <th className="px-3 py-2.5 text-right">SOH (Sim)</th>
            <th className="px-3 py-2.5 text-right">SOC (Sim)</th>
            <th className="px-3 py-2.5 text-right">Temp (Sim)</th>
            <th className="px-3 py-2.5">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {SIMULATED_PACKS.map((pack) => (
            <tr key={pack.id} className="hover:bg-slate-50/70">
              <td className="px-3 py-2.5 font-mono font-medium text-slate-900">{pack.id}</td>
              <td className="px-3 py-2.5 text-slate-600">{pack.rack}</td>
              <td className="px-3 py-2.5 font-medium text-slate-700">{pack.chemistry}</td>
              <td className="px-3 py-2.5 text-right font-mono text-slate-900">{pack.sohPercent.toFixed(1)}%</td>
              <td className="px-3 py-2.5 text-right font-mono text-slate-700">{pack.socPercent}%</td>
              <td className="px-3 py-2.5 text-right font-mono text-slate-700">{pack.tempC.toFixed(1)} °C</td>
              <td className="px-3 py-2.5">
                <StatusBadge
                  status={pack.status}
                  label={pack.status === 'normal' ? 'Normal' : pack.status === 'warning' ? 'Warning' : 'Critical'}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);
