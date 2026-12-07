import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Scatter,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { BatteryRiskAssessment, CycleMeasurementPoint } from '../../types/anomalyDetection';

interface AnomalyChartsProps {
  assessment: BatteryRiskAssessment;
  allAssessments: BatteryRiskAssessment[];
}

const HighlightedSeriesChart: React.FC<{
  title: string;
  unit: string;
  color: string;
  data: CycleMeasurementPoint[] | undefined;
}> = ({ title, unit, color, data }) => {
  if (!data || data.length === 0) return null;
  const chartData = data.map((p) => ({
    cycle: p.cycle,
    value: p.value,
    anomalyVal: p.isAnomaly ? p.value : null,
  }));

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-xs font-semibold text-slate-900">{title}</h3>
        <span className="font-mono text-[11px] text-slate-500">Unit: {unit} · n={data.length}</span>
      </div>
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="cycle" type="number" domain={['dataMin', 'dataMax']} tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
            <Tooltip />
            <Legend wrapperStyle={{ fontSize: '11px' }} />
            <Line type="monotone" dataKey="value" name={`Measured (${unit})`} stroke={color} strokeWidth={2} dot={false} />
            <Scatter dataKey="anomalyVal" name="Flagged Anomaly" fill="#dc2626" />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export const AnomalyCharts: React.FC<AnomalyChartsProps> = ({ assessment, allAssessments }) => {
  const riskDist = (['Normal', 'Monitor', 'Elevated', 'Insufficient Data'] as const).map((lvl) => ({
    level: lvl,
    batteries: allAssessments.filter((a) => a.riskLevel === lvl).length,
  }));

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <HighlightedSeriesChart
        title="Capacity vs. Cycle (Anomalies Highlighted)"
        unit="Ah"
        color="#2563eb"
        data={assessment.seriesByMeasurement.dischargeCapacity}
      />
      <HighlightedSeriesChart
        title="Temperature vs. Cycle (Anomalies Highlighted)"
        unit="°C"
        color="#d97706"
        data={assessment.seriesByMeasurement.temperature}
      />
      <HighlightedSeriesChart
        title="Internal Resistance vs. Cycle (Anomalies Highlighted)"
        unit="Ω"
        color="#7c3aed"
        data={assessment.seriesByMeasurement.internalResistance}
      />

      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <h3 className="mb-2 text-xs font-semibold text-slate-900">Anomaly Count by Category</h3>
        {assessment.categoryCounts.length === 0 ? (
          <p className="py-16 text-center text-xs text-slate-500">Zero anomalies triggered under active thresholds.</p>
        ) : (
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={assessment.categoryCounts}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="category" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" name="Flagged Count" fill="#dc2626" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <h3 className="mb-2 text-xs font-semibold text-slate-900">Cycle-by-Cycle Anomaly Timeline</h3>
        {assessment.cycleTimeline.length === 0 ? (
          <p className="py-16 text-center text-xs text-slate-500">No anomalous cycles flagged.</p>
        ) : (
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={assessment.cycleTimeline}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="cycle" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="anomalyCount" name="Anomalies on Cycle" fill="#d97706" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <h3 className="mb-2 text-xs font-semibold text-slate-900">Research Risk Indicator Distribution ({allAssessments.length} Battery IDs)</h3>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={riskDist}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="level" tick={{ fontSize: 10 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="batteries" name="Batteries" fill="#0891b2" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
