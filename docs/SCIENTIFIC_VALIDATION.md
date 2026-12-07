# CellSense — Scientific & Mathematical Validation Report (Task 012)

Every scientific formula in CellSense was audited against its TypeScript implementation for dimensional consistency, percentage conversion accuracy, and boundary-condition safety (zero, negative, `NaN`, `Infinity`, missing tokens, and small sample sizes).

## 1. Battery Health Formulas (`src/services/batteryHealthService.ts`)

| Formula | Equation | Units | Boundary & Guard Check | Status |
| :--- | :--- | :---: | :--- | :---: |
| **State of Health (SOH)** | $\text{SOH} = (Q_t / Q_{\text{ref}}) \times 100$ | % | Returns `null` if $Q_{\text{ref}} \le 0$, $Q_t < 0$, or non-finite | Verified |
| **Capacity Retention** | $\text{Retention} = (Q_t / Q_{\text{ref}}) \times 100$ | % | Identical guard to SOH; never divides by zero | Verified |
| **Capacity Fade** | $\text{Fade} = 100 - \text{Retention}$ | % | Returns `null` if retention is `null`/non-finite | Verified |
| **Absolute Capacity Loss** | $\Delta Q = Q_{\text{ref}} - Q_t$ | Ah | Requires $Q_{\text{ref}} > 0$ and $Q_t \ge 0$ | Verified |
| **Cycle Step Rate** | $(Q_t - Q_{t-1}) / (c_t - c_{t-1})$ | Ah/cycle | Returns `null` if $c_t - c_{t-1} \le 0$ (duplicate/unsorted cycles) | Verified |

## 2. Statistical & Anomaly Formulas (`statisticsService.ts`, `correlationService.ts`, `rollingAnalysisService.ts`, `anomalyDetectionService.ts`)

| Formula | Equation / Rule | Boundary & Guard Check | Status |
| :--- | :--- | :--- | :---: |
| **Arithmetic Mean** | $\mu = \frac{1}{n}\sum x_i$ | Missing tokens (`""`, `null`, `na`, `n/a`, `nan`, `none`, `-`) excluded | Verified |
| **Sample Std. Dev.** | $s = \sqrt{\frac{1}{n-1}\sum (x_i - \mu)^2}$ | Requires $n \ge 2$ (Bessel's correction) | Verified |
| **Pearson ($r$) & Spearman ($\rho$)** | Paired valid observations; tie-averaged ranks for $\rho$ | Requires $n \ge 3$ and non-zero variance; correlation $\neq$ causation note shown | Verified |
| **Moving Average & Rolling OLS** | Window mean; $-\text{Cov}(c, Q)/\text{Var}(c)$ | Guards $\text{Var}(c) = 0$; heuristic phase rule requires $n \ge 12$ | Verified |
| **IQR Outlier Fence** | $[Q_1 - k\cdot\text{IQR},\; Q_3 + k\cdot\text{IQR}]$ ($k=1.5$ default) | Skips cleanly if $n < 4$ or $\text{IQR} = 0$ | Verified |
| **Z-Score Outlier Rule** | $z_i = (x_i - \mu)/s$, flag $|z_i| > 2.5$ default | Skips cleanly if $n < 4$ or $s = 0$ (no `NaN`/`Infinity`) | Verified |

## 3. Machine Learning Validation (`src/services/ml/*`)

- **Chronological Splitting (Single Battery):** Sorts strictly by cycle index ascending; assigns earliest cycles to training and latest cycles to held-out testing to prevent temporal data leakage.
- **Battery-Wise Holdout (Multi-Battery):** Partitions entirely by Battery ID so test cells are unseen during training.
- **Evaluation Metrics:** $\text{MAE} = \frac{1}{m}\sum |y_i - \hat{y}_i|$ (Ah), $\text{RMSE} = \sqrt{\frac{1}{m}\sum (y_i - \hat{y}_i)^2}$ (Ah), $R^2 = 1 - \text{SSE}/\text{SST}$ (guards $\text{SST} = 0$).
- **Extrapolation Safeguards:** Negative future capacity forecasts are clamped at $0\text{ Ah}$; explicit warnings explain Random Forest piecewise-constant flattening and higher-degree polynomial divergence.

## 4. Data-Centre UPS Simulation & Energy Optimisation (`src/services/simulation/*`, `src/services/optimisation/*`)

All equations verified via executed Node.js unit assertions (`run_task010_tests.mjs`):
- **Nominal Energy:** $E_{\text{nom}} = N_{\text{packs}} \times E_{\text{pack}}$ (kWh)
- **SOH-Adjusted Energy:** $E_{\text{SOH}} = E_{\text{nom}} \times (\text{SOH} / 100)$ (kWh)
- **Available DC Energy:** $E_{\text{DC}} = E_{\text{SOH}} \times \max(0,\ \text{SOC} - \text{SOC}_{\min}) / 100$ (kWh; clamped $\ge 0$ if $\text{SOC} \le \text{SOC}_{\min}$)
- **Usable AC Energy:** $E_{\text{AC}} = E_{\text{DC}} \times (\eta_{\text{UPS}} / 100) \times (1 - M_{\text{res}} / 100)$ (kWh)
- **Total Enabled Load:** $P_{\text{load}} = \sum_{k=1}^{6} P_k$ (kW; zero-load division guarded cleanly)
- **Estimated Runtime:** $t_{\text{backup}} = E_{\text{AC}} / P_{\text{load}}$ (h) and $60 \times t_{\text{backup}}$ (min)
- **UPS Load %:** $U_{\text{UPS}} = (P_{\text{load}} / P_{\text{UPS,rated}}) \times 100$ (flags overload when $> 100\%$)
- **Required Nominal Energy:** $E_{\text{nom,req}} = (t_{\text{target}} \times P_{\text{load}}) / (\text{SOH}_{\text{frac}} \times \text{Usable SOC}_{\text{frac}} \times \eta_{\text{UPS,frac}} \times (1 - M_{\text{res,frac}}))$ (kWh)

No formulas were altered for cosmetic reasons. All simulator outputs remain permanently tagged as `SIMULATION MODE`.
