import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Dataset or Module Error State',
  message = 'Reusable error-state component. When a dataset fails validation or a calculation cannot run, diagnostics appear here without fabricating results.',
  onRetry,
}) => (
  <div
    role="alert"
    className="flex flex-col items-start gap-3 rounded-lg border border-red-200 bg-red-50/70 p-5 sm:flex-row sm:items-center sm:justify-between"
  >
    <div className="flex items-start gap-3">
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
      <div>
        <h3 className="text-sm font-semibold text-red-900">{title}</h3>
        <p className="mt-1 text-xs leading-relaxed text-red-800">{message}</p>
      </div>
    </div>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-red-300 bg-white px-3 py-1.5 text-xs font-medium text-red-800 hover:bg-red-50"
      >
        <RefreshCw className="h-3.5 w-3.5" />
        Reset View
      </button>
    )}
  </div>
);
