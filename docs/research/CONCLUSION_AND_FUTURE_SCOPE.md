# Conclusion and Future Scope

**Project Title:** CellSense: AI-Powered Battery Health Monitoring, Degradation Prediction and Backup Runtime Estimation Platform

## 1. Conclusion

CellSense demonstrates how an interdisciplinary **Applied Chemistry and Information Technology** approach can unify lithium-ion battery ageing analysis, statistical anomaly screening, leakage-free machine learning forecasting, and data-centre UPS backup energy simulation inside a single zero-cost, browser-native web platform. Across Tasks 001–010, the project delivers:

- A reproducible Python and Google Colab preprocessing pipeline (`python/nasa_preprocessing/`) for converting public NASA PCoE `.mat` archives into an auditable 12-column CSV schema without modifying raw measurements.
- Browser-only CSV ingestion, manual column mapping, non-destructive validation, descriptive and correlation statistics, and multi-battery SOH and capacity-fade analytics.
- Advanced rolling degradation-rate estimation, heuristic phase exploration, and transparent Z-score/IQR and consecutive-cycle anomaly detection with raw CSV row inspection.
- Leakage-free browser-native machine learning (Linear, Polynomial, and seeded Random Forest regressors) with chronological and battery-wise validation splits and held-out residual diagnostics.
- A transparently labelled Data Centre UPS Simulator and Energy Optimisation Lab (Scenarios A–F, six-category load management, and target runtime sizing).

Throughout every module, CellSense upholds strict scientific integrity by separating measured laboratory data, calculated features, model predictions, and hypothetical engineering simulations, and by clearly framing itself as an educational research prototype rather than a certified industrial BMS or safety system.

## 2. Known Limitations

1. **Pending Empirical Population:** Quantitative dataset curves, correlations, anomaly counts, and ML error metrics must be populated by executing the pipeline on downloaded NASA PCoE `.mat` files.
2. **Simplified UPS Physics:** Constant-load simulation equations omit Peukert C-rate effects, terminal voltage cut-off curves, ambient temperature derating, and partial-load inverter efficiency curves [15].
3. **Browser ML Scope:** Client-side models focus on interpretable tabular regression (Linear, Polynomial, Random Forest) and do not include deep sequence architectures or electrochemical differential voltage ($dQ/dV$) feature extraction.
4. **No Hardware or Real-Time Telemetry:** CellSense operates offline on static CSV uploads and manual simulator inputs rather than live BMS CAN-bus or SNMP UPS streams.

## 3. Future Scope

1. **Electrochemical Feature Engineering:** Add Incremental Capacity Analysis ($dQ/dV$) and Differential Voltage Analysis ($dV/dQ$) from raw voltage–time curves to link data-driven indicators more closely to LLI and LAM degradation modes [5].
2. **Cross-Dataset Generalization:** Extend the preprocessing pipeline to support additional public repositories (such as CALCE, Oxford, and Toyota/MIT fast-charging datasets [9]) and evaluate zero-shot battery-wise generalization.
3. **Nonlinear UPS Discharge Modelling:** Incorporate Peukert exponent curves, temperature derating tables, and load-dependent UPS efficiency curves aligned with IEEE Std 1184-2022 [15].
4. **Uncertainty Quantification:** Add prediction intervals (e.g., quantile regression or bootstrap confidence bounds) alongside point forecasts to communicate extrapolation uncertainty clearly.
5. **Hardware-in-the-Loop Educational Integration:** Connect low-cost laboratory battery testers (e.g., serial/USB data loggers) to export live CSV streams for undergraduate applied chemistry experiments.
