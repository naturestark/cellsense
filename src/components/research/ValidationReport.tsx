import React from 'react';
import { AlertCircle, AlertTriangle } from 'lucide-react';
import type { DatasetValidationReport } from '../../types/dataset';
import { StatusBadge } from '../common/StatusBadge';

interface ValidationReportProps {
  report: DatasetValidationReport;
}

export const ValidationReport: React.FC<ValidationReportProps> = ({ report }) => (
  <section aria-labelledby="validation-section-heading" className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <div>
        <h2 id="validation-section-heading" className="text-sm font-semibold text-slate-900">
          5. Validation Report
        </h2>
        <p className="text-xs text-slate-500">
          Integrity checks separating blocking errors from non-blocking warnings. Suspicious rows are flagged, never deleted automatically.
        </p>
      </div>
      <StatusBadge
        status={report.errors.length > 0 ? 'critical' : report.warnings.length > 0 ? 'warning' : 'normal'}
        label={
          report.errors.length > 0
            ? `${report.errors.length} Error(s)`
            : report.warnings.length > 0
            ? `Usable · ${report.warnings.length} Warning(s)`
            : 'All Checks Passed'
        }
      />
    </div>

    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {report.checks.map((check) => (
        <div key={check.label} className="flex items-start justify-between gap-3 rounded-md border border-slate-200 bg-slate-50 p-3">
          <div>
            <p className="text-xs font-semibold text-slate-900">{check.label}</p>
            <p className="mt-0.5 text-[11px] text-slate-600">{check.detail}</p>
          </div>
          <StatusBadge
            status={check.status === 'pass' ? 'normal' : check.status === 'warn' ? 'warning' : 'critical'}
            label={check.status === 'pass' ? 'Pass' : check.status === 'warn' ? 'Warning' : 'Error'}
          />
        </div>
      ))}
    </div>

    {report.errors.length > 0 && (
      <div className="mt-4 rounded-md border border-red-200 bg-red-50/70 p-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-red-900">
          <AlertCircle className="h-4 w-4 text-red-600" />
          Blocking Errors ({report.errors.length})
        </div>
        <ul className="mt-2 space-y-1.5 text-xs text-red-800">
          {report.errors.map((err) => (
            <li key={err.id}>
              <strong>{err.title}:</strong> {err.detail}
            </li>
          ))}
        </ul>
      </div>
    )}

    {report.warnings.length > 0 && (
      <div className="mt-4 rounded-md border border-amber-200 bg-amber-50/70 p-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-amber-950">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          Inspection Warnings ({report.warnings.length}) — Dataset Remains Usable
        </div>
        <ul className="mt-2 space-y-1.5 text-xs text-amber-900">
          {report.warnings.map((warn) => (
            <li key={warn.id}>
              <strong>{warn.title}:</strong> {warn.detail}
            </li>
          ))}
        </ul>
      </div>
    )}
  </section>
);
