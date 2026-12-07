import React from 'react';

interface PlaceholderCardProps {
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  plannedMetrics: string[];
  phaseTag?: string;
}

export const PlaceholderCard: React.FC<PlaceholderCardProps> = ({
  title,
  subtitle,
  icon: Icon,
  plannedMetrics,
  phaseTag = 'Awaiting Real Dataset',
}) => (
  <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
    <div>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="rounded-md border border-slate-200 bg-slate-50 p-2 text-blue-700">
            <Icon className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
            <p className="text-xs text-slate-500">{subtitle}</p>
          </div>
        </div>
        <span className="shrink-0 rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
          {phaseTag}
        </span>
      </div>
      <div className="mt-4 rounded-md border border-dashed border-slate-200 bg-slate-50 p-3.5">
        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
          Planned Outputs (No Fabricated Values)
        </p>
        <ul className="mt-2 space-y-1.5">
          {plannedMetrics.map((item) => (
            <li key={item} className="flex items-center justify-between text-xs text-slate-700">
              <span>{item}</span>
              <span className="font-mono text-slate-400">—</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </div>
);
