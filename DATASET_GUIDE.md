# CellSense — Research Dataset & NASA CSV Guide

## Supported Input Format
- Standard comma-separated `.csv` files with a header row (maximum 25 MB in browser memory).
- Missing cells (`""`, `NA`, `N/A`, `NaN`, `null`, `-`) are preserved verbatim and excluded from numeric statistics.
- Duplicate rows and negative/implausible values are flagged in the Validation Report without automatic deletion.

## Standard Mappable Fields
`Battery ID`, `Cycle Number`, `Discharge Capacity (Ah)`, `Charge Capacity (Ah)`, `Temperature (°C)`, `Voltage (V)`, `Current (A)`, `Internal Resistance (Ω)`, `Discharge Duration (s)`.

## NASA PCoE Battery Dataset Preprocessing Notes
Original NASA Ames Prognostics Center of Excellence (PCoE) lithium-ion ageing datasets (e.g., `B0005.mat`, `B0006.mat`, `B0007.mat`, `B0018.mat`) are distributed in MATLAB `.mat` format. CellSense does **not** parse `.mat` files directly in-browser. Preprocess them into cycle-level CSV files (for example via Python `scipy.io.loadmat` + `pandas.DataFrame.to_csv`) with one row per discharge cycle before uploading.
