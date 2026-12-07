# CellSense — NASA Battery Dataset Guide

## 1. Official Dataset Reference
- **Repository:** NASA Ames Prognostics Center of Excellence (PCoE) Data Repository
- **Official URL:** https://www.nasa.gov/intelligent-systems-division/discovery-and-systems-health/pcoe/pcoe-data-set-repository/
- **Open Data Portal:** https://data.nasa.gov/dataset/li-ion-battery-aging-datasets
- **Primary Citation:** B. Saha and K. Goebel (2007), *Battery Data Set*, NASA Ames Prognostics Data Repository, NASA Ames Research Center, Moffett Field, CA.

## 2. Documented Experimental Scope (Standard B0005–B0018 Set)
- Commercial 18650 Li-ion rechargeable cells (2.0 Ah rated capacity).
- Three operational profiles per file: `charge`, `discharge`, and `impedance` (Electrochemical Impedance Spectroscopy).
- Experiments stopped upon reaching 30% fade in rated capacity (from 2.0 Ah to 1.4 Ah EOL).
- **Important:** Always verify the original README distributed with each NASA zip archive before analysis, and respect NASA's public-domain/attribution terms without claiming ownership of third-party experimental data.

## 3. Step-by-Step Workflow (Free Google Colab → CellSense)
1. Download the official NASA Li-ion Battery Aging `.mat` files (e.g., `B0005.mat`, `B0006.mat`, `B0007.mat`, `B0018.mat`) from the NASA PCoE repository.
2. Open `notebooks/cellsense_nasa_preprocessing.ipynb` in free Google Colab (or local Jupyter).
3. Upload your `.mat` file(s) in **Step 2** of the notebook.
4. Run **Step 3** to dynamically inspect MATLAB variable names, shapes, and cycle fields.
5. Run **Step 4–5** to extract, validate, plot, and verify all records.
6. Run **Step 6** to download the 5 output files (`cellsense_battery_data.csv`, `cellsense_dataset_metadata.json`, `cellsense_validation_report.csv`, `cellsense_preprocessing_report.md`, `cellsense_raw_extracted.csv`).
7. Open **CellSense → Research Dataset Explorer**, upload `cellsense_battery_data.csv`, optionally attach `cellsense_dataset_metadata.json`, review and accept the exact-match column mappings, and run Degradation Analysis, Prediction Lab, and Research Reports.
