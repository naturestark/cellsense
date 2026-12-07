import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingStateProps {
  label?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({ label = 'Loading module state...' }) => (
  <div
    role="status"
    aria-live="polite"
    className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-white px-6 py-12 text-center"
  >
    <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
    <p className="mt-3 text-sm font-medium text-slate-800">{label}</p>
    <p className="mt-1 text-xs text-slate-500">
      Reusable loading state component (Task 001 UI foundation).
    </p>
  </div>
);
