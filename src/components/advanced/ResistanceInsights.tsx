import React from 'react';
import { Gauge, Info } from 'lucide-react';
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

interface ResistanceInsightsProps {
  degradation: BatteryDegradationResult;
}

export const ResistanceInsights: React.FC<ResistanceInsightsProps> = ({ degradation }) => {
  const paired = degradation.cycleSeries
    .filter((p) => p.internalResistanceOhm !== null)
    .map((p) => ({ cycle: p.cycle, resOhm: p.internalResistanceOhm as number, capAh: p.measuredCapacityAh }));

  if (!degradation.resistanceSummary.available || paired.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-600">
        Internal resistance measurements are unavailable for {degradation.batteryId}. CellSense never infers internal resistance from unrelated voltage or current columns.
      </div>
    );
  }

  const rs = degradation.resistanceSummary;
  const pearson = calculatePearsonCorrelationStrict(paired.map((p) => p.resOhm), paired.map((p) => p.capAh));
  const spearman = calculateSpearmanCorrelation(paired.map((p) => p.resOhm), paired.map((p) => p.capAh));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[10px] uppercase text-slate-500">Initial Resistance</p>
          <p className="mt-1 font-mono text-base font-semibold">{rs.firstCycleResistanceOhm?.toFixed(4) ?? 'N/A'} Ω</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[10px] uppercase text-slate-500">Latest Resistance</p>
          <p className="mt-1 font-mono text-base font-semibold">{rs.lastCycleResistanceOhm?.toFixed(4) ?? 'N/A'} Ω</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[10px] uppercase text-slate-500">Resistance Change</p>
          <p className="mt-1 font-mono text-base font-semibold text-purple-800">
            {rs.resistanceChangeOhm !== null ? `${rs.resistanceChangeOhm >= 0 ? '+' : ''}${rs.resistanceChangeOhm.toFixed(4)} Ω` : 'N/A'}
          </p>
          <p className="text-[10px] text-slate-500">
            {rs.resistanceChangePercent !== null ? `${rs.resistanceChangePercent >= 0 ? '+' : ''}${rs.resistanceChangePercent.toFixed(2)}%` : ''}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[10px] uppercase text-slate-500">Res vs. Cap (r / ρ)</p>
          <p className="mt-1 font-mono text-base font-semibold text-blue-800">
            {pearson.r !== null ? pearson.r.toFixed(3) : 'N/A'} / {spearman.rho !== null ? spearman.rho.toFixed(3) : 'N/A'}
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Gauge className="h-4 w-4 text-purple-700" />
            <h3 className="text-xs font-semibold text-slate-900">Internal Resistance (Ω) vs. Discharge Capacity (Ah) ({degradation.batteryId})</h3>
          </div>
          <span className="font-mono text-[11px] text-slate-500">n = {paired.length}</span>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 10, right: 16, bottom: 16, left: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis type="number" dataKey="resOhm" name="Resistance" unit=" Ω" tick={{ fontSize: 11 }} />
              <YAxis type="number" dataKey="capAh" name="Capacity" unit=" Ah" domain={['auto', 'auto']} tick={{ fontSize: 11 }} />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} />
              <Scatter name="Cycle Measurement" data={paired} fill="#7c3aed" />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
        <span>Resistance values reflect only recorded experimental measurements and depend on SOC, temperature, and EIS/pulse test conditions.</span>
      </div>
    </div>
  );
};
