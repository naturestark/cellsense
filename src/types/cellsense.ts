import type { ComponentType } from 'react';

export type SectionId =
  | 'dashboard'
  | 'dataset-explorer'
  | 'statistical-analysis'
  | 'degradation-analysis'
  | 'advanced-analytics'
  | 'battery-risk'
  | 'prediction-lab'
  | 'data-centre-simulator'
  | 'energy-optimisation'
  | 'model-comparison'
  | 'research-reports'
  | 'about';

export type StatusLevel = 'normal' | 'warning' | 'critical' | 'neutral';
export type DataOrigin = 'simulated' | 'real-pending' | 'real-uploaded';
export type BatteryChemistry = 'LFP' | 'NMC' | 'NCA' | 'LTO';
export type PreviewStateMode = 'default' | 'loading' | 'error';

export interface NavItem {
  id: SectionId;
  label: string;
  shortLabel: string;
  group: 'core' | 'research' | 'simulation' | 'reference';
  icon: ComponentType<{ className?: string }>;
  description: string;
}

export interface SimulatedPackSummary {
  id: string;
  rack: string;
  chemistry: BatteryChemistry;
  sohPercent: number;
  socPercent: number;
  tempC: number;
  status: StatusLevel;
}

export interface SimulatedAlert {
  id: string;
  severity: 'warning' | 'critical' | 'normal';
  packId: string;
  title: string;
  detail: string;
  timestamp: string;
}

export interface SimulatedActivity {
  id: string;
  category: 'Simulation' | 'Research' | 'System';
  message: string;
  timestamp: string;
}

export interface DegradationPoint {
  cycle: number;
  illustrativePackA: number;
  illustrativePackB: number;
  eolThreshold: number;
}

export interface SimulatorInputs {
  packCount: number;
  chemistry: BatteryChemistry;
  ratedCapacityAh: number;
  nominalVoltageV: number;
  socPercent: number;
  sohPercent: number;
  loadKw: number;
  temperatureC: number;
  upsEfficiencyPercent: number;
}

export interface ChemistryConcept {
  id: string;
  title: string;
  subtitle: string;
  explanation: string;
  impact: string;
}

export interface ModelBenchmarkCard {
  name: string;
  family: string;
  summary: string;
  strengths: string;
}
