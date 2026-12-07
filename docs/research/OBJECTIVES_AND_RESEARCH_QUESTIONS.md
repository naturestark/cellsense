# Research Objectives and Research Questions

**Project Title:** CellSense: AI-Powered Battery Health Monitoring, Degradation Prediction and Backup Runtime Estimation Platform

## 1. Research Objectives

The CellSense project is structured around nine concrete interdisciplinary objectives combining Applied Chemistry, Data Science, and Information Technology:

1. **Study lithium-ion battery ageing using research datasets:** Provide a reproducible preprocessing pipeline (`python/nasa_preprocessing/` and Google Colab notebook) and browser-based Research Dataset Explorer to ingest, inspect, and validate authentic cycling datasets (such as NASA PCoE `.mat` files converted to standardized CSV).
2. **Analyse capacity fade and State of Health (SOH):** Compute SOH (%), capacity retention (%), capacity fade (%), absolute capacity loss (Ah), and cycle-by-cycle as well as rolling degradation rates from user-uploaded discharge measurements.
3. **Investigate relationships between battery measurements:** Quantify associations among cycle number, discharge capacity, temperature, voltage, current, and internal resistance using descriptive statistics, moving averages, and Pearson ($r$) and Spearman ($\rho$) correlation analysis.
4. **Apply statistical methods to identify unusual observations:** Implement non-destructive per-battery Z-score, Interquartile Range (IQR), and consecutive-cycle trend rules with transparent rule-based research indicators (`Normal`, `Monitor`, `Elevated`, `Insufficient Data`).
5. **Develop machine learning models for future capacity estimation:** Implement browser-native Linear Regression, Polynomial Regression (degrees 2–4), and deterministic seeded Random Forest regressors trained strictly under leakage-free chronological and battery-wise holdout splits.
6. **Compare prediction models using appropriate evaluation metrics:** Benchmark trained models side by side on held-out test partitions using Mean Absolute Error (MAE), Root Mean Square Error (RMSE), Coefficient of Determination ($R^2$), and residual diagnostics.
7. **Simulate UPS battery configurations for data-centre loads:** Build a configurable Data Centre UPS & Battery Pack Simulator and Energy Optimisation Lab supporting multi-pack architectures, six electrical load categories, and deterministic Scenarios A–F.
8. **Estimate backup runtime under different operating assumptions:** Model how SOH, SOC window, UPS efficiency, reserve margin, and non-critical load management affect usable AC energy, estimated backup runtime, and required nominal battery capacity.
9. **Integrate the analysis into a single web-based platform:** Deliver all modules in a zero-cost, client-side React + TypeScript + Vite web application with print-ready reporting and CSV export, preserving strict separation between measured, calculated, predicted, and simulated data.

## 2. Research Questions and Current Investigation Status

Because CellSense is a complete software platform whose empirical outputs depend on the experimental dataset uploaded by the researcher, the table below transparently distinguishes between **software capability status** and **empirical investigation status**.

| # | Research Question | Platform Capability Status | Empirical Evidence Status |
| :--- | :--- | :--- | :--- |
| **RQ1** | How does discharge capacity change with cycle number across aged lithium-ion cells? | Implemented (`DegradationAnalysisPage`, `AdvancedAnalyticsDashboard`, rolling OLS fade rate, phase heuristics). | **Pending dataset execution** — requires running preprocessed NASA PCoE cells (e.g., `B0005`–`B0018`) through CellSense and recording observed curves. |
| **RQ2** | How is operating temperature associated with battery degradation indicators in cycling datasets? | Implemented (`TemperatureAnalysis`, `TemperatureInsights`, Pearson $r$ & Spearman $\rho$ correlations). | **Pending dataset execution** — statistical association must be computed on real uploaded measurements; correlation alone does not prove thermal causation. |
| **RQ3** | How does internal resistance evolve during repeated cycling and ageing? | Implemented (`ResistanceAnalysis`, `ResistanceInsights`, EIS/resistance trend charts when mapped). | **Pending dataset execution** — requires datasets containing impedance/resistance measurements (e.g., NASA EIS cycles). |
| **RQ4** | How effectively can Linear Regression, Polynomial Regression, and Random Forest estimate future discharge capacity without temporal leakage? | Implemented (`PredictionLabPage`, `ModelComparisonPage`, chronological & battery-wise splits, MAE/RMSE/$R^2$, residual plots). | **Pending dataset execution** — actual held-out MAE, RMSE, and $R^2$ values must be recorded after training on uploaded NASA CSV files. |
| **RQ5** | How do SOH, SOC, server load, UPS efficiency, and reserve margin affect estimated data-centre backup runtime? | Implemented (`DataCentreSimulatorPage`, `EnergyOptimisationLabPage`, verified deterministic equations and unit assertions). | **Answered via deterministic simulation** — mathematical sensitivity is verified by unit tests; all outputs are explicitly **simulated**, not measured data-centre telemetry. |
| **RQ6** | Can transparent statistical outlier rules (Z-score, IQR, consecutive-cycle thresholds) surface anomalous cycling records without altering raw laboratory data? | Implemented (`BatteryRiskAnalysisPage`, `anomalyDetectionService`, `riskIndicatorService`, raw CSV row inspector). | **Partially verified** — algorithmic correctness verified on unit test fixtures; empirical anomaly frequency on NASA cells is **pending dataset execution**. |
