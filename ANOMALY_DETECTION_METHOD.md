# CellSense — Anomaly Detection Methodology (Task 009)

## 1. Statistical Outlier Detection (Per Battery, Per Mapped Column)
- **Z-Score Method:** Computes $z_i = (x_i - \mu) / s$ using sample standard deviation $s$. Flags $|z_i| > \text{threshold}$ (default `2.5`, configurable `1.5–4.0`). Skips cleanly when $n < 4$ or $s = 0$.
- **Interquartile Range (IQR) Method:** Computes $Q_1, Q_3, \text{IQR} = Q_3 - Q_1$. Flags values outside $[Q_1 - k \cdot \text{IQR},\; Q_3 + k \cdot \text{IQR}]$ (default $k = 1.5$, configurable `1.0–3.0`). Skips cleanly when $n < 4$ or $\text{IQR} = 0$.

## 2. Consecutive-Cycle Trend Rules
Sorted strictly within each Battery ID (never mixing across batteries):
- **Sudden Capacity Drop:** $(C_{t-1} - C_t)/C_{t-1} \times 100 \ge \text{threshold}$ (default `5%`).
- **Unusual Temperature Increase:** $T_t - T_{t-1} \ge \text{threshold}$ (default `+5 °C`).
- **Sudden Resistance Increase:** $(R_t - R_{t-1})/R_{t-1} \times 100 \ge \text{threshold}$ (default `+10%`).
- **Unexpected Voltage Variation:** $|V_t - V_{t-1}| \ge \text{threshold}$ (default `0.25 V`).
- **Abnormal Discharge Duration Shift:** $|\Delta t|/t_{t-1} \times 100 \ge \text{threshold}$ (default `15%`).

## 3. Data Integrity & Non-Destructive Inspection
Missing or invalid cells are excluded and never trigger false anomalies. Original CSV rows are preserved verbatim and inspectable directly from the Detailed Anomaly Table.
