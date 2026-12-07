# Chemistry and Information Technology Integration

**Project Title:** CellSense: AI-Powered Battery Health Monitoring, Degradation Prediction and Backup Runtime Estimation Platform

CellSense is intentionally designed as an interdisciplinary bridge between **Applied Chemistry** (electrochemical energy storage and battery degradation science) and **Information Technology** (browser-native scientific computing, machine learning, and energy systems simulation).

## 1. Applied Chemistry Foundation

A rechargeable lithium-ion cell stores and releases electrical energy through reversible redox and intercalation reactions across four core physical components [2], [3]:

- **Anode (Negative Electrode):** Typically layered graphite ($\text{C}_6$), which hosts intercalated lithium ($\text{Li}_x\text{C}_6$) during charging.
- **Cathode (Positive Electrode):** A lithium transition-metal oxide (such as $\text{LiCoO}_2$ or $\text{LiNi}_x\text{Mn}_y\text{Co}_z\text{O}_2$) or phosphate ($\text{LiFePO}_4$).
- **Electrolyte:** A non-aqueous organic carbonate solvent mixture containing a dissolved lithium salt (commonly $\text{LiPF}_6$) that conducts $\text{Li}^+$ ions while blocking electron flow.
- **Separator:** A microporous polymer membrane preventing internal electrical short circuits between anode and cathode while permitting ionic transport.

### Representative Electrochemical Reactions (Graphite / $\text{LiCoO}_2$ Example)
- **Cathode (Charge $\rightarrow$ / Discharge $\leftarrow$):** $\text{LiCoO}_2 \rightleftharpoons \text{Li}_{1-x}\text{CoO}_2 + x\text{Li}^+ + x e^-$
- **Anode (Charge $\rightarrow$ / Discharge $\leftarrow$):** $6\text{C} + x\text{Li}^+ + x e^- \rightleftharpoons \text{Li}_x\text{C}_6$

### Candidate Electrochemical Degradation Mechanisms
Literature identifies several microscopic processes that explain macroscopic battery ageing [4], [5], [6], [7]:

1. **Solid Electrolyte Interphase (SEI) Formation and Growth:** Because graphite operates below the electrochemical stability window of organic carbonate electrolytes, electrolyte reduction forms a passivating SEI film on the anode. Continued SEI thickening during cycling and storage consumes cyclable lithium and raises interfacial resistance [4].
2. **Loss of Cyclable Lithium Inventory (LLI):** Irreversible lithium consumption via SEI growth or metallic lithium plating reduces the total charge that can shuttle between electrodes [5].
3. **Electrode Structural Degradation (LAM):** Repeated lithium insertion and extraction induce volume changes, mechanical particle cracking, loss of electrical contact, and cathode transition-metal dissolution [4], [5].
4. **Temperature-Dependent Degradation:** Elevated temperatures accelerate parasitic side reactions and SEI growth, whereas low temperatures ($< 25\text{ }^\circ\text{C}$) slow $\text{Li}^+$ diffusion and promote metallic lithium plating during charging [7].
5. **Internal Resistance Growth:** Thickening surface films, electrolyte drying, and contact loss increase ohmic and charge-transfer impedance, causing larger voltage drops ($I \cdot R$), higher Joule heating ($I^2 R$), and earlier cut-off voltage termination [4], [6].

> **Important Scientific Boundary:** In CellSense, these electrochemical mechanisms are presented as **established literature explanations** for observed capacity fade and resistance trends. Macroscopic cycling CSV measurements alone (capacity, voltage, current, temperature) **cannot experimentally prove** which specific microscopic mechanism occurred inside a given cell without dedicated electrochemical diagnostics such as Differential Voltage Analysis (DVA), Incremental Capacity Analysis (ICA), Electrochemical Impedance Spectroscopy (EIS), or post-mortem microscopy [5], [7].

## 2. Information Technology Architecture

Information Technology transforms raw laboratory measurements into interactive, reproducible scientific insights:

- **Web Application Architecture:** React 18 + TypeScript (strict mode) + Vite + Tailwind CSS deliver a responsive, zero-cost client-side Single-Page Application deployable to GitHub Pages with no backend servers or external APIs.
- **Data Extraction & CSV Processing:** Python + SciPy (`python/nasa_preprocessing/`) unpacks binary MATLAB `.mat` structures into a standardized 12-column CSV schema, while browser-native `PapaParse` parses and validates uploaded datasets locally without transmitting user data over the network.
- **Statistical Computing:** Pure TypeScript services compute descriptive metrics, Pearson ($r$) and Spearman ($\rho$) correlations, sliding moving averages, rolling OLS fade rates, Z-score standardization, and Tukey $1.5 \times \text{IQR}$ fences.
- **Machine Learning:** Browser-native Linear Regression, Polynomial Regression (degrees 2–4), and deterministic seeded Random Forest regressors run under leakage-free chronological and battery-wise splits with MAE, RMSE, $R^2$, and residual diagnostics.
- **Visualization, Simulation & Reporting:** Recharts renders multi-panel interactive scientific charts; deterministic UPS calculators model energy cascades and Scenarios A–F; and export services generate print-ready academic reports and CSV tables.

## 3. How Chemistry Measurements Become Computational Data

| Electrochemical Phenomenon | Laboratory Measurement | Structured CSV Field | CellSense Computational Output |
| :--- | :--- | :--- | :--- |
| Cyclable lithium & active host sites | Discharge capacity per cycle | `discharge_capacity_ah` (Ah) | SOH (%), Retention (%), Fade (%), Rolling Fade Rate, ML Forecasts |
| Ohmic & interfacial kinetics | EIS / DC internal resistance | `internal_resistance` ($\Omega$) | Resistance Trend, Correlation with Capacity, Trend Anomaly Flags |
| Thermal kinetics & Joule heating | Cell surface temperature | `temperature` (°C) | Thermal Summary, Correlation ($r, \rho$), Sudden Temp Jump Alerts |
| Electrode potential & polarization | Terminal voltage & current | `voltage` (V), `current` (A) | Validation Checks, Optional ML Covariates, Voltage Shift Alerts |
| Pack-level backup availability | Derived SOH (%) (optional) | User-confirmed SOH transfer | Simulated Usable AC Energy (kWh), Backup Runtime (min), Sizing (kWh) |
