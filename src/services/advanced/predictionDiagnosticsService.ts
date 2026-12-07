import type { TrainedModelResult } from '../../types/machineLearning';
import type { PredictionDiagnosticSummary, ResidualPoint } from '../../types/advancedAnalytics';
import { calculateMae, calculateRmse } from '../ml/modelEvaluation';

export function computePredictionDiagnostics(result: TrainedModelResult): PredictionDiagnosticSummary {
  const residuals: ResidualPoint[] = result.testPredictions.map((pt) => {
    const residualAh = pt.actualAh - pt.predictedAh;
    return {
      cycle: pt.cycle,
      actualAh: pt.actualAh,
      predictedAh: pt.predictedAh,
      residualAh,
      absErrorAh: Math.abs(residualAh),
    };
  });

  const n = residuals.length;
  const vals = residuals.map((r) => r.residualAh);
  const meanResidualBiasAh = n > 0 ? vals.reduce((a, b) => a + b, 0) / n : 0;
  const residualStdDevAh =
    n > 1 ? Math.sqrt(vals.reduce((s, v) => s + (v - meanResidualBiasAh) ** 2, 0) / (n - 1)) : 0;
  const minResidualAh = n > 0 ? Math.min(...vals) : 0;
  const maxResidualAh = n > 0 ? Math.max(...vals) : 0;

  // Error by cycle range (Early vs Late held-out test half)
  let earlyTestMaeAh: number | null = null;
  let lateTestMaeAh: number | null = null;
  let earlyTestRmseAh: number | null = null;
  let lateTestRmseAh: number | null = null;

  if (n >= 4) {
    const sorted = [...residuals].sort((a, b) => a.cycle - b.cycle);
    const mid = Math.floor(n / 2);
    const early = sorted.slice(0, mid);
    const late = sorted.slice(mid);
    earlyTestMaeAh = calculateMae(early.map((r) => r.actualAh), early.map((r) => r.predictedAh));
    lateTestMaeAh = calculateMae(late.map((r) => r.actualAh), late.map((r) => r.predictedAh));
    earlyTestRmseAh = calculateRmse(early.map((r) => r.actualAh), early.map((r) => r.predictedAh));
    lateTestRmseAh = calculateRmse(late.map((r) => r.actualAh), late.map((r) => r.predictedAh));
  }

  // Residual histogram (5 bins)
  const histogramBins: Array<{ rangeLabel: string; count: number }> = [];
  if (n > 0) {
    const span = maxResidualAh - minResidualAh;
    if (span < 1e-9) {
      histogramBins.push({ rangeLabel: `${minResidualAh.toFixed(4)}`, count: n });
    } else {
      const binCount = 5;
      const step = span / binCount;
      for (let b = 0; b < binCount; b += 1) {
        const lo = minResidualAh + b * step;
        const hi = b === binCount - 1 ? maxResidualAh + 1e-9 : minResidualAh + (b + 1) * step;
        const count = vals.filter((v) => v >= lo && v < hi).length;
        histogramBins.push({ rangeLabel: `${lo.toFixed(3)}..${(lo + step).toFixed(3)}`, count });
      }
    }
  }

  return {
    modelLabel: result.modelLabel,
    testSampleCount: n,
    meanResidualBiasAh,
    residualStdDevAh,
    minResidualAh,
    maxResidualAh,
    earlyTestMaeAh,
    lateTestMaeAh,
    earlyTestRmseAh,
    lateTestRmseAh,
    residuals,
    histogramBins,
  };
}
