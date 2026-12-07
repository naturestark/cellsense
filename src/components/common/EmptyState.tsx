import React from 'react';
import { ChevronRight } from 'lucide-react';

interface EmptyStateProps {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  badge?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  badge,
  actionLabel,
  onAction,
}) => (
  <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50/70 px-6 py-10 text-center">
    <div className="mb-3 rounded-full border border-slate-200 bg-white p-3 text-slate-500 shadow-sm">
      <Icon className="h-6 w-6" />
    </div>
    {badge && (
      <span className="mb-2 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
        {badge}
      </span>
    )}
    <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
    <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-600">{description}</p>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-800"
      >
        {actionLabel}
        <ChevronRight className="h-3.5 w-3.5" />
      </button>
    )}
  </div>
);
