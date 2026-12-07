import React from 'react';
import type { StatusLevel } from '../../types/cellsense';
import { StatusBadge } from './StatusBadge';

interface MetricCardProps {
  label: string;
  value: string;
  subtext: string;
  status?: StatusLevel;
  statusLabel?: string;
  icon: React.ComponentType<{ className?: string }>;
  isSimulated?: boolean;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  subtext,
  status = 'neutral',
  statusLabel,
  icon: Icon,
  isSimulated = true,
}) => (
  <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</p>
        <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">{value}</p>
      </div>
      <div className="rounded-md border border-slate-200 bg-slate-50 p-2 text-blue-700">
        <Icon className="h-5 w-5" />
      </div>
    </div>
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
      <span className="text-xs text-slate-600">{subtext}</span>
      <div className="flex items-center gap-1.5">
        {statusLabel && <StatusBadge status={status} label={statusLabel} />}
        {isSimulated && (
          <span className="rounded bg-cyan-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-cyan-800">
            Simulated
          </span>
        )}
      </div>
    </div>
  </div>
);
