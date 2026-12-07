# CellSense: AI-Powered Battery Health Monitoring, Degradation Prediction and Backup Runtime Estimation Platform

## 1. Cover Page

**Project Title:** CellSense: AI-Powered Battery Health Monitoring, Degradation Prediction and Backup Runtime Estimation Platform  
**Project Domain:** Applied Chemistry & Information Technology  
**Submitted By:** `[Student Name]`  
**Roll Number:** `[Roll Number]`  
**Division:** `[Division]`  
**Department:** `[Department Name]`  
**Institution:** `[College / University Name]`  
**Academic Year:** `[Academic Year, e.g., 2026–2027]`  
**Project Guide:** `[Guide Name, Designation]`  

> *Note: CellSense is an educational research prototype developed for academic study and is not a certified industrial battery management or safety monitoring system.*

<!-- pagebreak -->

## 2. Certificate (Placeholder)

This is to certify that the project report entitled **"CellSense: AI-Powered Battery Health Monitoring, Degradation Prediction and Backup Runtime Estimation Platform"** is a bonafide record of academic project work carried out by **`[Student Name]`** (Roll No.: `[Roll Number]`, Division: `[Division]`) in partial fulfilment of the requirements for `[Degree / Course Name]` at **`[College / University Name]`** during the academic year **`[Academic Year]`**.

| Role | Name | Signature & Date |
| :--- | :--- | :--- |
| Project Guide | `[Guide Name]` | _______________________ |
| Head of Department | `[HOD Name]` | _______________________ |
| External / Internal Examiner | `[Examiner Name]` | _______________________ |

*Institutional stamp and official signatures must be added by the college after formal evaluation.*

<!-- pagebreak -->

## 3. Declaration (Placeholder)

I, **`[Student Name]`** (Roll No.: `[Roll Number]`), hereby declare that the project work entitled **"CellSense: AI-Powered Battery Health Monitoring, Degradation Prediction and Backup Runtime Estimation Platform"** submitted to **`[Department Name, College / University Name]`** is an original academic work carried out under the guidance of **`[Guide Name]`**. All third-party datasets, open-source software libraries, and published literature sources used in this report are duly cited, and no experimental results or references have been fabricated.

**Student Signature:** _______________________  
**Name:** `[Student Name]`  
**Date:** `[Date of Submission]`  
**Place:** `[City]`

<!-- pagebreak -->

## 4. Acknowledgement

I express my sincere gratitude to **`[Guide Name]`**, `[Designation]`, `[Department Name]`, for continuous academic guidance, constructive feedback, and encouragement throughout this interdisciplinary project. I also thank **`[HOD Name]`**, Head of Department, and the faculty of `[College / University Name]` for providing the academic environment to explore the intersection of Applied Chemistry and Information Technology.

I gratefully acknowledge the NASA Ames Prognostics Center of Excellence (PCoE) for making public lithium-ion battery ageing datasets available for educational research [1], as well as the open-source communities behind React, TypeScript, Vite, Tailwind CSS, Recharts, PapaParse, Python, and SciPy. Finally, I thank my family and peers for their support.

<!-- pagebreak -->

## 5. Abstract

Lithium-ion batteries have become the dominant electrochemical energy storage technology across portable electronics, electric mobility, and stationary backup infrastructure owing to their high energy density, long cycle life, and low self-discharge. However, repeated charge–discharge cycling and thermal exposure inevitably cause capacity fade, internal resistance growth, and loss of State of Health (SOH). Monitoring battery health accurately is critical for mission-critical environments such as data centres, where Uninterruptible Power Supply (UPS) battery banks must deliver predictable backup runtime during grid disturbances. Existing analysis workflows are frequently fragmented across separate laboratory scripts, statistical spreadsheets, and disconnected sizing calculators.

This project presents **CellSense**, an educational, zero-cost, browser-native web platform built with React, TypeScript, Tailwind CSS, and Recharts, paired with a reproducible Python and Google Colab preprocessing pipeline for public NASA Prognostics Center of Excellence (PCoE) lithium-ion battery ageing MATLAB (`.mat`) datasets. The platform converts raw laboratory cycling records into a validated 12-column CSV schema while preserving original measurements. Within the browser, CellSense computes SOH, capacity retention, capacity fade, per-cycle and rolling degradation rates, Pearson and Spearman correlations, and non-destructive Z-score and Interquartile Range (IQR) anomaly indicators. For capacity forecasting, it trains deterministic Linear Regression, Polynomial Regression, and seeded Random Forest models under leakage-free chronological and battery-wise holdout splits, evaluated via MAE, RMSE, and R<sup>2</sup>. Finally, CellSense integrates a transparent Data Centre UPS Simulator and Energy Optimisation Lab to estimate hypothetical backup runtime and required nominal energy across configurable load profiles and operating scenarios.

CellSense is intended as an interdisciplinary Applied Chemistry and Information Technology educational research prototype. All UPS runtime and optimisation outputs represent simplified constant-load simulations rather than real data-centre telemetry, and empirical NASA dataset metrics must be populated from user-executed laboratory runs before drawing quantitative experimental conclusions.

<!-- pagebreak -->

## 6. Table of Contents

[TOC]

<!-- pagebreak -->

## 7. Introduction

Stationary energy storage and Uninterruptible Power Supply (UPS) systems form the resilience backbone of modern data centres, hospitals, and telecommunications networks. Lithium-ion batteries have gained rapid adoption in these environments due to higher energy density, longer cycle life, and faster recharge capability compared with conventional lead-acid batteries [2], [3]. Yet every lithium-ion cell experiences irreversible ageing over repeated cycles and calendar time, reducing usable capacity and increasing internal resistance [4], [5].

Understanding battery ageing requires connecting electrochemical principles (such as Solid Electrolyte Interphase growth, loss of cyclable lithium, and thermal stress) with rigorous quantitative data analysis, statistical anomaly screening, and predictive machine learning. At the same time, translating cell-level health metrics into practical backup runtime estimates requires transparent power-system modelling. **CellSense** bridges these domains inside a single, accessible, zero-cost web application tailored for undergraduate and postgraduate Applied Chemistry and Information Technology research.

## 8. Problem Statement

Students and junior researchers analysing battery degradation and backup power resilience face four recurring barriers:

- **Fragmented Toolchains:** Unpacking laboratory MATLAB `.mat` files, computing SOH, screening outliers, training machine learning models, and estimating UPS runtime typically require four or more separate tools.
- **Temporal Data Leakage in ML:** Randomly splitting charge–discharge cycles of the same battery into training and testing partitions leaks future ageing information and produces artificially optimistic accuracy scores [10].
- **Opaque Anomaly Interpretation:** Sensor glitches, chamber temperature resets, and rest-period capacity rebound are frequently misclassified as battery failure when raw rows cannot be inspected non-destructively [12], [14].
- **Conflation of Measured Data and Simulated Infrastructure:** Many dashboards blur real laboratory measurements with hypothetical pack-level runtime estimates, hiding critical assumptions regarding SOH, usable State of Charge (SOC), UPS efficiency, and reserve margins.

CellSense addresses these gaps by unifying reproducible preprocessing, statistical analysis, anomaly detection, leakage-free ML forecasting, and transparent UPS simulation in one client-side web platform.

## 9. Objectives and Research Questions

### 9.1 Research Objectives
1. Study lithium-ion battery ageing using authentic public research datasets (NASA PCoE `.mat` converted to standardized CSV).
2. Analyse capacity fade, capacity retention, and State of Health (SOH) per battery without mixing cells.
3. Investigate statistical relationships among capacity, temperature, voltage, current, and internal resistance.
4. Apply transparent statistical and consecutive-cycle trend rules (Z-score, IQR, step thresholds) to flag unusual observations non-destructively.
5. Develop and train browser-native machine learning models (Linear Regression, Polynomial Regression, deterministic Random Forest) for discharge capacity forecasting.
6. Benchmark models using held-out MAE, RMSE, R<sup>2</sup>, and residual diagnostics under chronological and battery-wise splits.
7. Simulate data-centre UPS battery pack configurations and six electrical load categories.
8. Estimate hypothetical backup runtime and required nominal energy across Scenarios A–F.
9. Integrate all modules into a single zero-cost React + TypeScript web platform with exportable reports.

### 9.2 Research Questions and Status
- **RQ1:** How does discharge capacity change with cycle number? *(Tool implemented; empirical NASA run pending).*
- **RQ2:** How is temperature associated with battery degradation indicators? *(Tool implemented; empirical NASA run pending; correlation does not prove causation).*
- **RQ3:** How does internal resistance evolve during ageing? *(Tool implemented; empirical NASA EIS run pending).*
- **RQ4:** How effectively can Linear, Polynomial, and Random Forest models estimate future discharge capacity without temporal leakage? *(Tool implemented; empirical NASA run pending).*
- **RQ5:** How do SOH, SOC, load, UPS efficiency, and reserve margin affect estimated backup runtime? *(Answered deterministically via verified simulation equations; simulated, not measured).*

## 10. Literature Review

1. **Lithium-Ion Battery Fundamentals:** Rechargeable lithium-ion cells operate through reversible Li<sup>+</sup> intercalation between a graphite anode and a transition-metal oxide or phosphate cathode across a non-aqueous organic carbonate electrolyte and microporous separator [2], [3].
2. **Charging and Discharging:** Charging drives Li<sup>+</sup> into the anode under CC–CV control; discharging reverses ionic transport to deliver electrical work until the lower cut-off voltage is reached [1], [2].
3. **Ageing and Degradation:** Vetter *et al.* [4] reviewed SEI growth, electrolyte decomposition, active material wear, and lithium plating. Birkl *et al.* [5] established experimental proof clustering these mechanisms into Loss of Lithium Inventory (LLI) and Loss of Active Material at the negative and positive electrodes (LAM<sub>NE</sub>, LAM<sub>PE</sub>). Edge *et al.* [6] highlighted coupled feedback loops among mechanical, thermal, and chemical ageing pathways.
4. **Capacity Fade & SOH:** Xiong *et al.* [8] categorized SOH estimation into direct measurements, model-based adaptive filters, and data-driven machine learning. NASA PCoE benchmarks commonly define end-of-life (EOL) at 30% capacity fade (2.0 Ah to 1.4 Ah) [1].
5. **Internal Resistance:** Rising ohmic and charge-transfer resistance causes voltage drop (I × R), Joule heating (I<sup>2</sup>R), and earlier cut-off termination, reducing usable capacity under load [4], [5], [6].
6. **Temperature Effects:** Waldmann *et al.* [7] demonstrated via post-mortem analysis that temperatures below 25 °C favour lithium plating, whereas temperatures above 25 °C accelerate SEI thickening and cathode degradation.
7. **Statistical Analysis & Outliers:** Classical exploratory rules—Tukey's 1.5 × IQR fence [13] and Z-score standardization [14]—provide interpretable outlier screening without altering raw experimental measurements.
8. **Machine Learning Prediction:** Severson *et al.* [9] predicted cycle life from early discharge voltage features, while Ng *et al.* [10] reviewed data-driven SOH models including Random Forests [11], stressing leakage-free validation and extrapolation caution.
9. **Anomaly Detection:** Hu *et al.* [12] reviewed battery fault features and diagnosis procedures, noting that threshold and statistical flags must be interpreted carefully against sensor noise and test artifacts.
10. **Data-Centre UPS Backup Energy:** Masanet *et al.* [16] examined global data-centre energy efficiency, while IEEE Std 1184-2022 [15] provides engineering guidance on stationary UPS battery selection, ageing allowance, efficiency, and testing.

## 11. Scientific Background

CellSense bridges macroscopic laboratory measurements with electrochemical concepts. Representative graphite / LiCoO<sub>2</sub> half-reactions are:

- **Cathode (Charge → / Discharge ←):** LiCoO<sub>2</sub> ⇌ Li<sub>1−x</sub>CoO<sub>2</sub> + xLi<sup>+</sup> + xe<sup>−</sup>
- **Anode (Charge → / Discharge ←):** 6C + xLi<sup>+</sup> + xe<sup>−</sup> ⇌ Li<sub>x</sub>C<sub>6</sub>

While capacity fade and impedance rise are well-documented macroscopic signatures of SEI growth, LLI, and LAM [4], [5], CellSense explicitly communicates that standard cycling CSV files cannot experimentally confirm which microscopic mechanism dominated inside a cell without electrochemical diagnostics such as EIS, dQ/dV, or post-mortem microscopy.

## 12. Scientific Methodology

### 12.1 Dataset Acquisition & Preprocessing
- **Source:** NASA Ames PCoE Li-Ion Battery Aging Datasets (`B0005`–`B0018`, `.mat` format, 18650 cells, 2.0 Ah rated) [1].
- **Python Pipeline (`python/nasa_preprocessing/`):** `inspector.py` dynamically inspects `.mat` structures via `scipy.io.loadmat` without hardcoding battery IDs; `extractor.py` maps `charge`, `discharge`, and `impedance` profiles to a 12-column schema using scalar `Capacity` (Ah) directly or trapezoidal integration `∫|I(t)|dt / 3600` as a logged fallback; `validator.py` performs non-destructive QA checks; `exporter.py` generates five auditable files including verbatim `cellsense_raw_extracted.csv`.
- **Browser Ingestion:** `PapaParse` parses uploaded CSVs locally; users review and confirm 9 semantic column mappings; `datasetValidator.ts` flags missing, duplicate, or non-finite rows without deleting originals.

### 12.2 Statistical & Battery Health Equations
For valid finite discharge capacity Q<sub>t</sub> (Ah) and user-selected reference capacity Q<sub>ref</sub> > 0 (Ah):

- **State of Health (%):** SOH = (Q<sub>t</sub> / Q<sub>ref</sub>) × 100
- **Capacity Retention (%):** Retention = (Q<sub>t</sub> / Q<sub>ref</sub>) × 100
- **Capacity Fade (%):** Fade = 100 − Retention
- **Absolute Capacity Loss (Ah):** ΔQ<sub>loss</sub> = Q<sub>ref</sub> − Q<sub>t</sub>
- **Rolling OLS Fade Rate (Ah/cycle):** Fade Rate = −Cov(c, Q) / Var(c) over sliding cycle windows
- **Correlations (n ≥ 3):** Pearson linear correlation r and tie-averaged Spearman rank correlation ρ

### 12.3 Machine Learning & Anomaly Detection
- **Models:** Linear OLS, Polynomial Regression (degrees 2–4), and deterministic seeded Random Forest (Mulberry32 PRNG) [11].
- **Leakage Prevention:** Strict chronological splitting for single batteries and battery-wise holdout splitting for multi-battery datasets.
- **Metrics (Held-Out Test Set):** MAE = (1/m) Σ|y<sub>i</sub> − ŷ<sub>i</sub>|, RMSE = √[(1/m) Σ(y<sub>i</sub> − ŷ<sub>i</sub>)<sup>2</sup>], and R<sup>2</sup> = 1 − [Σ(y<sub>i</sub> − ŷ<sub>i</sub>)<sup>2</sup> / Σ(y<sub>i</sub> − ȳ)<sup>2</sup>].
- **Anomaly Detection (Per Battery, n ≥ 4):** Z-score (|z<sub>i</sub>| = |(x<sub>i</sub> − μ)/s| > 2.5 default) [14], Tukey IQR fence ([Q<sub>1</sub> − 1.5×IQR, Q<sub>3</sub> + 1.5×IQR]) [13], and consecutive-cycle step rules (capacity drop ≥ 5%, temperature jump ≥ +5 °C, resistance jump ≥ +10%, voltage shift ≥ 0.25 V, duration shift ≥ 15%), aggregated into `Normal`, `Monitor`, `Elevated`, or `Insufficient Data` indicators.

### 12.4 Data-Centre UPS Simulation & Energy Optimisation
All simulator equations are permanently labelled `SIMULATION MODE`:

- **Total Nominal Energy (kWh):** E<sub>nom</sub> = N<sub>packs</sub> × E<sub>pack</sub>
- **SOH-Adjusted Energy (kWh):** E<sub>SOH</sub> = E<sub>nom</sub> × (SOH / 100)
- **Available DC Energy (kWh):** E<sub>DC</sub> = E<sub>SOH</sub> × max(0, SOC − SOC<sub>min</sub>) / 100
- **Usable AC Energy (kWh):** E<sub>AC</sub> = E<sub>DC</sub> × (η<sub>UPS</sub> / 100) × (1 − M<sub>res</sub> / 100)
- **Total Enabled Load (kW):** P<sub>load</sub> = Σ P<sub>k</sub> across six categories (CPU/Server, Storage, Networking, Cooling, Lighting, Other)
- **Estimated Backup Runtime (h):** t<sub>backup</sub> = E<sub>AC</sub> / P<sub>load</sub>
- **UPS Load Utilization (%):** U<sub>UPS</sub> = (P<sub>load</sub> / P<sub>UPS,rated</sub>) × 100
- **Required Nominal Energy (kWh):** E<sub>nom,req</sub> = (t<sub>target</sub> × P<sub>load</sub>) / [(SOH/100) × (Usable SOC/100) × (η<sub>UPS</sub>/100) × (1 − M<sub>res</sub>/100)]

## 13. System Requirements

| Requirement Category | Specification |
| :--- | :--- |
| Frontend Framework | React 18.3, TypeScript 5.6 (strict mode), Vite 5.4, Tailwind CSS 3.4 |
| Visualization & Parsing | Recharts 2.13, Lucide React 0.460, PapaParse 5.4 |
| Testing Stack | Vitest 2.1, React Testing Library 16.0, Python `unittest` |
| Preprocessing (Optional) | Python 3.10+, SciPy, NumPy, Pandas (or free Google Colab) |
| Hosting & Infrastructure | Zero-cost static hosting (GitHub Pages via GitHub Actions); no backend or paid APIs |
| Client Browser | Any modern Chromium, Firefox, or Safari browser (≥ 4 GB RAM recommended) |

## 14. System Architecture

CellSense operates as a **100% client-side Single-Page Application** with an optional offline/Colab Python preprocessing stage. There are no backend servers, databases, or external AI APIs.

1. **Preprocessing Layer (`python/nasa_preprocessing/`):** Converts NASA `.mat` files into 12-column CSV and JSON provenance metadata.
2. **State & Routing Layer (`src/App.tsx`, `src/utils/navigation.ts`):** Manages 12 routes (`dashboard`, `dataset-explorer`, `statistical-analysis`, `degradation-analysis`, `advanced-analytics`, `battery-risk`, `prediction-lab`, `model-comparison`, `data-centre-simulator`, `energy-optimisation`, `research-reports`, `about`) wrapped in an `ErrorBoundary`.
3. **Pure Scientific Services (`src/services/`):** Decoupled TypeScript services for CSV parsing, validation, SOH/degradation, correlations, rolling OLS, anomaly detection, ML training/evaluation, UPS simulation, energy optimisation, and reporting.
4. **Presentation Layer (`src/pages/`, `src/components/`):** Responsive dark-navy sidebar, mobile drawer, interactive Recharts plots, raw CSV row inspectors, and print/CSV exports.

*(All 8 detailed Mermaid architecture and workflow diagrams are maintained in `docs/research/SYSTEM_ARCHITECTURE.md`.)*

## 15. Implementation Summary (Tasks 001–010)

| Task | Module / Deliverable | Key Implemented Capabilities |
| :---: | :--- | :--- |
| 001 | Website Foundation | Responsive AppShell, 12-route navigation, Chemistry context, About page |
| 002 | Dataset Explorer | Browser-only PapaParse CSV upload, 9-field column mapper, validation report |
| 003 | Degradation Analysis | Per-battery SOH, retention, fade, absolute loss, reference capacity selector |
| 004 | ML Prediction Lab | Linear OLS, Polynomial (2–4), Seeded RF, chronological/battery-wise splits |
| 005 | Data Centre Simulator | Constant-load UPS energy cascade, permanent `SIMULATION MODE` banner |
| 006 | Integration & Deployment | Live Dashboard, print/CSV Research Reports, ErrorBoundary, GitHub Pages CI |
| 007 | NASA Preprocessing | Python/SciPy `.mat` pipeline, Google Colab notebook, provenance panel |
| 008 | Advanced Analytics | Pearson/Spearman matrix, rolling OLS fade rate, phase heuristics, residuals |
| 009 | Risk & Anomaly Detection | Z-score, IQR, consecutive-cycle rules, `Normal`/`Monitor`/`Elevated` indicators |
| 010 | Energy Optimisation Lab | Multi-config comparison, 6-category load manager, Scenarios A–F, sizing solver |

## 16. Results and Discussion

> **Integrity Notice:** Repository software checks and deterministic simulation outputs below are verified. Empirical NASA laboratory metrics are marked **`[PENDING]`** until the student runs official NASA `.mat` files through the pipeline.

### 16.1 Verified Software & Pipeline Checks
- **Python NASA Preprocessing Tests (`python/tests/test_nasa_pipeline.py`):** Passed **5 / 5** unit tests (`0.043s`) covering dynamic `.mat` inspection, primary scalar capacity extraction, trapezoidal integration fallback, unsupported `RW*` rejection, and validation reporting.
- **Task 010 Optimisation Unit Assertions (Node.js):** All energy cascade, target sizing, scenario comparison, and safety recommendation assertions passed.
- **Static Repository Audit:** 123 TypeScript/TSX files verified with 0 broken relative imports and 0 external network calls.
- **Local Build & Vitest Verification:** Because outbound internet access and `npm install` are disabled in the development sandbox, `npm install`, `npx tsc --noEmit`, `npx vitest run`, and `npm run build` must be executed locally before college submission.

### 16.2 Empirical NASA Dataset Results (Pending User Execution)

| Battery ID | Valid Cycles (n) | Initial Q (Ah) | Final Q (Ah) | Final SOH (%) | Best Held-Out ML RMSE (Ah) | Anomaly Indicator | Data Origin |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `B0005` | `[Pending]` | `[Pending]` | `[Pending]` | `[Pending]` | `[Pending]` | `[Pending]` | Measured / Calc. |
| `B0006` | `[Pending]` | `[Pending]` | `[Pending]` | `[Pending]` | `[Pending]` | `[Pending]` | Measured / Calc. |
| `B0007` | `[Pending]` | `[Pending]` | `[Pending]` | `[Pending]` | `[Pending]` | `[Pending]` | Measured / Calc. |
| `B0018` | `[Pending]` | `[Pending]` | `[Pending]` | `[Pending]` | `[Pending]` | `[Pending]` | Measured / Calc. |

### 16.3 Verified Deterministic UPS Simulation Results (Simulated)
Configuration: 10 × 20 kWh = 200 kWh nominal bank, 100 kW rated UPS, SOC = 95%, Min SOC = 15%, Reserve = 10%, Base Load = 60 kW:

| Scenario | SOH (%) | UPS Eff. (%) | Load (kW) | Usable AC (kWh) | Est. Runtime (min) | Data Origin |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| A: Normal Operation | 100 | 94 | 60.0 | 135.36 | 135.4 | Simulated |
| B: Reduced Non-Critical Load | 100 | 94 | 48.0 | 135.36 | 169.2 | Simulated |
| C: Higher Capacity (+2 Packs) | 100 | 94 | 60.0 | 162.43 | 162.4 | Simulated |
| D: Improved UPS Efficiency | 100 | 97 | 60.0 | 139.68 | 139.7 | Simulated |
| E: Degraded Battery Condition | 75 | 94 | 60.0 | 101.52 | 101.5 | Simulated |

## 17. Chemistry and IT Integration

Applied Chemistry explains *why* lithium-ion cells lose capacity and gain impedance (SEI growth, LLI, LAM, lithium plating under cold charging, thermal side reactions [4]–[7]). Information Technology provides *how* laboratory measurements become auditable datasets, statistical summaries, non-destructive anomaly alerts, leakage-free ML forecasts, and interactive UPS sizing simulations. CellSense preserves this interdisciplinary boundary by framing microscopic chemistry as literature context while computing strictly from measurable CSV columns.

## 18. Applications

- **Academic Laboratories:** Interactive teaching platform for Applied Chemistry, Energy Storage, and Data Science courses.
- **Reproducible Student Research:** Standardized `.mat` → CSV pipeline and leakage-free ML evaluation workflow.
- **Preliminary Backup Power Education:** Visual sensitivity training on how SOH degradation, SOC limits, UPS efficiency, and non-critical load management affect backup runtime.

## 19. Limitations

1. **Educational Prototype Only:** Not a certified industrial BMS, safety alarm, or IEEE Std 1184-compliant production UPS engineering tool.
2. **Simplified UPS Physics:** Constant-load equations omit Peukert C-rate effects, terminal voltage cut-off curves, ambient temperature derating, and partial-load inverter curves [15].
3. **Macroscopic Data Scope:** Cycling CSV files cannot prove microscopic electrochemical failure mechanisms without EIS or post-mortem diagnostics [5].
4. **No Live Hardware Telemetry:** Operates strictly on static uploaded CSV files and user-entered simulation parameters.

## 20. Future Scope

- Implement Incremental Capacity Analysis (dQ/dV) and Differential Voltage Analysis (dV/dQ) for chemistry-linked degradation features [5].
- Add multi-repository preprocessing support (CALCE, Oxford, MIT/Stanford fast-charging datasets [9]).
- Incorporate Peukert discharge curves, temperature derating, and partial-load UPS efficiency curves per IEEE Std 1184-2022 [15].
- Introduce prediction uncertainty intervals (bootstrap/quantile bounds) alongside point ML forecasts.

## 21. Conclusion

CellSense successfully integrates reproducible NASA battery dataset preprocessing, quantitative SOH and degradation analysis, statistical anomaly detection, leakage-free browser-native machine learning, and transparent data-centre UPS energy simulation into a single zero-cost web platform. By strictly separating measured data, calculated metrics, model predictions, and simulated estimates, it provides a rigorous, transparent foundation for interdisciplinary Applied Chemistry and Information Technology education.

## 22. References (IEEE Style)

[1] B. Saha and K. Goebel, "Battery Data Set," NASA Ames Prognostics Data Repository, NASA Ames Research Center, Moffett Field, CA, USA, 2007. Available: https://www.nasa.gov/intelligent-systems-division/discovery-and-systems-health/pcoe/pcoe-data-set-repository/

[2] J. M. Tarascon and M. Armand, "Issues and challenges facing rechargeable lithium batteries," *Nature*, vol. 414, no. 6861, pp. 359–367, Nov. 2001, doi: 10.1038/35104644.

[3] J. B. Goodenough and K.-S. Park, "The Li-Ion Rechargeable Battery: A Perspective," *J. Am. Chem. Soc.*, vol. 135, no. 4, pp. 1167–1176, Jan. 2013. Available: https://pubs.acs.org/jacsat/article/135/4/1167/1338423/The-Li-Ion-Rechargeable-Battery-A-Perspective

[4] J. Vetter *et al.*, "Ageing mechanisms in lithium-ion batteries," *J. Power Sources*, vol. 147, pp. 269–281, Sep. 2005, doi: 10.1016/j.jpowsour.2005.01.006.

[5] C. R. Birkl *et al.*, "Degradation diagnostics for lithium ion cells," *J. Power Sources*, vol. 341, pp. 373–386, Feb. 2017, doi: 10.1016/j.jpowsour.2016.12.011.

[6] J. S. Edge *et al.*, "Lithium ion battery degradation: what you need to know," *Phys. Chem. Chem. Phys.*, vol. 23, no. 14, pp. 8200–8221, Apr. 2021, doi: 10.1039/D1CP00359C.

[7] T. Waldmann *et al.*, "Temperature dependent ageing mechanisms in Lithium-ion batteries – A Post-Mortem study," *J. Power Sources*, vol. 262, pp. 129–135, Sep. 2014, doi: 10.1016/j.jpowsour.2014.03.112.

[8] R. Xiong, L. Li, and J. Tian, "Towards a smarter battery management system: A critical review on battery state of health monitoring methods," *J. Power Sources*, vol. 405, pp. 18–29, Nov. 2018, doi: 10.1016/j.jpowsour.2018.10.019.

[9] K. A. Severson *et al.*, "Data-driven prediction of battery cycle life before capacity degradation," *Nature Energy*, vol. 4, pp. 383–391, May 2019, doi: 10.1038/s41560-019-0356-8.

[10] M.-F. Ng, J. Zhao, Q. Yan, G. J. Conduit, and Z. W. Seh, "Predicting the state of charge and health of batteries using data-driven machine learning," *Nature Machine Intelligence*, Mar. 2020, doi: 10.1038/s42256-020-0156-7.

[11] L. Breiman, "Random Forests," *Machine Learning*, vol. 45, no. 1, pp. 5–32, Oct. 2001, doi: 10.1023/A:1010933404324.

[12] X. Hu, K. Zhang, K. Liu, X. Lin, S. Dey, and S. Onori, "Advanced Fault Diagnosis for Lithium-Ion Battery Systems: A Review of Fault Mechanisms, Fault Features, and Diagnosis Procedures," Sep. 2020. Available: https://pangea.stanford.edu/ERE/pdf/OnoriPDF/Journals/48.pdf

[13] J. W. Tukey, *Exploratory Data Analysis*. Reading, MA, USA: Addison-Wesley, 1977.

[14] B. Iglewicz and D. C. Hoaglin, *How to Detect and Handle Outliers*, vol. 16. Milwaukee, WI, USA: ASQC Quality Press, 1993, ISBN 0-87389-247-X.

[15] IEEE, *IEEE Guide for Batteries for Uninterruptible Power Supply Systems*, IEEE Std 1184-2022, May 2022.

[16] E. Masanet *et al.*, "Recalibrating global data center energy-use estimates," *Science*, vol. 367, no. 6481, p. 984, Feb. 2020. Available: https://datacenters.lbl.gov/sites/default/files/Masanet_et_al_Science_2020.full_.pdf

## 23. Appendices

- **Appendix A — Companion Research Documents (`docs/research/`):** `ABSTRACT.md`, `PROBLEM_STATEMENT.md`, `OBJECTIVES_AND_RESEARCH_QUESTIONS.md`, `LITERATURE_REVIEW.md`, `SCIENTIFIC_METHODOLOGY.md`, `SYSTEM_ARCHITECTURE.md`, `RESULTS_AND_DISCUSSION.md`, `CHEMISTRY_IT_INTEGRATION.md`, `CONCLUSION_AND_FUTURE_SCOPE.md`, `IEEE_REFERENCES.md`, `VIVA_QUESTIONS.md` (55 Q&A), `DEMONSTRATION_SCRIPT.md`, and `PRESENTATION.md` (15 slides).
- **Appendix B — Local Verification Commands:** `npm install` → `npx tsc --noEmit` → `npx vitest run` → `npm run build` → `python3 -m unittest discover -s python/tests -v`.
- **Appendix C — Empirical NASA Data Collection Checklist:** Download `B0005.mat`–`B0018.mat` from NASA PCoE [1], execute `notebooks/cellsense_nasa_preprocessing.ipynb` in Google Colab, upload `cellsense_battery_data.csv` into CellSense, capture screenshots of Degradation, Prediction Lab, Risk Analysis, and Simulator screens, and replace all `[Pending]` entries in Chapter 16.
