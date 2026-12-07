# CellSense — Scientific Methodology & Epistemic Boundaries

## 1. Separation of Data Categories
- **Directly Measured Values:** Verbatim CSV entries (cycle index, discharge capacity, temperature, voltage, current, internal resistance).
- **Calculated Values:** SOH, capacity retention, capacity fade, absolute capacity loss, degradation rates, descriptive statistics, and Pearson correlations.
- **Model Predictions:** Held-out test evaluations and future forecasts from Linear, Polynomial, and Random Forest regressors.
- **Simulated Values:** Hypothetical data-centre UPS backup energy and runtime calculations.

## 2. Electrochemistry & Degradation Mechanisms
Capacity fade in lithium-ion cells is commonly linked to SEI layer growth, loss of cyclable lithium (LLI), active electrode particle wear, and electrolyte decomposition. CellSense presents these as educational hypotheses and explicitly notes that macroscopic cycling CSV files alone cannot prove a specific chemical mechanism without dedicated electrochemical diagnostics (e.g., EIS, dQ/dV, or post-mortem analysis).

## 3. Leakage-Free ML Validation
Random row splitting across cycles of the same battery leaks temporal degradation information between train and test sets. CellSense enforces chronological splitting for single batteries and battery-wise holdout splitting for multi-battery datasets.

## 4. Advanced Statistical & Degradation Analytics (Task 008)
- **Pearson ($r$) & Spearman ($\rho$) Correlations:** Computed strictly over paired valid numeric observations ($n \ge 3$); tie-averaged ranks are used for Spearman $\rho$. Correlation never implies causation.
- **Rolling Degradation Rate:** Local ordinary least-squares slope $-\text{Cov}(c, Q)/\text{Var}(c)$ over sliding cycle windows (Ah lost per cycle).
- **Degradation Phase Exploration:** Heuristic rule requiring $n \ge 12$ valid cycles; accelerated degradation is flagged only when the final-25% median rolling fade rate exceeds $1.5\times$ the middle-50% median baseline. Not every battery exhibits three distinct phases.
- **1.5×IQR Outlier Inspection:** Flags values outside $[Q_1 - 1.5 \cdot \text{IQR},\; Q_3 + 1.5 \cdot \text{IQR}]$ ($n \ge 4$) for manual scientific review without deleting raw records.
- **Prediction Residuals:** Evaluated strictly on held-out test cycles ($\text{residual} = y_{\text{actual}} - y_{\text{predicted}}$) and kept strictly separate from future extrapolation.
