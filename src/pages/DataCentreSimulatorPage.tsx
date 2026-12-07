import React, { useMemo, useState } from 'react';
import { ArrowDownToLine, RefreshCw, ShieldAlert } from 'lucide-react';
import type { ColumnMapping, ParsedDataset } from '../types/dataset';
import type {
  ResearchTransferMetadata,
  SavedSimulationScenario,
  SimulationConfig,
} from '../types/simulation';
import { DEFAULT_SIMULATION_CONFIG } from '../types/simulation';
import { analyzeBatteryDegradation, extractBatteryIds } from '../services/degradationService';
import { runUpsSimulation } from '../services/simulation/runtimeCalculator';
import { SectionHeader } from '../components/common/SectionHeader';
import { BatteryConfiguration } from '../components/simulation/BatteryConfiguration';
import { UpsConfiguration } from '../components/simulation/UpsConfiguration';
import { DataCentreLoad } from '../components/simulation/DataCentreLoad';
import { SimulationDashboard } from '../components/simulation/SimulationDashboard';
import { EnergyBreakdown } from '../components/simulation/EnergyBreakdown';
import { LoadDistribution } from '../components/simulation/LoadDistribution';
import { ScenarioComparison } from '../components/simulation/ScenarioComparison';
import { SimulationLimitations } from '../components/simulation/SimulationLimitations';

interface DataCentreSimulatorPageProps {
  dataset?: ParsedDataset | null;
  mapping?: ColumnMapping;
  config?: SimulationConfig;
  onConfigChange?: (next: SimulationConfig) => void;
}

export const DataCentreSimulatorPage: React.FC<DataCentreSimulatorPageProps> = ({
  dataset = null,
  mapping,
  config: controlledConfig,
  onConfigChange,
}) => {
  const [localConfig, setLocalConfig] = useState<SimulationConfig>(DEFAULT_SIMULATION_CONFIG);
  const config = controlledConfig ?? localConfig;
  const setConfig = (updater: SimulationConfig | ((prev: SimulationConfig) => SimulationConfig)) => {
    const next = typeof updater === 'function' ? updater(config) : updater;
    if (onConfigChange) onConfigChange(next);
    else setLocalConfig(next);
  };
  const [savedScenarios, setSavedScenarios] = useState<SavedSimulationScenario[]>([]);

  const result = useMemo(() => runUpsSimulation(config), [config]);

  // Optional research transfer summary from Task 003 (never auto-applied!)
  const availableResearchTransfer = useMemo<ResearchTransferMetadata | null>(() => {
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
      latestMeasuredCapacityAh: deg.latestMeasuredCapacityAh,
      referenceCapacityAh: deg.referenceCapacityAh,
      calculatedSohPercent: Number(Math.min(100, Math.max(0, deg.latestSohPercent)).toFixed(1)),
    };
  }, [dataset, mapping]);

  const handleConfirmTransfer = () => {
    if (!availableResearchTransfer) return;
    setConfig((prev) => ({
      ...prev,
      battery: {
        ...prev.battery,
        sohPercent: availableResearchTransfer.calculatedSohPercent,
      },
      inputOrigin: 'research-transferred',
      researchTransferMeta: availableResearchTransfer,
    }));
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Data Centre UPS & Battery Pack Simulator"
        subtitle="Configure hypothetical backup battery packs, UPS conversion efficiency, and data-centre loads to calculate constant-load backup runtime scenarios."
        origin="simulated"
        originLabel="Mathematical Educational Simulation"
        rightSlot={
          <button
            type="button"
            onClick={() => setConfig(DEFAULT_SIMULATION_CONFIG)}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Reset Defaults
          </button>
        }
      />

      {/* Permanent Simulation Mode Banner */}
      <div className="flex items-center gap-2.5 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-950">
        <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700" />
        <span>SIMULATION MODE — No live UPS or battery hardware is connected.</span>
      </div>

      {/* Optional Explicit Research Transfer Banner (Requires User Confirmation) */}
      {availableResearchTransfer && (
        <div className="flex flex-col gap-3 rounded-lg border border-blue-200 bg-blue-50/70 p-4 text-xs text-blue-950 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold">Research Dataset SOH Available for Optional Transfer</p>
            <p className="mt-0.5 text-blue-900">
              Battery <strong className="font-mono">{availableResearchTransfer.batteryId}</strong> · Calculated SOH:{' '}
              <strong className="font-mono">{availableResearchTransfer.calculatedSohPercent}%</strong> · Latest Capacity:{' '}
              <span className="font-mono">{availableResearchTransfer.latestMeasuredCapacityAh?.toFixed(3) ?? 'N/A'} Ah</span> (Ref:{' '}
              <span className="font-mono">{availableResearchTransfer.referenceCapacityAh?.toFixed(3) ?? 'N/A'} Ah</span>). Not applied automatically.
            </p>
          </div>
          <button
            type="button"
            onClick={handleConfirmTransfer}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-blue-700 px-3 py-2 text-xs font-medium text-white hover:bg-blue-800"
          >
            <ArrowDownToLine className="h-3.5 w-3.5" />
            Confirm &amp; Apply Research SOH
          </button>
        </div>
      )}

      {/* Live Monitoring-Style Dashboard */}
      <SimulationDashboard config={config} result={result} />

      {/* Configuration Panels */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <BatteryConfiguration
          battery={config.battery}
          errors={result.validation.fieldErrors}
          onChange={(battery) => setConfig((prev) => ({ ...prev, battery, inputOrigin: 'manual', researchTransferMeta: null }))}
        />
        <div className="space-y-6">
          <UpsConfiguration
            ups={config.ups}
            errors={result.validation.fieldErrors}
            onChange={(ups) => setConfig((prev) => ({ ...prev, ups, inputOrigin: 'manual' }))}
          />
          <EnergyBreakdown result={result} />
        </div>
      </div>

      <DataCentreLoad
        load={config.load}
        errors={result.validation.fieldErrors}
        onChange={(load) => setConfig((prev) => ({ ...prev, load, inputOrigin: 'manual' }))}
        onApplyPreset={(preset) =>
          setConfig((prev) => ({
            ...prev,
            load: { ...preset.load },
            ups: { ...prev.ups, ratedOutputPowerKw: preset.recommendedUpsKw },
            inputOrigin: 'illustrative-default',
          }))
        }
      />

      {/* Charts B, C, D */}
      <LoadDistribution config={config} />

      {/* Scenarios & Hypothetical Pack Comparisons */}
      <ScenarioComparison
        config={config}
        savedScenarios={savedScenarios}
        onSaveScenario={(name) =>
          setSavedScenarios((prev) => [
            ...prev,
            {
              id: `custom-${Date.now()}`,
              name,
              note: 'User-saved session scenario (Simulation).',
              config: structuredClone(config),
              result,
            },
          ])
        }
        onDeleteScenario={(id) => setSavedScenarios((prev) => prev.filter((s) => s.id !== id))}
      />

      {/* Scientific Explanation & Limitations */}
      <SimulationLimitations />
    </div>
  );
};
