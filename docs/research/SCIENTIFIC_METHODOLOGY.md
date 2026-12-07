# Scientific Methodology

**Project Title:** CellSense: AI-Powered Battery Health Monitoring, Degradation Prediction and Backup Runtime Estimation Platform

CellSense enforces a strict epistemic boundary across five data layers: (1) **Original Experimental Data**, (2) **Extracted Raw Records**, (3) **Cleaned Standardized Data**, (4) **Calculated Scientific Features**, and (5) **Model Predictions and Simulated Engineering Outputs**. Every equation and workflow documented below corresponds directly to implemented modules in the CellSense repository.

---

## A. Dataset Acquisition

- **Primary Public Source:** NASA Ames Prognostics Center of Excellence (PCoE) Data Repository (`https://www.nasa.gov/intelligent-systems-division/discovery-and-systems-health/pcoe/pcoe-data-set-repository/`) and NASA Open Data Portal (`https://data.nasa.gov/dataset/li-ion-battery-aging-datasets`) [1].
- **Dataset Name:** NASA Li-Ion Battery Aging Datasets (B. Saha and K. Goebel, 2007) [1].
- **Original File Format:** MATLAB binary structure files (`.mat`).
- **Representative Battery IDs (Standard Set):** Commercial 18650 Li-ion cells such as `B0005`, `B0006`, `B0007`, and `B0018` (nominal rated capacity $2.0\text{ Ah}$), along with other cells in the PCoE archive.
- **Available Measurements:** Each standard `.mat` file contains a top-level cell struct with a `cycle` array spanning three operational profiles: `charge`, `discharge`, and `impedance` (Electrochemical Impedance Spectroscopy). Key measurements include `Voltage_measured` (V), `Current_measured` (A), `Temperature_measured` (°C), `Time` (s), `Capacity` (Ah, recorded on discharge cycles), and impedance parameters (`Re`, `Rct` in $\Omega$).
- **Documented Experimental Conditions:** In the standard `B0005`–`B0018` set, cells were cycled through CC–CV charging, constant-current discharging, and periodic impedance sweeps until reaching an end-of-life (EOL) criterion of $30\%$ capacity fade (from $2.0\text{ Ah}$ to $1.4\text{ Ah}$) [1]. Researchers must always verify the specific README accompanying each downloaded NASA archive.
- **Provenance & Usage Terms:** NASA PCoE datasets are publicly available research datasets attributed to Saha and Goebel (2007) [1]. CellSense never bundles or claims ownership of third-party NASA files; users download official files directly and track provenance via `cellsense_dataset_metadata.json` and `DatasetProvenancePanel.tsx`.

---

## B. Data Preprocessing

Preprocessing is implemented in `python/nasa_preprocessing/` (`inspector.py`, `extractor.py`, `validator.py`, `exporter.py`) and accessible via the free Google Colab notebook (`notebooks/cellsense_nasa_preprocessing.ipynb`), followed by browser-side ingestion (`src/services/csvParser.ts`, `src/services/datasetValidator.ts`, `src/services/nasaSchemaService.ts`).

1. **Dynamic MATLAB `.mat` Inspection:** `inspector.py` loads `.mat` files via `scipy.io.loadmat(..., squeeze_me=True, struct_as_record=False)` without hardcoding battery IDs, enumerating non-dunder variables, shapes, and nested fields. Unsupported layouts (such as NASA Randomized Battery Usage `RW*` files lacking a top-level `cycle` array) are reported clearly rather than guessed.
2. **Data Extraction & Unit Preservation:** `extractor.py` extracts all `charge`, `discharge`, and `impedance` cycles into a standardized 12-column schema: `dataset_name`, `battery_id`, `cycle_number`, `operation_type`, `measurement_time`, `temperature`, `voltage`, `current`, `discharge_capacity_ah`, `charge_capacity_ah`, `internal_resistance`, and `discharge_duration_seconds`.
   - **Primary Capacity Rule:** Uses NASA's recorded scalar `Capacity` (Ah) directly on discharge cycles.
   - **Fallback Rule (only when scalar `Capacity` is absent):** Computes trapezoidal integration of $|I(t)|$ over sorted time $t$ (s) and divides by $3600$:
     $$Q_{\text{fallback}}\ (\text{Ah}) = \frac{1}{3600} \int |I(t)|\,dt$$
     Every fallback calculation is explicitly logged in `cellsense_dataset_metadata.json`. Charge capacity is never substituted into `discharge_capacity_ah`.
3. **CSV Conversion & Non-Destructive Preservation:** `exporter.py` outputs five auditable artifacts: `cellsense_battery_data.csv` (cycle-ordered discharge table), `cellsense_raw_extracted.csv` (verbatim extracted records prior to filtering), `cellsense_validation_report.csv`, `cellsense_dataset_metadata.json`, and `cellsense_preprocessing_report.md`.
4. **Browser CSV Parsing, Column Mapping & Validation:** In the web app, `PapaParse` parses uploaded CSV files entirely client-side. Users manually review and confirm 9 semantic column mappings (with exact-match auto-suggestion for the 12-column CellSense schema). `datasetValidator.ts` flags missing values, duplicate rows, invalid cycle numbers, non-numeric entries, and out-of-range measurements without altering or silently deleting original rows.

---

## C. Statistical Analysis

Implemented in `src/services/statisticsService.ts`, `src/services/batteryStatisticsService.ts`, `src/services/advanced/correlationService.ts`, `src/services/advanced/rollingAnalysisService.ts`, and `src/services/advanced/outlierDetectionService.ts`.

1. **Descriptive Statistics:** For each mapped numeric column over $n$ valid finite values $\{x_1, \dots, x_n\}$:
   - **Arithmetic Mean:** $\mu = \frac{1}{n} \sum_{i=1}^{n} x_i$
   - **Sample Standard Deviation:** $s = \sqrt{\frac{1}{n - 1} \sum_{i=1}^{n} (x_i - \mu)^2}$ (for $n \ge 2$)
   - **Minimum, Maximum, Median, Quartiles ($Q_1, Q_3$), and Interquartile Range ($\text{IQR} = Q_3 - Q_1$).**
2. **Correlation Analysis ($n \ge 3$ paired valid observations):**
   - **Pearson Linear Correlation ($r$):**
     $$r = \frac{\sum_{i=1}^{n} (x_i - \bar{x})(y_i - \bar{y})}{\sqrt{\sum_{i=1}^{n} (x_i - \bar{x})^2} \sqrt{\sum_{i=1}^{n} (y_i - \bar{y})^2}}$$
   - **Spearman Rank Correlation ($\rho$):** Computed as the Pearson correlation of tie-averaged ranks of $x$ and $y$. CellSense explicitly notes that statistical correlation does not imply causation.
3. **Moving Averages & Rolling Degradation Rate:**
   - **Simple Moving Average** over sliding window $w$ cycles smooths measurement noise without modifying raw points.
   - **Rolling Ordinary Least-Squares (OLS) Fade Rate** (Ah lost per cycle) over sliding cycle windows:
     $$\text{Fade Rate}_{\text{rolling}} = -\frac{\text{Cov}(c, Q)}{\text{Var}(c)}$$
4. **Heuristic Degradation Phase Exploration ($n \ge 12$ valid cycles):** Flags a potential accelerated degradation phase only when the median rolling fade rate in the final $25\%$ of cycles exceeds $1.5 \times$ the median rolling fade rate of the middle $50\%$ baseline.
5. **Exploratory Outlier Inspection ($n \ge 4$):** Flags observations outside $[Q_1 - 1.5 \cdot \text{IQR},\; Q_3 + 1.5 \cdot \text{IQR}]$ [13] for scientific review while preserving raw records.

---

## D. Battery Health Analysis

Implemented in `src/services/batteryHealthService.ts` and `src/services/degradationService.ts`. All formulas operate strictly per Battery ID and return `null` ("Not available") if reference capacity $Q_{\text{ref}} \le 0$ or inputs are non-finite.

1. **Reference Capacity Selection ($Q_{\text{ref}}$, Ah):** User-selectable from (a) first valid cycle discharge capacity, (b) maximum observed discharge capacity, or (c) custom nominal rated capacity (e.g., $2.0\text{ Ah}$ for NASA 18650 cells).
2. **State of Health (SOH, %):**
   $$\text{SOH}\ (\%) = \frac{Q_t}{Q_{\text{ref}}} \times 100$$
3. **Capacity Retention (%):**
   $$\text{Capacity Retention}\ (\%) = \frac{Q_t}{Q_{\text{ref}}} \times 100$$
4. **Capacity Fade (%):**
   $$\text{Capacity Fade}\ (\%) = 100 - \text{Capacity Retention}\ (\%)$$
5. **Absolute Capacity Loss (Ah):**
   $$\Delta Q_{\text{loss}}\ (\text{Ah}) = Q_{\text{ref}} - Q_t$$
6. **Cycle-to-Cycle Change & Average Degradation Rate:**
   $$\text{Step Rate}\ (\text{Ah/cycle}) = \frac{Q_t - Q_{t-1}}{c_t - c_{t-1}}, \qquad \text{Avg. Loss Rate}\ (\text{Ah/cycle}) = \frac{Q_{\text{first}} - Q_{\text{last}}}{c_{\text{last}} - c_{\text{first}}}$$

---

## E. Machine Learning Prediction

Implemented entirely in TypeScript in `src/services/ml/` (`dataPreparation.ts`, `linearRegression.ts`, `polynomialRegression.ts`, `randomForest.ts`, `modelEvaluation.ts`, `predictionService.ts`).

1. **Supported Models:**
   - **Linear Regression (OLS):** Fits $\hat{y} = \beta_0 + \sum_{j=1}^{p} \beta_j x_j$ via normal equations / ridge-stabilized linear algebra.
   - **Polynomial Regression (Degrees 2–4):** Expands cycle index features $[1, c, c^2, \dots, c^d]$ to capture nonlinear capacity-fade curvature.
   - **Deterministic Random Forest Regressor:** Browser-native CART decision-tree ensemble [11] driven by a seeded Mulberry32 PRNG for reproducible bootstrap sampling and feature subsampling.
2. **Feature Selection & Target:** Predicts discharge capacity (Ah) using cycle number and optional mapped covariates (temperature, voltage, current, internal resistance) where available without missing values.
3. **Leakage-Free Validation Methodology:**
   - **Single-Battery Mode:** Strict **chronological splitting** (earliest cycles for training, latest cycles for held-out testing) to prevent future degradation states from leaking into training.
   - **Multi-Battery Mode:** Supports **battery-wise holdout splitting**, training on one subset of cells and testing on completely unseen cells.
4. **Evaluation Metrics (Computed Strictly on Held-Out Test Sets):**
   - **Mean Absolute Error (MAE, Ah):** $\text{MAE} = \frac{1}{m} \sum_{i=1}^{m} |y_i - \hat{y}_i|$
   - **Root Mean Square Error (RMSE, Ah):** $\text{RMSE} = \sqrt{\frac{1}{m} \sum_{i=1}^{m} (y_i - \hat{y}_i)^2}$
   - **Coefficient of Determination ($R^2$):** $R^2 = 1 - \frac{\sum_{i=1}^{m} (y_i - \hat{y}_i)^2}{\sum_{i=1}^{m} (y_i - \bar{y})^2}$
   - **Test Residuals:** $e_i = y_i - \hat{y}_i$ (kept separate from future extrapolation curves).
5. **Explicit Model Limitations:** Higher-degree polynomials can diverge rapidly outside the training cycle window; Random Forest trees produce piecewise-constant predictions beyond the maximum observed training cycle; negative capacity predictions are clamped at $0\text{ Ah}$ with explicit extrapolation warnings.

---

## F. Anomaly Detection & Research Risk Indicators

Implemented in `src/services/anomaly/anomalyDetectionService.ts` and `src/services/anomaly/riskIndicatorService.ts`, evaluated independently per Battery ID and per mapped column.

1. **Z-Score Statistical Outlier Rule ($n \ge 4$, $s > 0$) [14]:**
   $$z_i = \frac{x_i - \mu}{s}, \qquad \text{Flagged if } |z_i| > \tau_z \quad (\text{default } \tau_z = 2.5,\ \text{configurable } 1.5\text{–}4.0)$$
2. **IQR Fence Rule ($n \ge 4$, $\text{IQR} > 0$) [13]:**
   $$\text{Flagged if } x_i < Q_1 - k \cdot \text{IQR} \quad \text{or} \quad x_i > Q_3 + k \cdot \text{IQR} \quad (\text{default } k = 1.5,\ \text{configurable } 1.0\text{–}3.0)$$
3. **Consecutive-Cycle Trend Rules (Strictly Ordered Within Each Battery ID):**
   - **Sudden Capacity Drop:** $\frac{Q_{t-1} - Q_t}{Q_{t-1}} \times 100 \ge 5\%$ (configurable)
   - **Unusual Temperature Rise:** $T_t - T_{t-1} \ge +5\text{ }^\circ\text{C}$
   - **Sudden Resistance Increase:** $\frac{R_t - R_{t-1}}{R_{t-1}} \times 100 \ge +10\%$
   - **Unexpected Voltage Shift:** $|V_t - V_{t-1}| \ge 0.25\text{ V}$
   - **Abnormal Discharge Duration Shift:** $\frac{|\Delta t|}{t_{t-1}} \times 100 \ge 15\%$
4. **Transparent Rule-Based Research Indicators:**
   - `Insufficient Data`: $< 4$ valid observations.
   - `Normal`: $0$ triggered rules.
   - `Monitor`: $1\text{–}2$ moderate anomalies within a single measurement category.
   - `Elevated`: $\ge 3$ triggered anomalies, $\ge 2$ distinct categories affected, or $\ge 1$ high-magnitude deviation ($|z| > \tau_z + 1.0$ or $2\times$ trend threshold).
5. **Scientific Interpretation Boundary:** A statistical anomaly indicator **never proves** imminent battery failure, thermal runaway, or a specific internal chemical defect; anomalies commonly arise from sensor glitches, rest-period capacity recovery, or ambient chamber shifts [12], [14].

---

## G. Data-Centre UPS Simulation & Energy Optimisation

Implemented in `src/services/simulation/` (`batteryEnergyService.ts`, `loadCalculator.ts`, `runtimeCalculator.ts`, `scenarioService.ts`) and `src/services/optimisation/` (`optimisationEngine.ts`, `recommendationEngine.ts`). All outputs are permanently labelled `SIMULATION MODE`.

1. **Energy Cascade Equations:**
   - **Total Nominal Energy (kWh):**
     $$E_{\text{nom}} = N_{\text{packs}} \times E_{\text{pack}}$$
   - **SOH-Adjusted Energy (kWh):**
     $$E_{\text{SOH}} = E_{\text{nom}} \times \frac{\text{SOH}}{100}$$
   - **Available DC Energy (kWh):**
     $$E_{\text{DC}} = E_{\text{SOH}} \times \frac{\max(0,\ \text{SOC} - \text{SOC}_{\min})}{100}$$
   - **Usable AC Energy (kWh):**
     $$E_{\text{AC}} = E_{\text{DC}} \times \frac{\eta_{\text{UPS}}}{100} \times \left(1 - \frac{M_{\text{res}}}{100}\right)$$
     where $\eta_{\text{UPS}}$ is UPS conversion efficiency (%) and $M_{\text{res}}$ is the safety reserve margin (%).
2. **Load Aggregation, UPS Utilization & Estimated Runtime:**
   - **Total Enabled Load (kW):** $P_{\text{load}} = \sum_{k=1}^{6} P_k$ across six categories (CPU/Server, Storage, Networking, Cooling, Lighting, Other), with safety warnings preventing unsafe cooling/critical load shedding.
   - **UPS Load Utilization (%):**
     $$U_{\text{UPS}}\ (\%) = \frac{P_{\text{load}}}{P_{\text{UPS,rated}}} \times 100$$
   - **Estimated Backup Runtime (hours):**
     $$t_{\text{backup}}\ (\text{h}) = \frac{E_{\text{AC}}}{P_{\text{load}}} \qquad (\text{and } t_{\text{min}} = 60 \cdot t_{\text{backup}})$$
3. **Target Runtime Sizing Formula (Required Nominal Battery Energy, kWh):**
   $$E_{\text{nom,req}} = \frac{t_{\text{target}} \times P_{\text{load}}}{\left(\frac{\text{SOH}}{100}\right) \times \left(\frac{\max(0,\ \text{SOC} - \text{SOC}_{\min})}{100}\right) \times \left(\frac{\eta_{\text{UPS}}}{100}\right) \times \left(1 - \frac{M_{\text{res}}}{100}\right)}$$
4. **Scenario Comparisons (Scenarios A–F):** Evaluates Normal Operation, Reduced Non-Critical Load, Higher Battery Capacity, Improved UPS Efficiency, Degraded Battery Condition, and Custom User Configurations against minimum runtime, UPS power limit ($U_{\text{UPS}} \le 100\%$), and reserve-margin constraints.
5. **Simplifying Assumptions:** Assumes constant power draw, flat inverter efficiency across load bands, and linear capacity scaling; omits Peukert C-rate non-linearity, voltage cut-off dynamics, thermal derating, transient surge currents, and manufacturer-specific discharge tables [15].
