import React, { useState } from 'react';
import { Layers, Plus, Trash2 } from 'lucide-react';
import type { SavedSimulationScenario, SimulationConfig } from '../../types/simulation';
import {
  buildHypotheticalPackComparisons,
  buildQuickScenarios,
} from '../../services/simulation/scenarioService';

interface ScenarioComparisonProps {
  config: SimulationConfig;
  savedScenarios: SavedSimulationScenario[];
  onSaveScenario: (name: string) => void;
  onDeleteScenario: (id: string) => void;
}

export const ScenarioComparison: React.FC<ScenarioComparisonProps> = ({
  config,
  savedScenarios,
  onSaveScenario,
  onDeleteScenario,
}) => {
  const [scenarioName, setScenarioName] = useState('');
  const quickScenarios = buildQuickScenarios(config);
  const allScenarios = [...quickScenarios, ...savedScenarios];
  const packComparisons = buildHypotheticalPackComparisons(config);

  const handleSave = () => {
    const clean = scenarioName.trim() || `Saved Scenario ${savedScenarios.length + 1}`;
    onSaveScenario(clean);
    setScenarioName('');
  };

  return (
    <div className="space-y-6">
      {/* Scenario Comparison */}
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Scenario Comparison (All Simulations)</h2>
            <p className="text-xs text-slate-500">Compare standard stress scenarios alongside custom configurations saved in this browser session.</p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={scenarioName}
              onChange={(e) => setScenarioName(e.target.value)}
              placeholder="Custom scenario name"
              className="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs"
            />
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-1 rounded-md bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800"
            >
              <Plus className="h-3.5 w-3.5" />
              Save Current
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-md border border-slate-200">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-600">
                <th className="px-3 py-2">Simulated Scenario</th>
                <th className="px-3 py-2 text-right">Packs</th>
                <th className="px-3 py-2 text-right">SOH (%)</th>
                <th className="px-3 py-2 text-right">Usable AC (kWh)</th>
                <th className="px-3 py-2 text-right">Total Load (kW)</th>
                <th className="px-3 py-2 text-right">Est. Runtime</th>
                <th className="px-3 py-2">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {allScenarios.map((sc) => {
                const isCustom = !sc.id.startsWith('sc-');
                return (
                  <tr key={sc.id} className="hover:bg-slate-50/70">
                    <td className="px-3 py-2">
                      <p className="font-semibold text-slate-900">{sc.name}</p>
                      <p className="text-[11px] text-slate-500">{sc.note}</p>
                    </td>
                    <td className="px-3 py-2 text-right font-mono">{sc.config.battery.packCount}</td>
                    <td className="px-3 py-2 text-right font-mono">{sc.config.battery.sohPercent}%</td>
                    <td className="px-3 py-2 text-right font-mono">{sc.result.usableAcEnergyKwh.toFixed(2)}</td>
                    <td className="px-3 py-2 text-right font-mono">{sc.result.totalLoadKw.toFixed(1)}</td>
                    <td className="px-3 py-2 text-right font-mono font-semibold text-blue-800">
                      {sc.result.runtimeMinutes !== null ? `${sc.result.runtimeMinutes.toFixed(1)} min` : 'N/A'}
                    </td>
                    <td className="px-3 py-2">
                      {isCustom ? (
                        <button
                          type="button"
                          onClick={() => onDeleteScenario(sc.id)}
                          aria-label={`Remove ${sc.name}`}
                          className="text-red-700 hover:text-red-900"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400">Preset</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Hypothetical Battery Pack Comparison */}
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-3">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-blue-700" />
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Hypothetical Battery Pack Comparison</h2>
            <p className="text-xs text-slate-500">
              No single chemistry is universally superior; real performance depends on cell design, temperature, discharge rate, operating conditions, and manufacturer specifications.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto rounded-md border border-slate-200">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-600">
                <th className="px-3 py-2">Chemistry Configuration</th>
                <th className="px-3 py-2 text-right">Packs</th>
                <th className="px-3 py-2 text-right">Nominal (kWh)</th>
                <th className="px-3 py-2 text-right">SOH (%)</th>
                <th className="px-3 py-2 text-right">Avail. DC (kWh)</th>
                <th className="px-3 py-2 text-right">Load (kW)</th>
                <th className="px-3 py-2 text-right">Est. Runtime</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {packComparisons.map((p) => (
                <tr key={p.id} className={p.id === 'cmp-current' ? 'bg-blue-50/50' : ''}>
                  <td className="px-3 py-2 font-medium text-slate-900">{p.chemistryLabel}</td>
                  <td className="px-3 py-2 text-right font-mono">{p.packCount}</td>
                  <td className="px-3 py-2 text-right font-mono">{p.totalNominalEnergyKwh.toFixed(2)}</td>
                  <td className="px-3 py-2 text-right font-mono">{p.sohPercent}%</td>
                  <td className="px-3 py-2 text-right font-mono">{p.availableDcEnergyKwh.toFixed(2)}</td>
                  <td className="px-3 py-2 text-right font-mono">{p.totalLoadKw.toFixed(1)}</td>
                  <td className="px-3 py-2 text-right font-mono font-semibold text-blue-800">
                    {p.runtimeMinutes !== null ? `${p.runtimeMinutes.toFixed(1)} min` : 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
