import {
  BarChart3,
  BookOpen,
  Cpu,
  Database,
  FileText,
  GitCompare,
  LayoutDashboard,
  Server,
  ShieldAlert,
  Microscope,
  Sliders,
  TrendingDown,
} from 'lucide-react';
import type { NavItem, SectionId } from '../types/cellsense';

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    shortLabel: 'Dashboard',
    group: 'core',
    icon: LayoutDashboard,
    description: 'Platform overview, simulated battery health KPIs, and research status.',
  },
  {
    id: 'dataset-explorer',
    label: 'Research Dataset Explorer',
    shortLabel: 'Dataset Explorer',
    group: 'research',
    icon: Database,
    description: 'Import, validate, and inspect experimental lithium-ion battery datasets.',
  },
  {
    id: 'statistical-analysis',
    label: 'Statistical Analysis',
    shortLabel: 'Statistics',
    group: 'research',
    icon: BarChart3,
    description: 'Exploratory statistics for capacity, temperature, voltage, current, and resistance.',
  },
  {
    id: 'degradation-analysis',
    label: 'Degradation Analysis',
    shortLabel: 'Degradation',
    group: 'research',
    icon: TrendingDown,
    description: 'Capacity fade, cycle ageing, thermal stress, and State of Health (SOH) trends.',
  },
  {
    id: 'advanced-analytics',
    label: 'Advanced Analytics',
    shortLabel: 'Adv. Analytics',
    group: 'research',
    icon: Microscope,
    description: 'Degradation phases, rolling rates, correlations, IQR outliers, battery comparison, and prediction diagnostics.',
  },
  {
    id: 'battery-risk',
    label: 'Battery Risk Analysis',
    shortLabel: 'Risk & Anomalies',
    group: 'research',
    icon: ShieldAlert,
    description: 'Statistical (Z-score/IQR) and trend-based anomaly detection with explainable research risk indicators.',
  },
  {
    id: 'prediction-lab',
    label: 'Prediction Lab',
    shortLabel: 'Prediction Lab',
    group: 'research',
    icon: Cpu,
    description: 'Future capacity forecasting, SOH estimation, and model selection workspace.',
  },
  {
    id: 'data-centre-simulator',
    label: 'Data Centre Simulator',
    shortLabel: 'DC Simulator',
    group: 'simulation',
    icon: Server,
    description: 'Configure backup battery banks, UPS loads, and inspect illustrative runtime outputs.',
  },
  {
    id: 'energy-optimisation',
    label: 'Energy Optimisation Lab',
    shortLabel: 'Optimisation Lab',
    group: 'simulation',
    icon: Sliders,
    description: 'Multi-configuration battery comparison, load management, Scenarios A-F, and rule-based engineering recommendations.',
  },
  {
    id: 'model-comparison',
    label: 'Model Comparison',
    shortLabel: 'Models',
    group: 'research',
    icon: GitCompare,
    description: 'Benchmark Linear Regression, Polynomial Regression, and Random Forest models.',
  },
  {
    id: 'research-reports',
    label: 'Research Reports',
    shortLabel: 'Reports',
    group: 'reference',
    icon: FileText,
    description: 'Structured synthesis of dataset, statistical, degradation, and simulation findings.',
  },
  {
    id: 'about',
    label: 'About CellSense',
    shortLabel: 'About',
    group: 'reference',
    icon: BookOpen,
    description: 'Project vision, electrochemical battery foundation, stack, and prototype limitations.',
  },
];

export function isValidSectionId(value: string): value is SectionId {
  return NAV_ITEMS.some((item) => item.id === value);
}

export function getNavItem(id: SectionId): NavItem {
  return NAV_ITEMS.find((item) => item.id === id) ?? NAV_ITEMS[0];
}
