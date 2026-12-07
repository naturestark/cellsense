# CellSense — Data Centre Battery Energy Optimisation (Task 010)

> **Simulation Notice:** Educational engineering simulation only — not a certified data-centre design or UPS sizing tool.

## Deterministic Multi-Scenario Optimisation
Evaluates **Scenarios A–F** (Normal Operation, Reduced Non-Critical Load, Higher Battery Capacity, Improved UPS Efficiency, Degraded Battery Condition, and Custom User Configurations) against user-defined constraints:
- Minimum backup runtime target (minutes)
- UPS rated output power limit ($	ext{UPS Load \%} \le 100\%$)
- Required reserve energy margin (%)

If no configuration satisfies all constraints, the engine reports that transparently rather than fabricating a passing option. Highest estimated runtime is never automatically claimed to be safest or cheapest.
