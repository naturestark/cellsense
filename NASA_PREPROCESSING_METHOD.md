# CellSense — NASA Preprocessing Methodology

## 1. Dynamic MATLAB Inspection
`python/nasa_preprocessing/inspector.py` loads `.mat` files via `scipy.io.loadmat(..., squeeze_me=True, struct_as_record=False)` without hardcoding battery IDs. It lists all non-dunder variables, types, shapes, and nested struct fields. If a file lacks a top-level struct containing a `cycle` array (for example, NASA Randomized Battery Usage `RW*` files using `data.step`), the inspector reports the unsupported layout clearly instead of crashing or guessing.

## 2. Standardized 12-Column Schema
`dataset_name`, `battery_id`, `cycle_number`, `operation_type`, `measurement_time`, `temperature`, `voltage`, `current`, `discharge_capacity_ah`, `charge_capacity_ah`, `internal_resistance`, `discharge_duration_seconds`.

## 3. Capacity Extraction & Unit Conversion Rules
- **Primary (Preferred):** Directly extracts NASA's recorded scalar `Capacity` (Ah) from each `discharge` cycle without altering units.
- **Fallback (Only When `Capacity` Is Absent):** Integrates `|Current_measured|` (A) over sorted `Time` (s) using trapezoidal integration and divides by `3600` to convert Ampere-seconds to Ampere-hours (Ah). Every fallback calculation is logged in `cellsense_dataset_metadata.json`.
- **No Mixing:** Charge capacity is never written into `discharge_capacity_ah`, and unavailable fields remain empty.

## 4. Non-Destructive Validation
`validator.py` checks missing values, duplicates, invalid cycle numbers, missing battery IDs, invalid timestamps, voltage/current/capacity anomalies, and missing discharge operations. Questionable records are flagged in `cellsense_validation_report.csv` and preserved verbatim in `cellsense_raw_extracted.csv`.
