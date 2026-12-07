import React, { useMemo } from 'react';
import { BarChart3, Info } from 'lucide-react';
import type { SectionId } from '../types/cellsense';
import type { ColumnMapping, ParsedDataset } from '../types/dataset';
import { computeNumericStatistics, parseStrictNumber } from '../services/statisticsService';
import { calculatePearsonCorrelation } from '../services/batteryStatisticsService';
import { SectionHeader } from '../components/common/SectionHeader';
import { EmptyState } from '../components/common/EmptyState';
import { StatisticsTable } from '../components/research/StatisticsTable';
import { DatasetCharts } from '../components/research/DatasetCharts';

interface StatisticalAnalysisPageProps {
  dataset: ParsedDataset | null;
  mapping: ColumnMapping;
  onNavigate: (id: SectionId) => void;
}

export const StatisticalAnalysisPage: React.FC<StatisticalAnalysisPageProps> = ({
  dataset,
  mapping,
  onNavigate,
}) => {
  const stats = useMemo(() => (dataset ? computeNumericStatistics(dataset) : []), [dataset]);

  const correlationMatrix = useMemo(() => {
    if (!dataset) return null;
    const numericCols = dataset.columnProfiles.filter((c) => c.isNumeric).map((c) => c.name).slice(0, 8);
    if (numericCols.length < 2) return null;

    const matrix: Array<{ rowCol: string; values: Array<{ col: string; r: number | null }> }> = [];
    for (const rCol of numericCols) {
      const vals = numericCols.map((cCol) => {
        if (rCol === cCol) return { col: cCol, r: 1 };
        const xs: number[] = [];
        const ys: number[] = [];
        for (const row of dataset.rawRows) {
          const x = parseStrictNumber(row[rCol]);
          const y = parseStrictNumber(row[cCol]);
          if (x !== null && y !== null) {
            xs.push(x);
            ys.push(y);
          }
        }
        return { col: cCol, r: calculatePearsonCorrelation(xs, ys) };
      });
      matrix.push({ rowCol: rCol, values: vals });
    }
    return { cols: numericCols, matrix };
  }, [dataset]);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Statistical Analysis"
        subtitle="Descriptive statistics, pairwise Pearson correlations, and measurement trends derived from your uploaded research CSV."
        origin={dataset ? 'real-uploaded' : 'real-pending'}
        originLabel={dataset ? `Dataset: ${dataset.fileName}` : 'No Dataset Uploaded'}
      />

      {!dataset ? (
        <EmptyState
          icon={BarChart3}
          badge="Real Research Data Required"
          title="Upload a Battery Research CSV to View Statistics"
          description="CellSense computes mean, median, standard deviation, min/max, pairwise correlations, and measurement plots strictly from uploaded CSV datasets."
          actionLabel="Open Research Dataset Explorer"
          onAction={() => onNavigate('dataset-explorer')}
        />
      ) : (
        <>
          <StatisticsTable dataset={dataset} stats={stats} />

          {/* Pairwise Correlation Analysis */}
          <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Pairwise Pearson Correlation Matrix (r)</h2>
              <p className="text-xs text-slate-500">
                Computed over paired valid numeric measurements across uploaded columns (up to first 8 numeric columns).
              </p>
            </div>
            {!correlationMatrix ? (
              <p className="text-xs text-slate-600">Not available — requires at least 2 numeric columns with ≥ 3 valid paired rows.</p>
            ) : (
              <div className="overflow-x-auto rounded-md border border-slate-200">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600">
                      <th className="px-3 py-2">Variable</th>
                      {correlationMatrix.cols.map((c) => (
                        <th key={c} className="px-2.5 py-2 text-right font-mono">{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {correlationMatrix.matrix.map((row) => (
                      <tr key={row.rowCol}>
                        <td className="px-3 py-2 font-mono font-semibold text-slate-900">{row.rowCol}</td>
                        {row.values.map((cell) => (
                          <td
                            key={cell.col}
                            className={`px-2.5 py-2 text-right font-mono ${
                              cell.r === null
                                ? 'text-slate-400'
                                : Math.abs(cell.r) >= 0.7 && cell.col !== row.rowCol
                                ? 'bg-blue-50 font-semibold text-blue-900'
                                : 'text-slate-700'
                            }`}
                          >
                            {cell.r === null ? '—' : cell.r.toFixed(3)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="flex items-start gap-2 rounded bg-slate-50 p-2.5 text-[11px] text-slate-600">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-700" />
              <span>Statistical correlation (r) measures linear association only and does not establish physical or chemical causation.</span>
            </div>
          </section>

          <DatasetCharts dataset={dataset} mapping={mapping} />
        </>
      )}
    </div>
  );
};
