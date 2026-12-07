# CellSense — Battery Research Risk Indicator Methodology

> **Important Notice:** CellSense is an educational research tool, **not** a certified battery safety system or failure-probability predictor.

## Transparent Rule-Based Indicators
- **Insufficient Data:** Fewer than `4` valid observations available for the selected battery.
- **Normal:** Zero configured statistical or trend anomaly rules triggered.
- **Monitor:** 1–2 moderate anomaly indicators triggered within a single measurement category.
- **Elevated:** 3 or more anomaly indicators triggered, 2+ distinct categories affected, or at least 1 significant deviation (e.g., $|z| > \text{threshold} + 1.0$ or $2\times$ trend threshold).

## Scientific Limitations
Statistical anomalies frequently arise from sensor noise, logging glitches, ambient chamber changes, or rest-period capacity recovery. An anomaly indicator never proves a battery is unsafe, will fail, or suffers from a specific internal chemical degradation mechanism.
