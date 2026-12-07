import React from 'react';
import type { DataOrigin } from '../../types/cellsense';

interface DataOriginBadgeProps {
  origin: DataOrigin;
  label?: string;
}

export const DataOriginBadge: React.FC<DataOriginBadgeProps> = ({ origin, label }) => {
  if (origin === 'simulated') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-200 bg-cyan-50 px-2.5 py-0.5 text-xs font-medium text-cyan-800">
        <span className="h-1.5 w-1.5 rounded-full bg-cyan-600" />
        {label ?? 'Simulated / Illustrative'}
      </span>
    );
  }
  if (origin === 'real-uploaded') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
        {label ?? 'Real Research CSV · Browser Memory'}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
      <span className="h-1.5 w-1.5 rounded-full bg-slate-500" />
      {label ?? 'Real Research Data · Pending Upload'}
    </span>
  );
};
