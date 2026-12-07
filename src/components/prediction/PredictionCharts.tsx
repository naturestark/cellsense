import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { PreparedMlDataset, TrainedModelResult } from '../../types/machineLearning';

interface PredictionChartsProps {
  prepared: PreparedMlDataset;
  activeResult: TrainedModelResult;
  comparedResults: TrainedModelResult[];
}

export const PredictionCharts: React.FC<PredictionChartsProps> = ({
  prepared,
  activeResult,
  comparedResults,
}) => {
  // Chart B combined series: historical measured vs future predicted
  const historicalPoints = prepared.allSamples
    .filter((s) => s.batteryId === (prepared.testBatteryIds[0] ?? prepared.trainBatteryIds[0]))
    .sort((a, b) => a.cycle - b.cycle)
    .map((s) => ({
      cycle: s.cycle,
      measuredAh: s.targetCapacityAh,
      predictedFutureAh: null as number | null,
    }));

  const futurePoints = activeResult.futurePredictions.map((fp) => ({
    cycle: fp.cycle,
    measuredAh: null as number | null,
    predictedFutureAh: fp.predictedCapacityAh,
  }));

  const forecastSeries = [...historicalPoints, ...futurePoints].sort((a, b) => a.cycle - b.cycle);

  const comparisonData = comparedResults.map((r) => ({
    name: r.modelLabel,
    MAE: Number(r.metrics.maeAh.toFixed(4)),
    RMSE: Number(r.metrics.rmseAh.toFixed(4)),
    R2: r.metrics.r2Score !== null ? Number(r.metrics.r2Score.toFixed(4)) : 0,
  }));

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* Chart A: Actual vs Predicted Capacity (Held-Out Test) */}
      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-xs font-semibold text-slate-900">
            Chart A: Actual vs. Predicted Capacity (Held-Out Test Set)
          </h3>
          <span className="font-mono text-[11px] text-slate-500">Unit: Ah</span>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={activeResult.testPredictions} margin={{ top: 8, right: 16, left: 4, bottom: 14 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="cycle" type="number" domain={['dataMin', 'dataMax']} tick={{ fontSize: 11 }} label={{ value: 'Held-Out Test Cycle', position: 'insideBottom', offset: -6, fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
              <Tooltip labelFormatter={(c) => `Test Cycle ${c}`} />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              <Line type="monotone" dataKey="actualAh" name="Actual Measured (Ah)" stroke="#2563eb" strokeWidth={2.2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="predictedAh" name="Model Predicted (Ah)" stroke="#9333ea" strokeWidth={2} strokeDasharray="5 3" dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart B: Future Capacity Forecast */}
      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-xs font-semibold text-slate-900">
            Chart B: Historical Measured vs. Future Predicted Capacity
          </h3>
          <span className="font-mono text-[11px] text-slate-500">Unit: Ah</span>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={forecastSeries} margin={{ top: 8, right: 16, left: 4, bottom: 14 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="cycle" type="number" domain={['dataMin', 'dataMax']} tick={{ fontSize: 11 }} label={{ value: 'Cycle Number', position: 'insideBottom', offset: -6, fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
              <Tooltip labelFormatter={(c) => `Cycle ${c}`} />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              <Line type="monotone" dataKey="measuredAh" name="Historical Measured (Ah)" stroke="#0f766e" strokeWidth={2} dot={false} connectNulls={false} />
              <Line type="monotone" dataKey="predictedFutureAh" name="Future Model Forecast (Ah)" stroke="#dc2626" strokeWidth={2.2} strokeDasharray="6 4" dot={{ r: 3.5 }} connectNulls={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart C: Model Comparison */}
      {comparisonData.length > 0 && (
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-xs font-semibold text-slate-900">
              Chart C: Model Error Comparison (MAE &amp; RMSE in Ah — Lower Is Better)
            </h3>
            <span className="font-mono text-[11px] text-slate-500">{comparisonData.length} Trained Model(s)</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} margin={{ top: 8, right: 20, left: 4, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="MAE" name="MAE (Ah)" fill="#2563eb" radius={[4, 4, 0, 0]} />
                <Bar dataKey="RMSE" name="RMSE (Ah)" fill="#0891b2" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};
