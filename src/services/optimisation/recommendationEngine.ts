import type {
  EngineeringRecommendation,
  EvaluatedScenario,
  ManagedLoadItem,
  OptimisationConstraints,
} from '../../types/energyOptimisation';

export function generateEngineeringRecommendations(
  baseline: EvaluatedScenario,
  reducedLoadScenario: EvaluatedScenario | undefined,
  loads: ManagedLoadItem[],
  constraints: OptimisationConstraints
): EngineeringRecommendation[] {
  const recs: EngineeringRecommendation[] = [];

  if (!baseline.isValid) {
    return [
      {
        id: 'rec-invalid',
        severity: 'critical',
        detected: 'Baseline configuration contains invalid numeric inputs.',
        causingInputs: baseline.validationErrors.join(' '),
        formulaOrRule: 'Input validation bounds check',
        calculatedEffect: 'Resolve highlighted validation errors to enable runtime and optimisation math.',
      },
    ];
  }

  if (!baseline.meetsUpsConstraint && baseline.upsLoadPercent !== null) {
    recs.push({
      id: 'rec-ups-overload',
      severity: 'critical',
      detected: `UPS rated power exceeded (${baseline.upsLoadPercent.toFixed(1)}% utilization).`,
      causingInputs: `Total Load = ${baseline.totalLoadKw.toFixed(1)} kW > UPS Rated Power = ${baseline.config.upsRatedPowerKw.toFixed(1)} kW.`,
      formulaOrRule: 'UPS Load (%) = (Total Load / UPS Rated Power) × 100 ≤ 100%',
      calculatedEffect: `Requires at least ${(baseline.totalLoadKw - baseline.config.upsRatedPowerKw).toFixed(1)} kW additional UPS rating or equivalent safe load reduction.`,
    });
  }

  if (!baseline.meetsRuntimeTarget && baseline.estimatedRuntimeMinutes !== null) {
    const shortfallKwh = baseline.nominalEnergyShortfallKwh ?? 0;
    const extraPacks =
      baseline.config.nominalEnergyPerPackKwh > 0
        ? Math.ceil(shortfallKwh / baseline.config.nominalEnergyPerPackKwh)
        : 0;
    recs.push({
      id: 'rec-runtime-shortfall',
      severity: 'warning',
      detected: `Estimated baseline runtime (${baseline.estimatedRuntimeMinutes.toFixed(1)} min) is below target (${constraints.targetRuntimeMinutes} min).`,
      causingInputs: `Usable AC Energy = ${baseline.usableAcEnergyKwh.toFixed(2)} kWh, Total Load = ${baseline.totalLoadKw.toFixed(1)} kW.`,
      formulaOrRule: 'Required Nominal Energy = (Target Runtime × Load) / (SOH × Usable SOC × UPS Eff × (1 − Reserve))',
      calculatedEffect:
        baseline.requiredNominalEnergyKwh !== null
          ? `Requires ~${shortfallKwh.toFixed(2)} kWh additional nominal energy (~${extraPacks} extra pack(s) at ${baseline.config.nominalEnergyPerPackKwh} kWh/pack) to reach ${constraints.targetRuntimeMinutes} min.`
          : 'Increase usable SOC window or SOH above 0%.',
    });
  }

  if (!baseline.meetsReserveConstraint) {
    const gap = constraints.requiredReservePercent - baseline.config.reserveEnergyPercent;
    recs.push({
      id: 'rec-reserve-shortfall',
      severity: 'warning',
      detected: `Configured reserve energy (${baseline.config.reserveEnergyPercent}%) is below required reserve (${constraints.requiredReservePercent}%).`,
      causingInputs: `Reserve Energy = ${baseline.config.reserveEnergyPercent}% vs. Requirement = ${constraints.requiredReservePercent}%.`,
      formulaOrRule: 'Reserve Constraint: Config Reserve (%) ≥ Required Reserve (%)',
      calculatedEffect: `Increase reserve buffer by ${gap.toFixed(1)} percentage points (note: higher reserve reduces usable AC runtime proportionally).`,
    });
  }

  if (baseline.config.sohPercent < 80) {
    const lostKwh = baseline.totalNominalEnergyKwh - baseline.sohAdjustedEnergyKwh;
    recs.push({
      id: 'rec-low-soh',
      severity: 'warning',
      detected: `Battery SOH (${baseline.config.sohPercent}%) is below 80% reference threshold.`,
      causingInputs: `Nominal Energy = ${baseline.totalNominalEnergyKwh.toFixed(2)} kWh at SOH = ${baseline.config.sohPercent}%.`,
      formulaOrRule: 'SOH-Adjusted Energy = Total Nominal Energy × (SOH / 100)',
      calculatedEffect: `Ageing removes ${lostKwh.toFixed(2)} kWh of nominal storage capacity before SOC and inverter losses.`,
    });
  }

  const nonCriticalActiveKw = loads
    .filter((l) => l.enabled && l.isNonCritical && l.kw > 0)
    .reduce((s, l) => s + l.kw, 0);
  if (
    nonCriticalActiveKw > 0 &&
    reducedLoadScenario &&
    baseline.estimatedRuntimeMinutes !== null &&
    reducedLoadScenario.estimatedRuntimeMinutes !== null
  ) {
    const gainMin = reducedLoadScenario.estimatedRuntimeMinutes - baseline.estimatedRuntimeMinutes;
    if (gainMin > 0.1) {
      recs.push({
        id: 'rec-noncritical',
        severity: 'normal',
        detected: `${nonCriticalActiveKw.toFixed(1)} kW of user-marked non-critical loads are active.`,
        causingInputs: `Reducing selected non-critical loads by ${constraints.nonCriticalReductionPct}% lowers total load to ${reducedLoadScenario.totalLoadKw.toFixed(1)} kW.`,
        formulaOrRule: 'Runtime = Usable AC Energy / Total Enabled Load',
        calculatedEffect: `Mathematically extends estimated runtime by +${gainMin.toFixed(1)} min (to ${reducedLoadScenario.estimatedRuntimeMinutes.toFixed(1)} min). Never shed critical cooling or safety loads.`,
      });
    }
  }

  if (baseline.meetsAllConstraints) {
    recs.push({
      id: 'rec-all-pass',
      severity: 'normal',
      detected: 'Baseline configuration meets all configured runtime, UPS power, and reserve targets.',
      causingInputs: `Runtime ${baseline.estimatedRuntimeMinutes?.toFixed(1)} min ≥ ${constraints.targetRuntimeMinutes} min · UPS ${baseline.upsLoadPercent?.toFixed(1)}% ≤ 100% · Reserve ${baseline.config.reserveEnergyPercent}% ≥ ${constraints.requiredReservePercent}%.`,
      formulaOrRule: 'Deterministic multi-constraint check (Simulation Mode)',
      calculatedEffect: 'All configured educational simulation targets satisfied. Real-world sizing still requires manufacturer discharge curves.',
    });
  }

  return recs;
}
