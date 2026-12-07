import React from 'react';
import type { StatusLevel } from '../../types/cellsense';

interface StatusBadgeProps {
  status: StatusLevel;
  label: string;
}

const STYLES: Record<StatusLevel, string> = {
  normal: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  warning: 'border-amber-200 bg-amber-50 text-amber-800',
  critical: 'border-red-200 bg-red-50 text-red-800',
  neutral: 'border-slate-200 bg-slate-100 text-slate-700',
};

const DOTS: Record<StatusLevel, string> = {
  normal: 'bg-emerald-600',
  warning: 'bg-amber-500',
  critical: 'bg-red-600',
  neutral: 'bg-slate-400',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, label }) => (
  <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${STYLES[status]}`}>
    <span className={`h-1.5 w-1.5 rounded-full ${DOTS[status]}`} />
    {label}
  </span>
);
