import React from 'react';
import { Battery, Gauge, Thermometer, Zap } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ColumnMapping, ParsedDataset, StandardFieldKey } from '../../types/dataset';
import { extractCycleSeries } from '../../services/statisticsService';
import { DataOriginBadge } from '../common/DataOriginBadge';

interface DatasetChartsProps {
  dataset: ParsedDataset;
  mapping: ColumnMapping;
}

export const DatasetCharts: React.FC<DatasetChartsProps> = ({ dataset, mapping }) => {
  const chartConfigs: Array<{
    field: StandardFieldKey;
    title: string;
    yLabel: string;
    color: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { field: 'dischargeCapacity', title: 'Discharge Capacity vs. Cycle Number', yLabel: 'Capacity', color: '#2563eb', icon: Battery },
    { field: 'temperature', title: 'Temperature vs. Cycle Number', yLabel: 'Temperature', color: '#d97706', icon: Thermometer },
    { field: 'internalResistance', title: 'Internal Resistance vs. Cycle Number', yLabel: 'Resistance', color: '#dc2626', icon: Gauge },
    { field: 'voltage', title: 'Voltage vs. Cycle Number', yLabel: 'Voltage', color: '#0891b2', icon: Zap },
  ];

  return (
    <section aria-labelledby="charts-section-heading" className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="charts-section-heading" className="text-sm font-semibold text-slate-900">
            7. Scientific Visualizations
          </h2>
          <p className="text-xs text-slate-500">
            Plots render strictly from mapped, valid numeric CSV measurements. Missing mappings display a clear diagnostic state.
          </p>
        </div>
        <DataOriginBadge origin="real-uploaded" label="Plotted from Real CSV" />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {chartConfigs.map((cfg) => {
          const Icon = cfg.icon;
          const series = extractCycleSeries(dataset, mapping, cfg.field);
          const missingFields: string[] = [];
          if (!mapping.cycleNumber) missingFields.push('Cycle Number');
          if (!mapping[cfg.field]) missingFields.push(cfg.yLabel);

          return (
            <div key={cfg.field} className="rounded-lg border border-slate-200 bg-slate-50/40 p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-blue-700" />
                  <h3 className="text-xs font-semibold text-slate-900">{cfg.title}</h3>
                </div>
                {series.length > 0 && (
                  <span className="font-mono text-[11px] text-slate-500">{series.length} pts</span>
                )}
              </div>

              {series.length === 0 ? (
                <div className="flex h-60 flex-col items-center justify-center rounded-md border border-dashed border-slate-300 bg-white px-4 text-center">
                  <Icon className="h-6 w-6 text-slate-400" />
                  <p className="mt-2 text-xs font-semibold text-slate-800">Chart Unavailable</p>
                  <p className="mt-1 max-w-xs text-[11px] leading-relaxed text-slate-500">
                    {missingFields.length > 0
                      ? `Map ${missingFields.join(' and ')} in Section 4 (Column Mapping) to plot this relationship.`
                      : `Mapped columns ("${mapping.cycleNumber}" & "${mapping[cfg.field]}") contain no valid numeric pairs.`}
                  </p>
                </div>
              ) : (
                <div className="h-60 w-full rounded-md bg-white p-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={series} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis
                        dataKey="cycle"
                        type="number"
                        domain={['dataMin', 'dataMax']}
                        tick={{ fontSize: 11, fill: '#475569' }}
                      />
                      <YAxis tick={{ fontSize: 11, fill: '#475569' }} domain={['auto', 'auto']} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          borderColor: '#1e293b',
                          borderRadius: '6px',
                          color: '#f8fafc',
                          fontSize: '11px',
                        }}
                        labelFormatter={(c) => `${mapping.cycleNumber}: ${c}`}
                        formatter={(v: number) => [v.toFixed(4), mapping[cfg.field] ?? cfg.yLabel]}
                      />
                      <Line
                        type="monotone"
                        dataKey="value"
                        name={mapping[cfg.field] ?? cfg.yLabel}
                        stroke={cfg.color}
                        strokeWidth={2}
                        dot={series.length <= 60 ? { r: 2.5 } : false}
                        activeDot={{ r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
