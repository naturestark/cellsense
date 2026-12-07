# CellSense — Academic Project Presentation (15 Slides)

**Project Title:** CellSense: AI-Powered Battery Health Monitoring, Degradation Prediction and Backup Runtime Estimation Platform  
**Companion Editable File:** `CellSense_Project_Presentation.pptx`

---

## Slide 1: Title
- **Title:** CellSense: AI-Powered Battery Health Monitoring, Degradation Prediction and Backup Runtime Estimation Platform
- **Subtitle:** An Interdisciplinary Applied Chemistry & Information Technology Educational Research Prototype
- **Metadata:** `[Student Name]` | `[Roll Number]` | `[Department & College Name]` | `[Academic Year]`

## Slide 2: Introduction & Motivation
- Lithium-ion batteries power modern electronics, electric mobility, and data-centre UPS backup banks.
- Repeated cycling and thermal stress drive irreversible capacity fade and impedance growth.
- Mission-critical data centres require predictable backup runtime during utility power outages.
- **CellSense** unifies battery ageing analytics, ML forecasting, and UPS simulation in one zero-cost browser app.

## Slide 3: Problem Statement
- **Fragmented Tools:** Cycling `.mat` unpacking, statistics, ML, and UPS sizing live in disconnected workflows.
- **ML Methodology Pitfalls:** Random cycle splitting causes temporal data leakage and misleading accuracy.
- **Opaque Anomalies:** Raw sensor spikes or capacity rebound can be misread as imminent failure.
- **Data vs. Simulation Blur:** Tools often conflate laboratory measurements with hypothetical pack estimates.

## Slide 4: Research Objectives
1. Ingest and validate authentic lithium-ion cycling datasets (NASA PCoE `.mat` $\rightarrow$ CSV).
2. Compute SOH (%), capacity retention, capacity fade, and per-cycle/rolling degradation rates.
3. Quantify measurement relationships (descriptive stats, Pearson $r$, Spearman $\rho$).
4. Detect statistical (Z-score, IQR) and consecutive-cycle trend anomalies non-destructively.
5. Train & benchmark leakage-free ML models (Linear, Polynomial, Seeded Random Forest).
6. Simulate data-centre UPS backup runtime and energy optimisation (Scenarios A–F).

## Slide 5: Lithium-Ion Battery Fundamentals
- **Core Components:** Graphite anode, lithium transition-metal oxide cathode, $\text{LiPF}_6$ organic electrolyte, microporous separator.
- **Reversible Intercalation:** $\text{Li}^+$ ions shuttle between cathode and anode during charge/discharge cycles.
- **High Energy Density:** Driven by large electrode potential difference ($3.2\text{–}4.2\text{ V}$) and low lithium atomic mass.
- **Chemistry $\rightarrow$ Data:** Voltage, current, temperature, capacity, and impedance become structured time-series logs.

## Slide 6: Battery Degradation & Ageing Modes
- **Loss of Lithium Inventory (LLI):** Cyclable $\text{Li}^+$ consumed by SEI thickening or lithium plating.
- **Loss of Active Material (LAM):** Electrode particle cracking, contact loss, and cathode structural wear.
- **Internal Resistance Rise:** Increases $I \cdot R$ voltage drop, Joule heating ($I^2 R$), and early cut-off.
- **Temperature Sensitivity:** Elevated temperature accelerates SEI growth; $<25\text{ }^\circ\text{C}$ favours lithium plating.
- *Epistemic Note:* Macroscopic CSVs show ageing trends; microscopic mechanisms require EIS/post-mortem proof.

## Slide 7: Dataset & Reproducible Preprocessing Pipeline
- **Source:** NASA Ames PCoE Li-Ion Battery Aging Dataset (`B0005`–`B0018`, 18650 cells, $2.0\text{ Ah}$ rated, $30\%$ EOL fade).
- **Python / Colab Pipeline:** Dynamic SciPy `.mat` inspector (`inspector.py`) $\rightarrow$ 12-column extractor (`extractor.py`) $\rightarrow$ non-destructive QA validator (`validator.py`).
- **Capacity Fidelity:** Uses NASA scalar `Capacity` (Ah); falls back to trapezoidal $\int |I|\,dt / 3600$ only if absent.
- **5 Auditable Outputs:** Standardized CSV, raw extracted CSV, validation report, JSON metadata, Markdown report.

## Slide 8: Scientific Methodology & Core Equations
- **State of Health:** $\text{SOH (\%)} = (Q_t / Q_{\text{ref}}) \times 100$
- **Capacity Fade:** $\text{Fade (\%)} = 100 - \text{Retention (\%)}$
- **Rolling Fade Rate:** $-\text{Cov}(c, Q) / \text{Var}(c)$ over sliding cycle windows
- **Correlations:** Pearson ($r$) & Spearman ($\rho$) for $n \ge 3$ paired observations
- **Zero Fabrication Rule:** Missing/invalid inputs return `"Not available"`—raw CSV rows are never modified.

## Slide 9: CellSense System Architecture
- **100% Client-Side SPA:** React 18 + TypeScript (strict) + Vite + Tailwind CSS + Recharts + PapaParse.
- **Zero Paid Dependencies:** No backend servers, cloud databases, or paid external AI APIs.
- **12 Integrated Routes:** Dashboard, Explorer, Statistics, Degradation, Advanced Analytics, Risk/Anomalies, Prediction Lab, Model Comparison, DC Simulator, Optimisation Lab, Reports, About.
- **Optional Preprocessing:** Free Google Colab notebook (`cellsense_nasa_preprocessing.ipynb`) for `.mat` files.

## Slide 10: Machine Learning & Anomaly Detection
- **Models:** Linear OLS, Polynomial Regression (degrees 2–4), Deterministic Seeded Random Forest.
- **Leakage Prevention:** Strict chronological splitting (single cell) and battery-wise holdout (multi-cell).
- **Metrics:** Held-out MAE, RMSE, $R^2$, and residual plots kept separate from future extrapolation.
- **Anomaly Detection:** Per-battery Z-score ($|z| > 2.5$), Tukey $1.5 \times \text{IQR}$, and consecutive-cycle trend rules yielding `Normal`, `Monitor`, or `Elevated` indicators with raw CSV row inspection.

## Slide 11: Data-Centre UPS Simulation & Energy Optimisation
- **Energy Cascade:** Nominal kWh $\rightarrow$ SOH-Adjusted $\rightarrow$ Available DC ($\text{SOC} - \text{SOC}_{\min}$) $\rightarrow$ Usable AC ($\eta_{\text{UPS}}$ & reserve margin).
- **6-Category Load Manager:** CPU/Server, Storage, Networking, Cooling, Lighting, Other (with cooling safety warnings).
- **Scenarios A–F:** Normal, Reduced Non-Critical Load, Higher Capacity, Improved Efficiency, Degraded Battery, Custom.
- **Permanent Labelling:** All outputs carry `SIMULATION MODE` badges—never presented as live telemetry.

## Slide 12: Verified Results & Pending Empirical Runs
- **Verified Software & Pipeline Checks:** 5/5 Python NASA preprocessing unit tests passed; Task 010 optimisation unit assertions passed; 0 broken imports across 123 TS/TSX files.
- **Verified Simulation Sensitivity (200 kWh Bank, 60 kW Load):** Normal (100% SOH) = $135.4\text{ min}$; Degraded (75% SOH) = $101.5\text{ min}$ ($-25\%$); Non-Critical Load Shed (48 kW) = $169.2\text{ min}$.
- **Pending Empirical NASA Results:** Real capacity curves, correlations, anomaly counts, and held-out ML MAE/RMSE/$R^2$ are marked `[PENDING]` to be populated after running official NASA `.mat` files.

## Slide 13: Applications & Known Limitations
- **Applications:** Undergraduate Applied Chemistry & IT labs, reproducible battery ageing workshops, UPS backup sensitivity education.
- **Limitations:** Not a certified industrial BMS or safety alarm; constant-load UPS model omits Peukert & thermal derating; browser ML omits $dQ/dV$ features; no live hardware telemetry.

## Slide 14: Conclusion & Future Scope
- **Conclusion:** CellSense delivers an end-to-end, zero-cost, scientifically transparent platform uniting battery ageing research and backup energy simulation.
- **Future Scope:** Incremental Capacity ($dQ/dV$) feature extraction, IEEE Std 1184 Peukert/thermal UPS curves, prediction uncertainty intervals, and multi-repository dataset benchmarks.

## Slide 15: References
- Selected verified IEEE references: Saha & Goebel (NASA PCoE, 2007), Tarascon & Armand (Nature, 2001), Goodenough & Park (JACS, 2013), Vetter et al. (JPS, 2005), Birkl et al. (JPS, 2017), Edge et al. (PCCP, 2021), Waldmann et al. (JPS, 2014), Xiong et al. (JPS, 2018), Severson et al. (Nature Energy, 2019), Ng et al. (Nat. Mach. Intell., 2020), Breiman (ML, 2001), Hu et al. (2020), Tukey (1977), Iglewicz & Hoaglin (1993), IEEE Std 1184-2022, Masanet et al. (Science, 2020).
