# Results and Discussion

**Project Title:** CellSense: AI-Powered Battery Health Monitoring, Degradation Prediction and Backup Runtime Estimation Platform

> **Scientific Integrity Notice:** In accordance with rigorous research standards, this chapter reports **only verified software verification outcomes and deterministic simulation examples** that actually exist in the repository. Because the CellSense repository intentionally does not bundle copyrighted or third-party NASA `.mat` experimental files, **empirical laboratory dataset metrics are explicitly marked `[PENDING — POPULATE AFTER RUNNING NASA DATASET]`** along with step-by-step instructions for recording authentic results prior to final college submission. No accuracy scores, capacity curves, or experimental observations have been fabricated.

---

## 1. Dataset Overview

- **Target Experimental Dataset:** NASA Ames PCoE Li-Ion Battery Aging Dataset (`B0005.mat`, `B0006.mat`, `B0007.mat`, `B0018.mat`; commercial 18650 cells, $2.0\text{ Ah}$ nominal rated capacity) [1].
- **Data Category:** Measured (upon user download and upload).
- **Status:** `[PENDING — POPULATE AFTER RUNNING NASA DATASET]`

| Metric | Battery `B0005` | Battery `B0006` | Battery `B0007` | Battery `B0018` | Unit | Data Origin |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| Total Extracted Cycles | `[Pending]` | `[Pending]` | `[Pending]` | `[Pending]` | cycles | Measured |
| Valid Discharge Cycles ($n$) | `[Pending]` | `[Pending]` | `[Pending]` | `[Pending]` | cycles | Measured |
| Initial Discharge Capacity ($Q_0$) | `[Pending]` | `[Pending]` | `[Pending]` | `[Pending]` | Ah | Measured |
| Final Discharge Capacity ($Q_{\text{end}}$) | `[Pending]` | `[Pending]` | `[Pending]` | `[Pending]` | Ah | Measured |
| Mean Ambient / Cell Temp. | `[Pending]` | `[Pending]` | `[Pending]` | `[Pending]` | °C | Measured |

*Collection Instruction:* Run `notebooks/cellsense_nasa_preprocessing.ipynb` in Google Colab on official NASA `.mat` files, upload `cellsense_battery_data.csv` to **Research Dataset Explorer**, and copy the summary metrics directly from `DatasetSummary` and `cellsense_preprocessing_report.md`.

---

## 2. Data Preprocessing Results

- **Verified Pipeline Tests (Executed in Repository):** The Python preprocessing unit test suite (`python/tests/test_nasa_pipeline.py`) was executed via `python3 -m unittest discover` and passed **5 of 5 tests** (`0.043s`), verifying dynamic MATLAB struct inspection, primary scalar `Capacity` extraction, trapezoidal current-integration fallback ($\int |I|\,dt / 3600$), unsupported-layout rejection (`RW*`), and non-destructive validation report generation.
- **Empirical NASA Archive Preprocessing Metrics:** `[PENDING — POPULATE FROM cellsense_preprocessing_report.md]`
  - Missing values flagged: `[Pending]`
  - Duplicate cycle rows flagged: `[Pending]`
  - Fallback capacity integrations used: `[Pending]`

---

## 3. Battery Capacity Degradation

- **Data Category:** Measured (raw discharge capacity) & Calculated (absolute loss, per-cycle fade rate, rolling OLS fade rate).
- **Status:** `[PENDING — POPULATE FROM DegradationAnalysisPage & AdvancedAnalyticsDashboard]`
- **Recording Template:** Document observed initial vs. final discharge capacity (Ah), total capacity loss (Ah), average degradation rate (Ah/cycle), and whether the heuristic phase detector ($n \ge 12$, final-25% median slope $> 1.5\times$ middle-50% median slope) flags an accelerated late-stage degradation regime.

---

## 4. State of Health (SOH) Analysis

- **Data Category:** Calculated ($\text{SOH} = Q_t / Q_{\text{ref}} \times 100\%$).
- **Status:** `[PENDING — POPULATE FROM DegradationAnalysisPage]`
- **Recording Template:** Record the chosen reference capacity ($Q_{\text{ref}}$, e.g., $2.0\text{ Ah}$ nominal or first-cycle measured capacity), final SOH (%), capacity retention (%), capacity fade (%), and the cycle index at which each cell crosses $80\%$ SOH and the NASA $70\%$ EOL threshold ($1.4\text{ Ah}$).

---

## 5. Temperature Analysis

- **Data Category:** Measured (°C) & Calculated (descriptive statistics, Pearson $r$, Spearman $\rho$).
- **Status:** `[PENDING — POPULATE FROM TemperatureAnalysis & TemperatureInsights]`
- **Interpretation Safeguard:** Report mean, min, max, and standard deviation of cell temperature ($^\circ\text{C}$) alongside its correlation with discharge capacity and cycle number. Note explicitly that correlation does not establish thermal causation without controlled multi-temperature experimental groups [7].

---

## 6. Internal Resistance Analysis

- **Data Category:** Measured ($\Omega$, from EIS sweeps when mapped) & Calculated (trend slope and correlation with capacity).
- **Status:** `[PENDING — POPULATE FROM ResistanceAnalysis & ResistanceInsights]`
- **Recording Template:** Record initial and final measured internal resistance ($\Omega$), percentage resistance growth, and correlation ($r, \rho$) with declining discharge capacity. If a dataset lacks resistance columns, state explicitly that resistance analysis is "Not available" for that dataset.

---

## 7. Statistical Findings

- **Data Category:** Calculated (descriptive stats, Pearson $r$, Spearman $\rho$, $1.5 \times \text{IQR}$ exploratory outliers).
- **Status:** `[PENDING — POPULATE FROM StatisticalAnalysisPage & AdvancedAnalyticsDashboard]`
- **Recording Template:** Insert the correlation matrix exported from `StatisticalAnalysisPage` (with sample size $n$ per pair) and summarize notable monotonic trends without inferring causal mechanisms.

---

## 8. Machine Learning Model Comparison

- **Data Category:** Predicted (held-out test metrics strictly separated from future extrapolation).
- **Status:** `[PENDING — POPULATE FROM PredictionLabPage & ModelComparisonPage]`

| Model | Split Method | Train $n$ | Test $n$ | Test MAE (Ah) | Test RMSE (Ah) | Test $R^2$ | Data Origin |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| Linear Regression (OLS) | Chronological | `[Pending]` | `[Pending]` | `[Pending]` | `[Pending]` | `[Pending]` | Predicted |
| Polynomial Regression (Deg 2) | Chronological | `[Pending]` | `[Pending]` | `[Pending]` | `[Pending]` | `[Pending]` | Predicted |
| Polynomial Regression (Deg 3) | Chronological | `[Pending]` | `[Pending]` | `[Pending]` | `[Pending]` | `[Pending]` | Predicted |
| Seeded Random Forest | Chronological | `[Pending]` | `[Pending]` | `[Pending]` | `[Pending]` | `[Pending]` | Predicted |

*Collection Instruction:* Train all models in **Prediction Lab** on a selected battery using chronological holdout, verify held-out residual plots in **Advanced Analytics**, and export the comparison table via CSV. Discuss honestly if Random Forest flattens during extrapolation beyond training cycles or if high-degree polynomials diverge.

---

## 9. Anomaly Detection Findings

- **Data Category:** Calculated (Z-score, IQR, and consecutive-cycle trend flags on measured rows).
- **Status:** `[PENDING — POPULATE FROM BatteryRiskAnalysisPage]`
- **Recording Template:** Report configured thresholds (default $|z| > 2.5$, $1.5 \times \text{IQR}$, $-5\%$ capacity drop, $+5\text{ }^\circ\text{C}$ jump, $+10\%$ resistance jump), total flagged observations per Battery ID, resulting research risk indicator (`Normal`, `Monitor`, or `Elevated`), and manual inspection notes from the raw CSV row viewer (e.g., distinguishing rest-period capacity recovery spikes from sensor noise).

---

## 10. Data-Centre UPS Simulation & Energy Optimisation Results

- **Data Category:** **Simulated** (deterministic constant-load engineering model; verified via executed Node.js unit assertions).
- **Illustrative Verified Deterministic Scenarios (Simulated):** The table below demonstrates the exact verified mathematical behaviour of `optimisationEngine.ts` for a hypothetical $100\text{ kW}$ UPS installation ($10 \times 20\text{ kWh} = 200\text{ kWh}$ nominal battery bank, $\text{SOC} = 95\%$, $\text{SOC}_{\min} = 15\%$, reserve margin $= 10\%$, base load $= 60\text{ kW}$):

| Scenario | SOH (%) | UPS Eff. (%) | Enabled Load (kW) | Usable AC Energy (kWh) | Est. Runtime (min) | UPS Load (%) | Data Origin |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **A: Normal Operation** | 100 | 94 | 60.0 | 135.36 | 135.4 | 60.0 | Simulated |
| **B: Reduced Non-Critical Load** | 100 | 94 | 48.0 | 135.36 | 169.2 | 48.0 | Simulated |
| **C: Higher Battery Capacity (+2 Packs)** | 100 | 94 | 60.0 | 162.43 | 162.4 | 60.0 | Simulated |
| **D: Improved UPS Efficiency** | 100 | 97 | 60.0 | 139.68 | 139.7 | 60.0 | Simulated |
| **E: Degraded Battery Condition** | 75 | 94 | 60.0 | 101.52 | 101.5 | 60.0 | Simulated |

*Discussion:* Under constant-load simulation, a $25\%$ drop in battery SOH (Scenario E vs. Scenario A) reduces estimated usable AC energy and backup runtime proportionally by $25\%$ (from $135.4\text{ min}$ to $101.5\text{ min}$). Reducing non-critical load by $20\%$ (Scenario B, while retaining critical cooling and core IT loads) extends simulated runtime to $169.2\text{ min}$. These values illustrate mathematical sensitivity only and are **not** real data-centre measurements.

---

## 11. Limitations and Scientific Interpretation

1. **Pending Empirical Runs:** Quantitative electrochemical and ML results depend on the user executing the preprocessing and browser analysis pipeline on authentic NASA PCoE files.
2. **Correlation vs. Causation:** Statistical correlations between temperature, resistance, and capacity fade identify co-variation but do not prove causal electrochemical pathways.
3. **Microscopic Mechanism Attribution:** Macroscopic cycling CSV files cannot confirm SEI thickness, lithium plating, or electrode cracking without dedicated electrochemical or post-mortem diagnostics [5], [7].
4. **Simplified UPS Physics:** Constant-load equations omit Peukert C-rate effects, terminal voltage cut-offs, temperature derating, and partial-load inverter curves [15].
5. **Educational Prototype Scope:** CellSense is not a certified industrial BMS, battery safety alarm, or production UPS sizing tool.
