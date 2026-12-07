import React from 'react';
import type { DataOrigin } from '../../types/cellsense';
import { DataOriginBadge } from './DataOriginBadge';

interface SectionHeaderProps {
  title: string;
  subtitle: string;
  origin: DataOrigin;
  originLabel?: string;
  rightSlot?: React.ReactNode;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  subtitle,
  origin,
  originLabel,
  rightSlot,
}) => (
  <div className="mb-6 flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <div className="flex flex-wrap items-center gap-2.5">
        <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">{title}</h1>
        <DataOriginBadge origin={origin} label={originLabel} />
      </div>
      <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
    </div>
    {rightSlot && <div className="flex shrink-0 items-center gap-2">{rightSlot}</div>}
  </div>
);
