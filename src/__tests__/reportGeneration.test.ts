import { describe, it, expect } from 'vitest';
import { buildReportSummaryCsv } from '../services/reportService';
import { createEmptyColumnMapping } from '../types/dataset';
import { DEFAULT_SIMULATION_CONFIG } from '../types/simulation';
import { runUpsSimulation } from '../services/simulation/runtimeCalculator';

describe('CellSense Task 006 — Research Report Generation', () => {
  it('outputs "No dataset uploaded" and "Not available" cleanly when no research data exists', () => {
    const simResult = runUpsSimulation(DEFAULT_SIMULATION_CONFIG);
    const csv = buildReportSummaryCsv({
      generatedAt: '2026-11-29 12:00',
      dataset: null,
      mapping: createEmptyColumnMapping(),
      validation: null,
      degradation: null,
      trainedModels: [],
      simulationConfig: DEFAULT_SIMULATION_CONFIG,
      simulationResult: simResult,
    });
    expect(csv).toContain('Dataset,Status,No dataset uploaded');
    expect(csv).toContain('Degradation,Status,Not available');
    expect(csv).toContain('Machine Learning,Status,Not available');
    expect(csv).toContain('Simulation,Estimated Backup Runtime (min)');
  });
});
