import React, { useState } from 'react';
import { Activity, Info, Lightbulb } from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { BatteryDegradationResult } from '../../types/batteryAnalysis';
import type {
  DegradationPhaseResult,
  EarlyLateComparison,
  ResearchInsight,
} from '../../types/advancedAnalytics';
import { computeRollingAnalysis } from '../../services/advanced/rollingAnalysisService';
import { StatusBadge } from '../common/StatusBadge';

interface DegradationIntelligenceProps {
  degradation: BatteryDegradationResult;
  earlyLate: EarlyLateComparison;
  phases: DegradationPhaseResult;
  insights: ResearchInsight[];
}

export const DegradationIntelligence: React.FC<DegradationIntelligenceProps> = ({
  degradation,
  earlyLate,
  phases,
  insights,
}) => {
  const [windowSize, setWindowSize] = useState<number>(5);
  const rolling = computeRollingAnalysis(degradation.cycleSeries, windowSize);
  const rollingRates = rolling.filter((r) => r.rollingFadeRateAhPerCycle !== null);

  return (
    <div className="space-y-6">
      {/* Rule-Based Research Insights */}
      <section className="rounded-lg border border-blue-200 bg-blue-50/40 p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-blue-700" />
            <h2 className="text-sm font-semibold text-slate-900">Research Insights (Rule-Based · Zero External AI)</h2>
          </div>
          <span className="text-[11px] font-medium text-blue-800">Derived strictly from calculated values</span>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {insights.map((ins) => (
            <div key={ins.id} className="rounded-md border border-slate-200 bg-white p-3.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-blue-800">{ins.category}</span>
                <span className="font-mono text-[10px] text-slate-500">{ins.sampleSize}</span>
              </div>
              <p className="mt-1.5 font-medium text-slate-900">{ins.statement}</p>
              <p className="mt-1 text-[11px] text-slate-500">Caution: {ins.caution}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Early vs Late Degradation Rate */}
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-3">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-blue-700" />
          <h2 className="text-sm font-semibold text-slate-900">Early-Life vs. Later-Life Degradation Rate</h2>
        </div>
        {!earlyLate.sufficientData ? (
          <p className="text-xs text-slate-600">{earlyLate.note}</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
            <div className="rounded border border-slate-200 bg-slate-50 p-3">
              <p className="text-[10px] uppercase text-slate-500">Early-Life Rate (n={earlyLate.earlyCycleCount})</p>
              <p className="mt-1 font-mono text-base font-semibold text-slate-900">
                {earlyLate.earlyRateAhPerCycle?.toFixed(5) ?? 'N/A'} Ah/cyc
              </p>
            </div>
            <div className="rounded border border-slate-200 bg-slate-50 p-3">
              <p className="text-[10px] uppercase text-slate-500">Later-Life Rate (n={earlyLate.lateCycleCount})</p>
              <p className="mt-1 font-mono text-base font-semibold text-slate-900">
                {earlyLate.lateRateAhPerCycle?.toFixed(5) ?? 'N/A'} Ah/cyc
              </p>
            </div>
            <div className="rounded border border-slate-200 bg-slate-50 p-3">
              <p className="text-[10px] uppercase text-slate-500">Late / Early Ratio</p>
              <p className="mt-1 font-mono text-base font-semibold text-blue-800">
                {earlyLate.rateRatioLateOverEarly !== null ? `${earlyLate.rateRatioLateOverEarly.toFixed(2)}×` : 'Not available'}
              </p>
            </div>
          </div>
        )}
        <p className="text-[11px] text-slate-500">{earlyLate.note}</p>
      </section>

      {/* Moving Average & Rolling Degradation Rate Charts */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-slate-900">Measured Capacity &amp; Moving Average (Ah)</h3>
            <label className="flex items-center gap-1.5 text-[11px] text-slate-600">
              Window:
              <select
                value={windowSize}
                onChange={(e) => setWindowSize(Number(e.target.value))}
                className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[11px]"
              >
                <option value={3}>3</option>
                <option value={5}>5</option>
                <option value={10}>10</option>
              </select>
            </label>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={rolling}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="cycle" type="number" domain={['dataMin', 'dataMax']} tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line type="monotone" dataKey="measuredCapacityAh" name="Measured (Ah)" stroke="#94a3b8" strokeWidth={1.5} dot={false} />
                <Line type="monotone" dataKey="movingAvgCapacityAh" name={`${windowSize}-Cycle MA (Ah)`} stroke="#2563eb" strokeWidth={2.2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-xs font-semibold text-slate-900">Rolling Degradation Rate (Ah Lost / Cycle)</h3>
            <span className="font-mono text-[11px] text-slate-500">n = {rollingRates.length} windows</span>
          </div>
          {rollingRates.length === 0 ? (
            <div className="flex h-60 items-center justify-center rounded border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-500">
              Insufficient cycles for {windowSize}-cycle rolling slope.
            </div>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={rollingRates}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="cycle" type="number" domain={['dataMin', 'dataMax']} tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Line type="monotone" dataKey="rollingFadeRateAhPerCycle" name="Rolling Fade Rate (Ah/cyc)" stroke="#dc2626" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Degradation Phase Analysis */}
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">Degradation Phase Exploration (Transparent Statistical Rules)</h2>
        {!phases.sufficientData ? (
          <p className="text-xs text-slate-600">
            Insufficient data ({phases.sampleCount} valid cycles). At least 12 valid cycles are required before evaluating potential degradation phases.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {phases.phases.map((p) => (
              <div key={p.phase} className="rounded-md border border-slate-200 bg-slate-50 p-3.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900">{p.phase}</span>
                  <StatusBadge status={p.observed ? 'warning' : 'neutral'} label={p.observed ? 'Observed' : 'Not Distinct'} />
                </div>
                <p className="mt-1 font-mono text-[11px] text-blue-800">{p.cycleRange}</p>
                <p className="mt-1.5 text-slate-600">{p.evidence}</p>
              </div>
            ))}
          </div>
        )}
        <div className="flex items-start gap-2 rounded bg-slate-50 p-2.5 text-[11px] text-slate-600">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-700" />
          <span>{phases.ruleSummary}</span>
        </div>
      </section>
    </div>
  );
};
