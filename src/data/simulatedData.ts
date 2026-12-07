import type {
  BatteryChemistry,
  DegradationPoint,
  ModelBenchmarkCard,
  SimulatedActivity,
  SimulatedAlert,
  SimulatedPackSummary,
  SimulatorInputs,
} from '../types/cellsense';

export const SIMULATED_PACKS: SimulatedPackSummary[] = [
  { id: 'SIM-UPS-A1', rack: 'Hall A · Rack 01', chemistry: 'LFP', sohPercent: 94.2, socPercent: 98, tempC: 24.5, status: 'normal' },
  { id: 'SIM-UPS-A2', rack: 'Hall A · Rack 02', chemistry: 'LFP', sohPercent: 91.8, socPercent: 97, tempC: 25.1, status: 'normal' },
  { id: 'SIM-UPS-B1', rack: 'Hall B · Rack 04', chemistry: 'NMC', sohPercent: 83.4, socPercent: 92, tempC: 31.8, status: 'warning' },
  { id: 'SIM-UPS-B2', rack: 'Hall B · Rack 05', chemistry: 'NMC', sohPercent: 76.5, socPercent: 89, tempC: 36.2, status: 'critical' },
  { id: 'SIM-UPS-C1', rack: 'Hall C · Rack 01', chemistry: 'LTO', sohPercent: 96.7, socPercent: 99, tempC: 23.0, status: 'normal' },
  { id: 'SIM-UPS-C2', rack: 'Hall C · Rack 02', chemistry: 'LFP', sohPercent: 88.9, socPercent: 95, tempC: 26.4, status: 'normal' },
];

export const SIMULATED_ALERTS: SimulatedAlert[] = [
  {
    id: 'AL-01',
    severity: 'critical',
    packId: 'SIM-UPS-B2',
    title: 'Illustrative SOH Below 80% Replacement Threshold',
    detail: 'Simulated State of Health at 76.5% with elevated enclosure temperature (36.2 °C).',
    timestamp: 'Simulated · 12m ago',
  },
  {
    id: 'AL-02',
    severity: 'warning',
    packId: 'SIM-UPS-B1',
    title: 'Illustrative Thermal Margin Warning',
    detail: 'Simulated operating temperature 31.8 °C exceeds nominal 25 °C reference baseline.',
    timestamp: 'Simulated · 38m ago',
  },
  {
    id: 'AL-03',
    severity: 'normal',
    packId: 'SIM-UPS-A1',
    title: 'Illustrative Float Charge Nominal',
    detail: 'Simulated string voltage and SOC remain within target standby envelope.',
    timestamp: 'Simulated · 1h ago',
  },
];

export const SIMULATED_ACTIVITY: SimulatedActivity[] = [
  {
    id: 'ACT-01',
    category: 'Simulation',
    message: 'Illustrative UPS baseline profile loaded for 6 demo battery strings.',
    timestamp: 'Simulated · 09:42',
  },
  {
    id: 'ACT-02',
    category: 'Research',
    message: 'Dataset Explorer initialized — awaiting user-uploaded experimental CSV dataset.',
    timestamp: 'Prototype · 09:30',
  },
  {
    id: 'ACT-03',
    category: 'System',
    message: 'CellSense Task 001 UI foundation verified with static browser-only state.',
    timestamp: 'Prototype · 09:15',
  },
];

export const ILLUSTRATIVE_DEGRADATION_SERIES: DegradationPoint[] = [
  { cycle: 0, illustrativePackA: 100.0, illustrativePackB: 100.0, eolThreshold: 80 },
  { cycle: 100, illustrativePackA: 98.4, illustrativePackB: 96.8, eolThreshold: 80 },
  { cycle: 200, illustrativePackA: 96.9, illustrativePackB: 93.7, eolThreshold: 80 },
  { cycle: 300, illustrativePackA: 95.3, illustrativePackB: 90.5, eolThreshold: 80 },
  { cycle: 400, illustrativePackA: 93.8, illustrativePackB: 87.2, eolThreshold: 80 },
  { cycle: 500, illustrativePackA: 92.2, illustrativePackB: 83.9, eolThreshold: 80 },
  { cycle: 600, illustrativePackA: 90.7, illustrativePackB: 80.6, eolThreshold: 80 },
  { cycle: 700, illustrativePackA: 89.1, illustrativePackB: 77.4, eolThreshold: 80 },
  { cycle: 800, illustrativePackA: 87.6, illustrativePackB: 74.1, eolThreshold: 80 },
];

export const DEFAULT_SIMULATOR_INPUTS: SimulatorInputs = {
  packCount: 8,
  chemistry: 'LFP',
  ratedCapacityAh: 100,
  nominalVoltageV: 48,
  socPercent: 95,
  sohPercent: 92,
  loadKw: 24,
  temperatureC: 25,
  upsEfficiencyPercent: 93,
};

export const CHEMISTRY_METADATA: Record<
  BatteryChemistry,
  { fullName: string; nominalCellV: string; profileNote: string }
> = {
  LFP: {
    fullName: 'Lithium Iron Phosphate (LiFePO₄)',
    nominalCellV: '3.2 V / cell',
    profileNote: 'High thermal stability and long cycle life; widely studied for stationary UPS.',
  },
  NMC: {
    fullName: 'Lithium Nickel Manganese Cobalt Oxide',
    nominalCellV: '3.6–3.7 V / cell',
    profileNote: 'Higher energy density; sensitive to elevated ambient temperature.',
  },
  NCA: {
    fullName: 'Lithium Nickel Cobalt Aluminium Oxide',
    nominalCellV: '3.6 V / cell',
    profileNote: 'High specific energy; requires strict thermal and voltage management.',
  },
  LTO: {
    fullName: 'Lithium Titanate (Li₄Ti₅O₁₂)',
    nominalCellV: '2.4 V / cell',
    profileNote: 'Exceptional cycle endurance and low SEI growth; lower energy density.',
  },
};

export const MODEL_BENCHMARK_CARDS: ModelBenchmarkCard[] = [
  {
    name: 'Linear Regression',
    family: 'Parametric Baseline',
    summary: 'Fits a linear capacity-fade slope against cycle count and baseline operating features.',
    strengths: 'Transparent coefficients, fast execution, strong baseline for early-life degradation.',
  },
  {
    name: 'Polynomial Regression',
    family: 'Nonlinear Parametric',
    summary: 'Extends linear fitting with higher-order terms to approximate accelerating capacity fade.',
    strengths: 'Captures curvature near degradation knee points with low computational overhead.',
  },
  {
    name: 'Random Forest',
    family: 'Ensemble Tree Regressor',
    summary: 'Aggregates decision trees across multivariate voltage, current, temperature, and cycle features.',
    strengths: 'Robust to nonlinear interactions and noisy experimental measurements.',
  },
];
