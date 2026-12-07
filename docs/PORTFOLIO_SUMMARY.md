# CellSense — Portfolio & Career Launch Kit (Task 012)

- **Project Name:** CellSense — AI-Powered Battery Health Monitoring, Degradation Prediction and Backup Runtime Estimation Platform
- **Category:** Applied Chemistry + Information Technology (Educational Research Prototype)
- **Verified Core Technologies Actually Used:** React 18, TypeScript (Strict Mode), Vite, Tailwind CSS, Recharts, PapaParse, Vitest, React Testing Library, Python 3, NumPy, Pandas, SciPy, Matplotlib, Google Colab, GitHub Actions / GitHub Pages. *(Note: `scikit-learn` is intentionally excluded because all ML regressors in CellSense are implemented natively in TypeScript.)*

---

## 1. Concise GitHub Repository Description
> Zero-cost, browser-native React & TypeScript research platform uniting lithium-ion battery degradation analysis, statistical anomaly screening, leakage-free ML capacity forecasting, and data-centre UPS backup runtime simulation.

## 2. Professional Project Overview
CellSense is an interdisciplinary Applied Chemistry and Information Technology educational prototype built to unify fragmented battery ageing workflows. It pairs a reproducible Python/SciPy preprocessing pipeline for public NASA PCoE lithium-ion `.mat` datasets with a 100% client-side web application that computes State of Health (SOH), capacity fade, rolling degradation rates, Pearson/Spearman correlations, non-destructive Z-score/IQR anomaly indicators, leakage-free browser-native ML forecasts (Linear, Polynomial, and seeded Random Forest), and transparent constant-load data-centre UPS backup simulations across Scenarios A–F.

## 3. Resume Project Entry
**CellSense — Battery Health Analytics & Data-Centre UPS Simulation Platform** *(React, TypeScript, Vite, Recharts, Python, SciPy, Pandas)*
- Engineered a zero-cost, 100% client-side scientific web application across 12 integrated modules to analyse lithium-ion battery ageing, State of Health (SOH), rolling capacity fade, and statistical/trend anomalies without transmitting user datasets off-device.
- Built a reproducible Python/SciPy and Google Colab preprocessing pipeline (`unittest`-verified) converting NASA PCoE `.mat` battery archives into an auditable 12-column CSV schema with non-destructive validation.
- Implemented browser-native Linear, Polynomial, and deterministic seeded Random Forest regressors using leakage-free chronological and battery-wise splits, alongside a constant-load Data Centre UPS Simulator and Energy Optimisation Lab.

## 4. Portfolio Case Study Summary
- **Challenge:** Battery ageing analysis and UPS backup sizing are typically split across disconnected MATLAB scripts, spreadsheets, ML notebooks (often prone to temporal data leakage), and opaque runtime calculators.
- **Architecture:** A zero-backend React + TypeScript SPA backed by pure, testable scientific services and an optional Python/Colab `.mat` preprocessing package, strictly separating measured data, calculated features, predictions, and simulated estimates.
- **Outcome:** A documented, testable academic research prototype with 14 research chapters, 55 viva Q&A, 16 verified IEEE references, and automated GitHub Pages deployment—built transparently as an educational tool rather than a certified industrial BMS.

## 5. LinkedIn Project Announcement Draft
Excited to share **CellSense**, an interdisciplinary Applied Chemistry + Information Technology educational prototype I built to connect lithium-ion battery ageing science with data-centre backup power planning.

What it does—100% in the browser at zero hosting cost:
- Converts NASA PCoE `.mat` battery cycling archives into validated CSVs via a reproducible Python/SciPy & Google Colab pipeline.
- Computes per-battery SOH, capacity fade, rolling OLS degradation rates, Pearson/Spearman correlations, and non-destructive Z-score/IQR anomaly indicators.
- Trains leakage-free browser-native ML models (Linear, Polynomial, Seeded Random Forest) under chronological and battery-wise splits.
- Simulates data-centre UPS backup runtime and Scenarios A–F energy optimisation with permanent `SIMULATION MODE` labelling.

Built with React, TypeScript (strict), Vite, Tailwind CSS, Recharts, PapaParse, and Python/SciPy. Feedback from fellow students, chemistry enthusiasts, and engineers is always welcome!

## 6. 60-Second Elevator Pitch
"CellSense is an educational research web platform I built at the intersection of Applied Chemistry and Information Technology. Lithium-ion batteries power modern data-centre UPS backup systems, but analysing battery ageing, forecasting capacity fade, and estimating backup runtime usually require four disconnected tools. CellSense brings everything into one zero-cost, privacy-preserving browser app—paired with a Python and Google Colab pipeline for public NASA battery datasets. Users can upload cycling CSVs to compute State of Health, inspect non-destructive statistical anomalies, train leakage-free machine learning models right in the browser, and simulate how battery ageing and load management affect data-centre backup runtime."

## 7. 3-Minute Technical Explanation
1. **Data Pipeline (45s):** Explain how NASA PCoE 18650 `.mat` files are inspected dynamically via `scipy.io.loadmat` in Python/Colab, extracted into a standardized 12-column CSV using scalar capacity (or logged trapezoidal current integration fallback), and validated non-destructively in the browser with `PapaParse`.
2. **Electrochemical & Statistical Analytics (45s):** Walk through per-battery isolation, SOH and capacity fade formulas, rolling OLS fade rate, Pearson/Spearman correlation, and Z-score/IQR + consecutive-cycle anomaly detection with raw CSV row inspection—highlighting that CSVs show macroscopic trends rather than microscopic proof.
3. **Leakage-Free ML & UPS Simulation (60s):** Explain why chronological and battery-wise holdout splits prevent temporal leakage for Linear, Polynomial, and seeded Mulberry32 Random Forest models, and walk through the deterministic UPS energy cascade (Nominal $\rightarrow$ SOH $\rightarrow$ DC $\rightarrow$ Usable AC $\rightarrow$ Runtime) across Scenarios A–F.
4. **Engineering Rigor & Boundaries (30s):** Highlight strict TypeScript mode, zero external APIs or user data transmission, automated GitHub Pages CI, and honest educational prototype boundaries.
