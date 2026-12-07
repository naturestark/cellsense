import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownToLine,
  Atom,
  Download,
  Plus,
  Printer,
  RefreshCw,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ColumnMapping, ParsedDataset } from '../types/dataset';
import type {
  ManagedLoadItem,
  OptimisationBatteryConfig,
  OptimisationConstraints,
} from '../types/energyOptimisation';
import {
  DEFAULT_MANAGED_LOADS,
  DEFAULT_OPT_BATTERY_CONFIGS,
  DEFAULT_OPT_CONSTRAINTS,
} from '../types/energyOptimisation';
import type { SimChemistry } from '../types/simulation';
import { SIM_CHEMISTRY_LABELS } from '../types/simulation';
import { analyzeBatteryDegradation, extractBatteryIds } from '../services/degradationService';
import {
  buildAndEvaluateOptimisationSuite,
  evaluateOptimisationScenario,
} from '../services/optimisation/optimisationEngine';
import { generateEngineeringRecommendations } from '../services/optimisation/recommendationEngine';
import {
  buildBatteryConfigsCsv,
  buildLoadDistributionCsv,
  buildScenarioComparisonCsv,
} from '../services/optimisation/optimisationExportService';
import { SectionHeader } from '../components/common/SectionHeader';
import { StatusBadge } from '../components/common/StatusBadge';

interface EnergyOptimisationLabPageProps {
  dataset?: ParsedDataset | null;
  mapping?: ColumnMapping;
}

function downloadCsv(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const EnergyOptimisationLabPage: React.FC<EnergyOptimisationLabPageProps> = ({
  dataset = null,
  mapping,
}) => {
  const [configs, setConfigs] = useState<OptimisationBatteryConfig[]>(DEFAULT_OPT_BATTERY_CONFIGS);
  const [loads, setLoads] = useState<ManagedLoadItem[]>(DEFAULT_MANAGED_LOADS);
  const [constraints, setConstraints] = useState<OptimisationConstraints>(DEFAULT_OPT_CONSTRAINTS);
  const [transferredSohNote, setTransferredSohNote] = useState<string | null>(null);

  const baselineConfig = configs[0];
  const customConfigs = configs.slice(1);

  const suite = useMemo(
    () => buildAndEvaluateOptimisationSuite(baselineConfig, customConfigs, loads, constraints),
    [baselineConfig, customConfigs, loads, constraints]
  );

  const baselineEval = suite.scenarios[0];
  const reducedEval = suite.scenarios[1];

  const recommendations = useMemo(
    () => generateEngineeringRecommendations(baselineEval, reducedEval, loads, constraints),
    [baselineEval, reducedEval, loads, constraints]
  );

  // Optional explicit measured SOH transfer from Task 003 (never auto-applied; never predicted SOH)
  const researchSohOffer = useMemo(() => {
    if (!dataset || !mapping || !mapping.cycleNumber || !mapping.dischargeCapacity) return null;
    const { batteryIds } = extractBatteryIds(dataset, mapping);
    if (batteryIds.length === 0) return null;
    const deg = analyzeBatteryDegradation(dataset, mapping, {
      selectedBatteryId: batteryIds[0],
      referenceMode: 'first-valid-measured',
      userNominalCapacityAh: null,
      cycleRangeMin: null,
      cycleRangeMax: null,
    });
    if (deg.latestSohPercent === null) return null;
    return {
      batteryId: deg.batteryId,
      soh: Number(Math.min(100, Math.max(1, deg.latestSohPercent)).toFixed(1)),
    };
  }, [dataset, mapping]);

  const updateConfig = (id: string, patch: Partial<OptimisationBatteryConfig>) => {
    setConfigs((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  const addConfig = () => {
    const nextIdx = configs.length + 1;
    setConfigs((prev) => [
      ...prev,
      {
        ...baselineConfig,
        id: `cfg-${Date.now()}`,
        name: `Custom Config #${nextIdx}`,
      },
    ]);
  };

  const removeConfig = (id: string) => {
    if (configs.length <= 1) return;
    setConfigs((prev) => prev.filter((c) => c.id !== id));
  };

  // Sensitivity curves for Runtime Analysis charts
  const sohCurve = useMemo(
    () =>
      [100, 90, 80, 70, 60].map((soh) => {
        const ev = evaluateOptimisationScenario('s', 'S', 'S', '', { ...baselineConfig, sohPercent: soh }, baselineEval.totalLoadKw, constraints);
        return { soh: `${soh}%`, runtimeMin: Number((ev.estimatedRuntimeMinutes ?? 0).toFixed(1)) };
      }),
    [baselineConfig, baselineEval.totalLoadKw, constraints]
  );

  const effCurve = useMemo(
    () =>
      [85, 88, 91, 94, 97].map((eff) => {
        const ev = evaluateOptimisationScenario('e', 'E', 'E', '', { ...baselineConfig, upsEfficiencyPercent: eff }, baselineEval.totalLoadKw, constraints);
        return { eff: `${eff}%`, runtimeMin: Number((ev.estimatedRuntimeMinutes ?? 0).toFixed(1)) };
      }),
    [baselineConfig, baselineEval.totalLoadKw, constraints]
  );

  const capCurve = useMemo(
    () =>
      [0.5, 0.75, 1.0, 1.25, 1.5].map((mult) => {
        const packs = Math.max(1, Math.round(baselineConfig.packCount * mult));
        const ev = evaluateOptimisationScenario('c', 'C', 'C', '', { ...baselineConfig, packCount: packs }, baselineEval.totalLoadKw, constraints);
        return {
          nomKwh: `${ev.totalNominalEnergyKwh.toFixed(0)} kWh`,
          runtimeMin: Number((ev.estimatedRuntimeMinutes ?? 0).toFixed(1)),
        };
      }),
    [baselineConfig, baselineEval.totalLoadKw, constraints]
  );

  const scenarioBarData = suite.scenarios.map((s) => ({
    code: s.code,
    runtimeMin: Number((s.estimatedRuntimeMinutes ?? 0).toFixed(1)),
    usableKwh: Number(s.usableAcEnergyKwh.toFixed(1)),
    consumedTargetKwh: Number(((constraints.targetRuntimeMinutes / 60) * s.totalLoadKw).toFixed(1)),
  }));

  const loadBarData = loads.map((l) => ({
    name: l.label.split(' ')[0],
    kW: l.enabled ? l.kw : 0,
  }));

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Data Centre Energy Optimisation Lab"
        subtitle="Compare battery configurations, manage non-critical data-centre loads, evaluate Scenarios A–F, and generate explainable engineering recommendations."
        origin="simulated"
        originLabel="Educational Engineering Simulation"
        rightSlot={
          <div className="no-print flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setConfigs(DEFAULT_OPT_BATTERY_CONFIGS);
                setLoads(DEFAULT_MANAGED_LOADS);
                setConstraints(DEFAULT_OPT_CONSTRAINTS);
                setTransferredSohNote(null);
              }}
              className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Reset
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Printer className="h-3.5 w-3.5" /> Print Analysis
            </button>
            <button
              type="button"
              onClick={() => downloadCsv('cellsense_optimisation_scenarios.csv', buildScenarioComparisonCsv(suite.scenarios))}
              className="inline-flex items-center gap-1 rounded bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800"
            >
              <Download className="h-3.5 w-3.5" /> Scenarios CSV
            </button>
          </div>
        }
      />

      {/* Permanent Simulation Banner */}
      <div className="flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-950">
        <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700" />
        <span>SIMULATION MODE — Educational engineering simulation only. Not a certified data-centre design or UPS sizing tool.</span>
      </div>

      {/* Optional Explicit Measured SOH Transfer */}
      {researchSohOffer && (
        <div className="flex flex-col gap-2 rounded-lg border border-blue-200 bg-blue-50/70 p-4 text-xs text-blue-950 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold">Measured Research SOH Available (Explicit Confirmation Required)</p>
            <p>Battery <span className="font-mono font-semibold">{researchSohOffer.batteryId}</span> measured SOH: <span className="font-mono font-semibold">{researchSohOffer.soh}%</span>. Predicted ML SOH is never auto-transferred as measured SOH.</p>
          </div>
          <button
            type="button"
            onClick={() => {
              updateConfig(baselineConfig.id, { sohPercent: researchSohOffer.soh });
              setTransferredSohNote(`Confirmed transfer of measured SOH (${researchSohOffer.soh}%) from ${researchSohOffer.batteryId}.`);
            }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800"
          >
            <ArrowDownToLine className="h-3.5 w-3.5" /> Confirm &amp; Apply Measured SOH
          </button>
        </div>
      )}
      {transferredSohNote && <p className="text-xs font-medium text-emerald-800">{transferredSohNote}</p>}

      {/* 1. Overview KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7 text-xs">
        <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm"><p className="text-[10px] uppercase text-slate-500">Nominal Energy</p><p className="mt-1 font-mono text-base font-semibold">{baselineEval.totalNominalEnergyKwh.toFixed(1)} kWh</p></div>
        <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm"><p className="text-[10px] uppercase text-slate-500">Usable AC Energy</p><p className="mt-1 font-mono text-base font-semibold text-blue-800">{baselineEval.usableAcEnergyKwh.toFixed(1)} kWh</p></div>
        <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm"><p className="text-[10px] uppercase text-slate-500">Current Load</p><p className="mt-1 font-mono text-base font-semibold">{baselineEval.totalLoadKw.toFixed(1)} kW</p></div>
        <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-3 shadow-sm"><p className="text-[10px] uppercase text-blue-900">Est. Runtime</p><p className="mt-1 font-mono text-base font-bold">{baselineEval.estimatedRuntimeMinutes !== null ? `${baselineEval.estimatedRuntimeMinutes.toFixed(1)} min` : 'N/A'}</p></div>
        <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm"><p className="text-[10px] uppercase text-slate-500">UPS Load %</p><p className="mt-1 font-mono text-base font-semibold">{baselineEval.upsLoadPercent !== null ? `${baselineEval.upsLoadPercent.toFixed(1)}%` : 'N/A'}</p></div>
        <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm"><p className="text-[10px] uppercase text-slate-500">Scenarios Tested</p><p className="mt-1 font-mono text-base font-semibold">{suite.scenarios.length}</p></div>
        <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm"><p className="text-[10px] uppercase text-slate-500">Meeting Target</p><p className="mt-1 font-mono text-base font-semibold text-emerald-700">{suite.scenariosMeetingTargetCount} / {suite.scenarios.length}</p></div>
      </div>

      {/* Optimisation Target Constraints */}
      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 text-xs">
          <div>
            <label className="font-medium text-slate-700">Target Runtime (min)</label>
            <input type="number" min={1} value={constraints.targetRuntimeMinutes} onChange={(e) => setConstraints((p) => ({ ...p, targetRuntimeMinutes: Math.max(1, Number(e.target.value) || 1) }))} className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-mono" />
          </div>
          <div>
            <label className="font-medium text-slate-700">Required Reserve (%)</label>
            <input type="number" min={0} max={90} value={constraints.requiredReservePercent} onChange={(e) => setConstraints((p) => ({ ...p, requiredReservePercent: Math.max(0, Number(e.target.value) || 0) }))} className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-mono" />
          </div>
          <div>
            <label className="font-medium text-slate-700">Non-Critical Reduction (%)</label>
            <input type="number" min={0} max={100} value={constraints.nonCriticalReductionPct} onChange={(e) => setConstraints((p) => ({ ...p, nonCriticalReductionPct: Math.min(100, Math.max(0, Number(e.target.value) || 0)) }))} className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-mono" />
          </div>
          <div>
            <label className="font-medium text-slate-700">Scenario D UPS Eff (%)</label>
            <input type="number" min={50} max={99} value={constraints.improvedUpsEfficiencyPct} onChange={(e) => setConstraints((p) => ({ ...p, improvedUpsEfficiencyPct: Math.min(99, Math.max(50, Number(e.target.value) || 95)) }))} className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-mono" />
          </div>
          <div>
            <label className="font-medium text-slate-700">Scenario E Degraded SOH (%)</label>
            <input type="number" min={20} max={95} value={constraints.degradedSohPct} onChange={(e) => setConstraints((p) => ({ ...p, degradedSohPct: Math.min(95, Math.max(20, Number(e.target.value) || 75)) }))} className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-mono" />
          </div>
        </div>
      </section>

      {/* 2. Battery Configuration Builder & 3. Data Centre Load Manager */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
            <h2 className="text-sm font-semibold text-slate-900">2. Battery Configuration Builder</h2>
            <div className="flex gap-2">
              <button type="button" onClick={() => downloadCsv('cellsense_battery_configs.csv', buildBatteryConfigsCsv(configs))} className="rounded border border-slate-300 px-2 py-1 text-[11px] hover:bg-slate-50">Export CSV</button>
              <button type="button" onClick={addConfig} className="inline-flex items-center gap-1 rounded bg-blue-700 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-blue-800"><Plus className="h-3 w-3" /> Add Config</button>
            </div>
          </div>

          <div className="space-y-3 max-h-96 overflow-auto pr-1">
            {configs.map((cfg, idx) => (
              <div key={cfg.id} className="rounded-md border border-slate-200 bg-slate-50 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <input type="text" value={cfg.name} onChange={(e) => updateConfig(cfg.id, { name: e.target.value })} className="w-full rounded border border-slate-300 bg-white px-2 py-1 font-semibold text-slate-900" />
                  <span className="shrink-0 rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-semibold text-blue-900">{idx === 0 ? 'Baseline' : `Custom ${idx}`}</span>
                  {idx > 0 && (
                    <button type="button" onClick={() => removeConfig(cfg.id)} aria-label="Remove configuration" className="text-red-700 hover:text-red-900"><Trash2 className="h-3.5 w-3.5" /></button>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  <div>
                    <label className="text-[10px] text-slate-500">Chemistry</label>
                    <select value={cfg.chemistry} onChange={(e) => updateConfig(cfg.id, { chemistry: e.target.value as SimChemistry })} className="w-full rounded border border-slate-300 bg-white px-1 py-1 text-[11px]">
                      {(Object.keys(SIM_CHEMISTRY_LABELS) as SimChemistry[]).map((k) => <option key={k} value={k}>{k}</option>)}
                    </select>
                  </div>
                  <div><label className="text-[10px] text-slate-500">Packs</label><input type="number" min={1} value={cfg.packCount} onChange={(e) => updateConfig(cfg.id, { packCount: Number(e.target.value) })} className="w-full rounded border border-slate-300 bg-white px-1.5 py-1 font-mono" /></div>
                  <div><label className="text-[10px] text-slate-500">kWh/Pack</label><input type="number" step={0.1} value={cfg.nominalEnergyPerPackKwh} onChange={(e) => updateConfig(cfg.id, { nominalEnergyPerPackKwh: Number(e.target.value) })} className="w-full rounded border border-slate-300 bg-white px-1.5 py-1 font-mono" /></div>
                  <div><label className="text-[10px] text-slate-500">SOC %</label><input type="number" min={0} max={100} value={cfg.socPercent} onChange={(e) => updateConfig(cfg.id, { socPercent: Number(e.target.value) })} className="w-full rounded border border-slate-300 bg-white px-1.5 py-1 font-mono" /></div>
                  <div><label className="text-[10px] text-slate-500">SOH %</label><input type="number" min={1} max={100} value={cfg.sohPercent} onChange={(e) => updateConfig(cfg.id, { sohPercent: Number(e.target.value) })} className="w-full rounded border border-slate-300 bg-white px-1.5 py-1 font-mono" /></div>
                  <div><label className="text-[10px] text-slate-500">Min SOC %</label><input type="number" min={0} max={100} value={cfg.minSocPercent} onChange={(e) => updateConfig(cfg.id, { minSocPercent: Number(e.target.value) })} className="w-full rounded border border-slate-300 bg-white px-1.5 py-1 font-mono" /></div>
                  <div><label className="text-[10px] text-slate-500">UPS Eff %</label><input type="number" min={1} max={100} value={cfg.upsEfficiencyPercent} onChange={(e) => updateConfig(cfg.id, { upsEfficiencyPercent: Number(e.target.value) })} className="w-full rounded border border-slate-300 bg-white px-1.5 py-1 font-mono" /></div>
                  <div><label className="text-[10px] text-slate-500">UPS kW / Res %</label><div className="flex gap-1"><input type="number" min={1} value={cfg.upsRatedPowerKw} onChange={(e) => updateConfig(cfg.id, { upsRatedPowerKw: Number(e.target.value) })} className="w-1/2 rounded border border-slate-300 bg-white px-1 py-1 font-mono" /><input type="number" min={0} max={99} value={cfg.reserveEnergyPercent} onChange={(e) => updateConfig(cfg.id, { reserveEnergyPercent: Number(e.target.value) })} className="w-1/2 rounded border border-slate-300 bg-white px-1 py-1 font-mono" /></div></div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
            <h2 className="text-sm font-semibold text-slate-900">3. Data Centre Load Manager</h2>
            <div className="flex items-center gap-2">
              <span className="font-mono font-semibold text-blue-900">Total: {baselineEval.totalLoadKw.toFixed(1)} kW</span>
              <button type="button" onClick={() => downloadCsv('cellsense_load_distribution.csv', buildLoadDistributionCsv(loads))} className="rounded border border-slate-300 px-2 py-1 text-[11px] hover:bg-slate-50">Export CSV</button>
            </div>
          </div>

          <div className="space-y-2">
            {loads.map((item) => (
              <div key={item.key} className="flex flex-wrap items-center justify-between gap-2 rounded border border-slate-200 bg-slate-50 px-3 py-2">
                <label className="flex items-center gap-2 font-medium text-slate-800">
                  <input type="checkbox" checked={item.enabled} onChange={() => setLoads((p) => p.map((l) => l.key === item.key ? { ...l, enabled: !l.enabled } : l))} className="accent-blue-700" />
                  {item.label}
                </label>
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1 text-[11px] text-slate-600">
                    <input type="checkbox" checked={item.isNonCritical} onChange={() => setLoads((p) => p.map((l) => l.key === item.key ? { ...l, isNonCritical: !l.isNonCritical } : l))} className="accent-cyan-600" />
                    Non-critical
                  </label>
                  <input type="number" min={0} step={0.5} value={item.kw} onChange={(e) => setLoads((p) => p.map((l) => l.key === item.key ? { ...l, kw: Math.max(0, Number(e.target.value) || 0) } : l))} className="w-20 rounded border border-slate-300 bg-white px-2 py-1 text-right font-mono" />
                  <span className="text-slate-500">kW</span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-start gap-2 rounded border border-amber-200 bg-amber-50 p-2.5 text-[11px] text-amber-950">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
            <span>Reducing cooling or critical infrastructure loads can jeopardize equipment thermal safety. Only mark genuinely non-critical loads for Scenario B load reduction.</span>
          </div>
        </section>
      </div>

      {/* 4. Scenario Comparison Table & 7. Optimisation Results */}
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">4. Scenarios A–F &amp; Optimisation Results (Deterministic Rule-Based Engine)</h2>
            <p className="text-xs text-slate-500">Highest estimated runtime does not automatically mean safest or lowest cost.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3 text-xs">
          <div className="rounded border border-blue-200 bg-blue-50/50 p-3">
            <p className="text-[10px] font-semibold uppercase text-blue-900">Best Meeting All Constraints</p>
            <p className="mt-1 font-semibold text-slate-900">
              {suite.bestMeetingAllConstraints
                ? `${suite.bestMeetingAllConstraints.code}: ${suite.bestMeetingAllConstraints.name} (${suite.bestMeetingAllConstraints.estimatedRuntimeMinutes?.toFixed(1)} min)`
                : 'None of the tested scenarios meets all specified conditions.'}
            </p>
          </div>
          <div className="rounded border border-slate-200 bg-slate-50 p-3">
            <p className="text-[10px] font-semibold uppercase text-slate-500">Highest Estimated Runtime</p>
            <p className="mt-1 font-semibold text-slate-900">
              {suite.highestRuntimeScenario
                ? `${suite.highestRuntimeScenario.code}: ${suite.highestRuntimeScenario.estimatedRuntimeMinutes?.toFixed(1)} min`
                : 'Not available'}
            </p>
          </div>
          <div className="rounded border border-slate-200 bg-slate-50 p-3">
            <p className="text-[10px] font-semibold uppercase text-slate-500">Lowest Connected Load</p>
            <p className="mt-1 font-semibold text-slate-900">
              {suite.lowestLoadScenario
                ? `${suite.lowestLoadScenario.code}: ${suite.lowestLoadScenario.totalLoadKw.toFixed(1)} kW`
                : 'Not available'}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto rounded border border-slate-200">
          <table className="w-full min-w-[780px] text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-600">
              <tr>
                <th className="px-3 py-2">Scenario</th>
                <th className="px-2 py-2 text-right">Nom kWh</th>
                <th className="px-2 py-2 text-right">Usable AC</th>
                <th className="px-2 py-2 text-right">Load kW</th>
                <th className="px-2 py-2 text-right">UPS %</th>
                <th className="px-2 py-2 text-right">Est. Runtime</th>
                <th className="px-2 py-2 text-right">Req. Nom kWh</th>
                <th className="px-2 py-2">Constraints</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {suite.scenarios.map((s) => (
                <tr key={s.id} className={s.meetsAllConstraints ? 'bg-emerald-50/40' : ''}>
                  <td className="px-3 py-2"><p className="font-semibold text-slate-900">{s.code}: {s.name}</p><p className="text-[10px] text-slate-500">{s.description}</p></td>
                  <td className="px-2 py-2 text-right font-mono">{s.totalNominalEnergyKwh.toFixed(1)}</td>
                  <td className="px-2 py-2 text-right font-mono">{s.usableAcEnergyKwh.toFixed(1)}</td>
                  <td className="px-2 py-2 text-right font-mono">{s.totalLoadKw.toFixed(1)}</td>
                  <td className="px-2 py-2 text-right font-mono">{s.upsLoadPercent !== null ? `${s.upsLoadPercent.toFixed(1)}%` : 'N/A'}</td>
                  <td className="px-2 py-2 text-right font-mono font-semibold text-blue-800">{s.estimatedRuntimeMinutes !== null ? `${s.estimatedRuntimeMinutes.toFixed(1)} min` : 'N/A'}</td>
                  <td className="px-2 py-2 text-right font-mono">{s.requiredNominalEnergyKwh !== null ? s.requiredNominalEnergyKwh.toFixed(1) : 'N/A'}</td>
                  <td className="px-2 py-2">
                    <StatusBadge
                      status={s.meetsAllConstraints ? 'normal' : !s.meetsUpsConstraint ? 'critical' : 'warning'}
                      label={s.meetsAllConstraints ? 'Meets All' : !s.meetsUpsConstraint ? 'UPS Fail' : !s.meetsReserveConstraint ? 'Reserve Fail' : 'Below Target'}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 5. Runtime Analysis & 6. UPS Capacity Charts */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="mb-2 text-xs font-semibold text-slate-900">Runtime Comparison Across Scenarios (min)</h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scenarioBarData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="code" tick={{ fontSize: 10 }} /><YAxis tick={{ fontSize: 11 }} /><Tooltip /><Bar dataKey="runtimeMin" name="Est. Runtime (min)" fill="#2563eb" radius={[4, 4, 0, 0]} /></BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="mb-2 text-xs font-semibold text-slate-900">Usable AC Energy vs. Target-Duration Energy Demand (kWh)</h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scenarioBarData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="code" tick={{ fontSize: 10 }} /><YAxis tick={{ fontSize: 11 }} /><Tooltip /><Legend wrapperStyle={{ fontSize: '11px' }} /><Bar dataKey="usableKwh" name="Usable AC (kWh)" fill="#0891b2" /><Bar dataKey="consumedTargetKwh" name="Target Demand (kWh)" fill="#d97706" /></BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="mb-2 text-xs font-semibold text-slate-900">Battery Capacity vs. Estimated Runtime (min)</h3>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={capCurve}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="nomKwh" tick={{ fontSize: 10 }} /><YAxis tick={{ fontSize: 11 }} /><Tooltip /><Line type="monotone" dataKey="runtimeMin" name="Runtime (min)" stroke="#2563eb" strokeWidth={2} /></LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="mb-2 text-xs font-semibold text-slate-900">SOH (%) &amp; UPS Efficiency (%) Impact on Runtime (min)</h3>
          <div className="grid grid-cols-2 gap-2 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sohCurve}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="soh" tick={{ fontSize: 10 }} /><YAxis tick={{ fontSize: 10 }} /><Tooltip /><Line type="monotone" dataKey="runtimeMin" name="SOH Runtime" stroke="#dc2626" strokeWidth={2} /></LineChart>
            </ResponsiveContainer>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={effCurve}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="eff" tick={{ fontSize: 10 }} /><YAxis tick={{ fontSize: 10 }} /><Tooltip /><Line type="monotone" dataKey="runtimeMin" name="Eff Runtime" stroke="#059669" strokeWidth={2} /></LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm lg:col-span-2">
          <h3 className="mb-2 text-xs font-semibold text-slate-900">Enabled Load Distribution by Category (kW)</h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={loadBarData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} /><Tooltip /><Bar dataKey="kW" fill="#0891b2" radius={[4, 4, 0, 0]} /></BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 8. Engineering Recommendations */}
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">8. Explainable Engineering Recommendations (Rule-Based)</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 text-xs">
          {recommendations.map((rec) => (
            <div key={rec.id} className={`rounded border p-3.5 ${rec.severity === 'critical' ? 'border-red-200 bg-red-50/60' : rec.severity === 'warning' ? 'border-amber-200 bg-amber-50/60' : 'border-emerald-200 bg-emerald-50/50'}`}>
              <p className="font-semibold text-slate-900">{rec.detected}</p>
              <p className="mt-1 text-slate-700"><strong>Inputs:</strong> {rec.causingInputs}</p>
              <p className="mt-0.5 font-mono text-[11px] text-blue-900"><strong>Rule:</strong> {rec.formulaOrRule}</p>
              <p className="mt-1 text-slate-700"><strong>Calculated Effect:</strong> {rec.calculatedEffect}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Educational Explanation */}
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-2 text-xs leading-relaxed text-slate-600">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900"><Atom className="h-4 w-4 text-blue-700" /> Applied Chemistry &amp; IT Backup Power Foundations</div>
        <p><strong>kW vs. kWh:</strong> Kilowatts (kW) measure instantaneous electrical power drawn by servers and cooling, whereas kilowatt-hours (kWh) measure total stored energy available over time. <strong>SOH, Temperature &amp; Efficiency:</strong> Electrochemical ageing reduces usable kWh, inverter conversion incurs heat losses, and simplified constant-load equations omit Peukert C-rate effects, voltage cutoffs, and manufacturer discharge curves.</p>
      </section>
    </div>
  );
};
