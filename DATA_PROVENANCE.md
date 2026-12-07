# CellSense — Data Provenance & Lineage Policy

CellSense strictly separates five data layers across both the Python preprocessing pipeline and the browser web application:

1. **Original Experimental Data:** Unmodified laboratory `.mat` or `.csv` files obtained from NASA PCoE or other verified research sources (never overwritten).
2. **Extracted Data (`cellsense_raw_extracted.csv`):** All cycle entries (`charge`, `discharge`, `impedance`) extracted verbatim before filtering.
3. **Cleaned Standardized Data (`cellsense_battery_data.csv`):** Cycle-ordered discharge records in the 12-column CellSense schema with unavailable fields left empty.
4. **Calculated Features:** SOH (%), capacity retention (%), capacity fade (%), degradation rates, descriptive statistics, and Pearson correlations computed deterministically in-browser.
5. **Model Predictions & Simulations:** Held-out test predictions, future capacity forecasts, and constant-load UPS runtime simulations—always explicitly labelled and never presented as measured sensor data.
