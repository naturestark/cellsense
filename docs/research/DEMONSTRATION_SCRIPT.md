# Live Project Demonstration Script (5–7 Minutes)

**Project Title:** CellSense: AI-Powered Battery Health Monitoring, Degradation Prediction and Backup Runtime Estimation Platform  
**Target Duration:** 6 minutes (flexible between 5 and 7 minutes)  
**Pre-Demo Checklist:** Open CellSense locally (`npm run dev`) or via GitHub Pages in a clean browser tab, and keep a preprocessed NASA `cellsense_battery_data.csv` (and `cellsense_dataset_metadata.json`) ready on the Desktop.

---

## Step 1: Introduction (0:00 – 0:40)
- **Screen:** **Dashboard** (`dashboard`)
- **Talking Points:**
  - Introduce **CellSense**, an interdisciplinary Applied Chemistry + Information Technology educational prototype.
  - State the core problem: battery ageing research and data-centre UPS runtime planning are usually split across disconnected tools.
  - Highlight the zero-cost, 100% browser-native architecture (React, TypeScript strict, Recharts, PapaParse) with no paid APIs or backend servers, and point out the clear distinction between real experimental data and simulated outputs.

## Step 2: Dataset Upload & Validation (0:40 – 1:30)
- **Screen:** **Research Dataset Explorer** (`dataset-explorer`)
- **Actions:** Upload `cellsense_battery_data.csv` (preprocessed from NASA PCoE `.mat` files via our Python/Colab pipeline) and optionally attach `cellsense_dataset_metadata.json`.
- **Talking Points:**
  - Show the 10–20 row preview, the 9-field manual column mapper (with exact-match auto-suggestion for the 12-column CellSense schema), and the non-destructive Validation Report.
  - Emphasize that all CSV parsing happens locally in browser memory and raw rows are never silently deleted.

## Step 3: Battery Health Analysis (1:30 – 2:15)
- **Screen:** **Degradation Analysis** (`degradation-analysis`)
- **Actions:** Select a single Battery ID (e.g., `B0005`) and show the Reference Capacity selector (First Cycle / Max / Custom `2.0 Ah`).
- **Talking Points:**
  - Walk through calculated **SOH (%)**, **Capacity Retention (%)**, **Capacity Fade (%)**, and **Absolute Capacity Loss (Ah)**.
  - Briefly mention the Applied Chemistry context (SEI growth, LLI, impedance rise) while noting that CSV curves show macroscopic ageing rather than microscopic proof.

## Step 4: Degradation Visualisation & Advanced Analytics (2:15 – 3:00)
- **Screen:** **Degradation Analysis** charts $\rightarrow$ **Advanced Analytics** (`advanced-analytics`)
- **Actions:** Scroll through capacity fade, temperature, and resistance plots; show rolling OLS fade rate and Pearson/Spearman correlation matrix.
- **Talking Points:**
  - Highlight multi-battery isolation (never mixing cells) and explain that statistical correlation does not imply causation.

## Step 5: Machine Learning Prediction Lab (3:00 – 3:55)
- **Screen:** **Prediction Lab** (`prediction-lab`) $\rightarrow$ **Model Comparison** (`model-comparison`)
- **Actions:** Select target discharge capacity, choose **Chronological Split** (preventing temporal data leakage), and train **Linear Regression**, **Polynomial Regression**, and **Seeded Random Forest**.
- **Talking Points:**
  - Compare held-out test **MAE**, **RMSE**, and **$R^2$**, and point out the explicit extrapolation warning for future cycles beyond the training range.

## Step 6: Battery Risk & Anomaly Detection (3:55 – 4:35)
- **Screen:** **Battery Risk Analysis** (`battery-risk`)
- **Actions:** Show Z-score (`|z| > 2.5`), IQR (`1.5x`), and consecutive-cycle trend anomaly flags on the chart, then click a row in the Detailed Anomaly Table to inspect the verbatim raw CSV record.
- **Talking Points:**
  - Explain the rule-based research indicator (`Normal`, `Monitor`, `Elevated`) and stress that statistical anomalies do not prove battery failure.

## Step 7: Data Centre UPS Simulator (4:35 – 5:15)
- **Screen:** **Data Centre Simulator** (`data-centre-simulator`)
- **Actions:** Point out the permanent `SIMULATION MODE` banner; optionally demonstrate explicit user-confirmed transfer of a research SOH value; adjust battery packs, SOC window, UPS efficiency, and server load.
- **Talking Points:**
  - Walk through the energy cascade (Nominal $\rightarrow$ SOH-Adjusted $\rightarrow$ DC $\rightarrow$ Usable AC Energy $\rightarrow$ Estimated Runtime).

## Step 8: Energy Optimisation Lab (5:15 – 5:55)
- **Screen:** **Energy Optimisation Lab** (`energy-optimisation`)
- **Actions:** Toggle **Scenarios A–F** (Normal, Reduced Non-Critical Load, Higher Capacity, Improved UPS Efficiency, Degraded Battery) and show the **Required Nominal Battery Energy (kWh)** sizing calculation and safety warning against shedding cooling loads.
- **Talking Points:**
  - Show how a 25% SOH drop reduces simulated runtime proportionally and how engineering recommendations remain rule-based and transparent.

## Step 9: Research Reports & Conclusion (5:55 – 6:30)
- **Screen:** **Research Reports** (`research-reports`)
- **Talking Points:**
  - Show live print-ready report synthesis and CSV export.
  - Conclude with educational value, key limitations (simplified UPS physics, non-certified prototype), and invite viva questions.

---

## Fallback Demonstration Plan (If a Dataset, Browser, or Module Fails Live)

1. **Missing or Unpreprocessed NASA CSV:** Immediately use the **Data Centre Simulator** (`data-centre-simulator`) and **Energy Optimisation Lab** (`energy-optimisation`), which operate deterministically with zero external file dependencies, while explaining the NASA preprocessing workflow using `docs/research/SYSTEM_ARCHITECTURE.md` and `notebooks/cellsense_nasa_preprocessing.ipynb`.
2. **Local Dev Server / Network Failure:** Switch to the pre-exported static screenshots, the editable PowerPoint deck (`CellSense_Project_Presentation.pptx`), or open the pre-built `dist/` bundle locally via `npm run preview`.
3. **Browser Parsing or Chart Render Glitch:** Click the `ErrorBoundary` reset button or refresh the page; demonstrate the unit test suite (`npm test` and `python3 -m unittest`) to verify calculation correctness directly in the terminal.
