# CellSense Application Screenshots Checklist

> **Note:** Real application screenshots must be captured directly from a running local (`npm run dev`) or deployed GitHub Pages instance after uploading a genuine preprocessed NASA PCoE CSV dataset (`cellsense_battery_data.csv`). Do **not** substitute AI-generated mockups for actual UI screenshots.

## Manual Capture Instructions

1. Run `npm install && npm run dev` locally and open `http://localhost:5173/` in Chrome or Firefox at `1440×900` viewport resolution (plus verify mobile at `390×844`).
2. Upload your preprocessed `cellsense_battery_data.csv` (from `notebooks/cellsense_nasa_preprocessing.ipynb`) in **Research Dataset Explorer** and confirm column mappings.
3. Capture PNG screenshots for each of the 10 views below and save them into `docs/screenshots/` using the exact filenames listed:

| # | Filename | Route / View | What Should Be Visible |
| :-: | :--- | :--- | :--- |
| 1 | `01_dashboard.png` | Dashboard | Live dataset status, summary cards, and navigation sidebar |
| 2 | `02_dataset_explorer.png` | Research Dataset Explorer | Uploaded CSV preview, 9-field mapper, validation report |
| 3 | `03_battery_health.png` | Degradation Analysis (Top) | Reference capacity selector, SOH %, retention %, fade % KPIs |
| 4 | `04_degradation_charts.png` | Degradation Analysis (Charts) | Capacity fade, SOH, temperature, and resistance plots |
| 5 | `05_prediction_lab.png` | Prediction Lab | Chronological split, trained models, MAE/RMSE/R², forecast chart |
| 6 | `06_advanced_analytics.png` | Advanced Analytics | Pearson/Spearman matrix, rolling OLS fade rate, residuals |
| 7 | `07_battery_risk.png` | Battery Risk Analysis | Z-score/IQR flags, indicator badge, raw CSV row inspector |
| 8 | `08_data_centre_simulator.png` | Data Centre Simulator | `SIMULATION MODE` banner, energy cascade, runtime charts |
| 9 | `09_energy_optimisation.png` | Energy Optimisation Lab | 6-category load manager, Scenarios A–F, sizing solver |
| 10 | `10_research_reports.png` | Research Reports | Live print-ready report preview and CSV export controls |

4. Once captured, uncomment the screenshot gallery links in `README.md` and commit the PNG files.
