import React from 'react';
import { AlertTriangle, Battery, Clock, Gauge, Zap } from 'lucide-react';
import type { SimulationConfig, SimulationResult } from '../../types/simulation';
import { StatusBadge } from '../common/StatusBadge';

interface SimulationDashboardProps {
  config: SimulationConfig;
  result: SimulationResult;
}

export const SimulationDashboard: React.FC<SimulationDashboardProps> = ({ config, result }) => {
  const originText =
    config.inputOrigin === 'research-transferred'
      ? `Research-Derived SOH (${config.researchTransferMeta?.batteryId ?? 'Transferred'})`
      : config.inputOrigin === 'manual'
      ? 'Manually Entered Inputs'
      : 'Illustrative Default Inputs';

  return (
    <section className="space-y-4">
      {/* Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={result.batteryStatus.level} label={`Battery: ${result.batteryStatus.label}`} />
          <StatusBadge status={result.upsStatus.level} label={`UPS: ${result.upsStatus.label}`} />
          <StatusBadge status={result.loadStatus.level} label={`Runtime: ${result.loadStatus.label}`} />
        </div>
        <span className="rounded-full border border-cyan-200 bg-cyan-50 px-2.5 py-0.5 text-[11px] font-medium text-cyan-900">
          {originText}
        </span>
      </div>

      {/* 8 Live Simulation KPIs */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-lg border border-blue-200 bg-blue-50/60 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase text-blue-900">Estimated Backup Runtime</p>
            <Clock className="h-4 w-4 text-blue-700" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900">
            {result.runtimeMinutes !== null ? `${result.runtimeMinutes.toFixed(1)} min` : 'Not available'}
          </p>
          <p className="mt-1 text-[11px] text-slate-600">
            {result.runtimeHours !== null ? `${result.runtimeHours.toFixed(2)} hours (Constant-load approx.)` : 'Requires load > 0 kW'}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase text-slate-500">Usable AC Energy</p>
            <Zap className="h-4 w-4 text-blue-700" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-900">
            {result.usableAcEnergyKwh.toFixed(2)} kWh
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            After {config.ups.efficiencyPercent}% eff. &amp; {config.ups.reserveMarginPercent}% reserve
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase text-slate-500">Total Load &amp; UPS Utilization</p>
            <Gauge className="h-4 w-4 text-blue-700" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-900">
            {result.totalLoadKw.toFixed(1)} kW
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            UPS Utilization: {result.upsUtilizationPercent !== null ? `${result.upsUtilizationPercent.toFixed(1)}%` : 'N/A'} of {config.ups.ratedOutputPowerKw} kW
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase text-slate-500">Energy Cascade (DC)</p>
            <Battery className="h-4 w-4 text-blue-700" />
          </div>
          <p className="mt-2 font-mono text-lg font-semibold text-slate-900">
            {result.availableDcEnergyKwh.toFixed(2)} kWh avail.
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Nom: {result.totalNominalEnergyKwh.toFixed(1)} · SOH: {result.sohAdjustedEnergyKwh.toFixed(1)} · Below Min SOC: {result.remainingBelowMinSocKwh.toFixed(1)} kWh
          </p>
        </div>
      </div>

      {/* Simulation Alerts & Warnings */}
      {(result.alerts.length > 0 || result.validation.warnings.length > 0) && (
        <div className="space-y-2">
          {result.validation.warnings.map((w) => (
            <div key={w} className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>{w}</span>
            </div>
          ))}
          {result.alerts.map((al) => (
            <div
              key={al.id}
              className={`rounded-md border px-3.5 py-2.5 text-xs ${
                al.severity === 'critical'
                  ? 'border-red-200 bg-red-50 text-red-900'
                  : al.severity === 'warning'
                  ? 'border-amber-200 bg-amber-50 text-amber-950'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-950'
              }`}
            >
              <strong>{al.title}:</strong> {al.detail}
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
