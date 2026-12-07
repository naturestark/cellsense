# CellSense — Dataset & Data Integrity Audit (Task 012)

## 1. Provenance & Five-Layer Epistemic Separation

CellSense enforces strict boundaries across five data layers (verified in `DATA_PROVENANCE.md`, `DatasetProvenancePanel.tsx`, and `DataOriginBadge.tsx`):
1. **Original Experimental Data:** Unmodified `.mat` or `.csv` laboratory files (never bundled or overwritten).
2. **Extracted Raw Data:** `cellsense_raw_extracted.csv` preserves all extracted cycles verbatim before filtering.
3. **Standardized CSV Data:** `cellsense_battery_data.csv` (12-column schema) with unavailable fields left empty.
4. **Calculated Features:** SOH, retention, fade, rolling OLS rate, correlations, and anomaly indicators computed deterministically in-browser.
5. **Predictions & Simulations:** ML forecasts carry extrapolation warnings; UPS simulator and Optimisation Lab carry permanent `SIMULATION MODE` badges.

When no dataset is uploaded, the Dashboard, Explorer, Statistics, Degradation, Advanced Analytics, Risk Analysis, and Prediction Lab render explicit `EmptyState` views rather than fabricating sample experimental findings.

## 2. Seven-Scenario Edge-Case Audit Matrix

All 7 required edge-case scenarios were audited in code (`csvParser.ts`, `datasetValidator.ts`, `batteryHealthService.ts`) and codified in `src/__tests__/dataIntegrity.test.ts`:

| # | Test Scenario | Verified Implementation Behaviour |
| :-: | :--- | :--- |
| 1 | **Valid dataset** | Parses cleanly via `PapaParse`, profiles numeric columns, passes `validateBatteryDataset` with 0 errors. |
| 2 | **Missing values** | Recognizes `""`, `null`, `na`, `n/a`, `nan`, `none`, `-`; excludes from numeric stats without replacing with `0`; health formulas return `null` (`"Not available"`). |
| 3 | **Duplicate rows** | Preserves verbatim raw rows non-destructively while flagging duplicate entries in validation reports; cycle step rate guards `cycleDelta <= 0`. |
| 4 | **Multiple battery IDs** | Groups strictly by `battery_id` across Degradation, Advanced Analytics, Anomaly Detection, and ML splits; cells are never silently merged. |
| 5 | **Empty CSV** | `validateCsvFileMetadata` rejects 0-byte files; `parseCsvText` rejects whitespace-only text cleanly. |
| 6 | **Invalid CSV / `.mat` upload** | Rejects `.mat` files with explicit NASA preprocessing guidance; catches malformed CSV quoting errors with row numbers; enforces 25 MB limit. |
| 7 | **Optional columns missing** | Allows analysis with only `battery_id`, `cycle_number`, and `discharge_capacity_ah`; temperature and internal resistance panels display `"Not available"` cleanly. |
