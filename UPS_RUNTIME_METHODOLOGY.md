# CellSense — UPS Runtime & Required Energy Methodology

## Equations (Consistent Across Tasks 005 & 010)
- `Total Nominal Energy (kWh) = Packs × Nominal energy per pack (kWh)`
- `SOH-Adjusted Energy (kWh) = Total Nominal Energy × (SOH / 100)`
- `Available DC Energy (kWh) = SOH-Adjusted Energy × max(0, SOC − Min SOC) / 100`
- `Usable AC Energy (kWh) = Available DC Energy × (UPS Efficiency / 100) × (1 − Reserve Margin / 100)`
- `Total Load (kW) = Sum of all enabled electrical loads`
- `Estimated Runtime (hours) = Usable AC Energy / Total Load`
- `UPS Load (%) = (Total Load / UPS Rated Power) × 100`
- `Required Nominal Battery Energy (kWh) = (Target Runtime × Total Load) / (SOH_frac × Usable_SOC_frac × UPS_eff_frac × (1 − Reserve_frac))`

## Simplified Model Limitations
Constant-load equations omit Peukert C-rate effects, terminal voltage cutoffs, battery temperature derating, inverter efficiency curves at partial loads, and manufacturer discharge tables.
