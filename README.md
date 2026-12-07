# CellSense

**AI-Powered Battery Health Monitoring, Degradation Prediction and Backup Runtime Estimation Platform**

An interdisciplinary **Applied Chemistry + Information Technology** educational research prototype that unifies lithium-ion battery ageing analysis, statistical anomaly screening, leakage-free browser-native machine learning, and data-centre UPS backup energy simulation inside a single zero-cost web application.

> **Disclaimer:** CellSense is an educational research prototype—**not** a certified industrial Battery Management System (BMS), battery safety controller, or production UPS engineering design tool. All UPS runtime and optimisation outputs are explicitly labelled `SIMULATION MODE`.

## Problem Statement

Understanding lithium-ion battery degradation, forecasting future discharge capacity, and estimating data-centre UPS backup runtime are typically fragmented across separate MATLAB scripts, statistical spreadsheets, ML notebooks (often vulnerable to temporal data leakage), and opaque sizing calculators. CellSense integrates the full pipeline in one transparent, client-side platform while strictly separating measured data, calculated features, model predictions, and simulated estimates.

## Key Features (Tasks 001–012)

- **Reproducible NASA `.mat` Preprocessing (`python/nasa_preprocessing/`, `notebooks/`):** Dynamically inspects NASA PCoE MATLAB structs via SciPy, extracts a standardized 12-column CSV schema with non-destructive validation, and runs free in Google Colab.
- **Research Dataset Explorer:** 100% browser-side CSV upload (`PapaParse`, 25 MB cap, `.mat` rejection), 9-field manual column mapping, provenance tracking, and non-destructive validation.
- **Battery Health & Degradation Analysis:** Per-battery SOH (%), capacity retention (%), capacity fade (%), absolute loss (Ah), selectable reference capacity, and thermal/resistance trends.
- **Advanced Statistical Analytics:** Descriptive statistics, Pearson ($r$) & tie-averaged Spearman ($\rho$) correlations, moving averages, rolling OLS fade rates, heuristic degradation phase checks, and $1.5 \times \text{IQR}$ outlier inspection.
- **Battery Risk & Anomaly Detection:** Per-battery Z-score, IQR, and consecutive-cycle trend rules with explainable `Normal`, `Monitor`, `Elevated`, and `Insufficient Data` indicators plus verbatim raw CSV row inspection.
- **Browser-Native ML Prediction Lab & Model Comparison:** Linear OLS, Polynomial (degrees 2–4), and deterministic Seeded Random Forest regressors trained under leakage-free chronological and battery-wise holdout splits (MAE, RMSE, $R^2$, residual plots).
- **Data Centre UPS Simulator & Energy Optimisation Lab:** Constant-load energy cascade, 6-category load management with cooling safety warnings, Scenarios A–F, and target runtime nominal-energy sizing.
- **Academic & QA Documentation:** Complete 23-chapter project report (`docs/research/PROJECT_REPORT.md` + DOCX/PDF), 15-slide presentation (`PRESENTATION.md` + PPTX), 55 viva Q&A, 16 verified IEEE references, and Task 012 audit reports (`docs/`).

## Technology Stack (Verified)

- **Frontend:** React 18, TypeScript (Strict Mode), Vite 5, Tailwind CSS 3, Recharts, Lucide React, PapaParse
- **Testing:** Vitest, React Testing Library, Python `unittest`
- **Offline / Colab Preprocessing:** Python 3, NumPy, Pandas, SciPy, Matplotlib, Google Colab
- **Deployment:** Zero-cost static hosting via GitHub Actions → GitHub Pages

## Architecture

CellSense runs **100% client-side in the browser** with no backend server, database, or paid external AI APIs. Raw laboratory `.mat` files are optionally unpacked locally or in free Google Colab into standardized CSVs before browser upload. See `docs/research/SYSTEM_ARCHITECTURE.md` for all 8 Mermaid architecture and workflow diagrams.

## Screenshots

Real application screenshots captured from a live run with preprocessed NASA data belong in `docs/screenshots/`. Follow the 10-screen manual capture checklist in [`docs/screenshots/README.md`](docs/screenshots/README.md) before publishing your portfolio.

## Dataset Information

CellSense supports public lithium-ion ageing datasets such as the **NASA Ames Prognostics Center of Excellence (PCoE) Battery Data Set** (B. Saha & K. Goebel, 2007):
- Official Repository: https://www.nasa.gov/intelligent-systems-division/discovery-and-systems-health/pcoe/pcoe-data-set-repository/
- Open Data Portal: https://data.nasa.gov/dataset/li-ion-battery-aging-datasets

Third-party NASA `.mat` files are intentionally not bundled in this repository.

## Installation & Local Development

```bash
# 1. Install Node.js dependencies (Node 18+ or 20+ recommended)
npm install

# 2. Start local development server
npm run dev
```

## Testing & Quality Checks

```bash
# Strict TypeScript check
npm run typecheck

# Run Vitest & React Testing Library suites (10 test files)
npm test

# Production static build
npm run build

# Run Python NASA preprocessing unit tests
python3 -m unittest discover -s python/tests -v
```

## Deployment (GitHub Pages)

CellSense uses `base: './'` in `vite.config.ts` and includes `.github/workflows/deploy-gh-pages.yml`. Push to `main` and enable **Settings → Pages → Source: GitHub Actions**. Full verification details are in [`docs/DEPLOYMENT_VERIFICATION.md`](docs/DEPLOYMENT_VERIFICATION.md).

## Privacy & Security Notes

- Uploaded CSV datasets are parsed and analysed exclusively in browser memory; zero measurements are transmitted to external servers or APIs unless you explicitly export files or run Google Colab yourself.
- No API keys, credentials, or `.env` secrets are required or committed.
- This prototype makes no claim of formal security or privacy certification.

## Scientific Limitations

- Simplified constant-load UPS equations omit Peukert C-rate non-linearity, voltage cut-off dynamics, thermal derating, and partial-load inverter curves (IEEE Std 1184-2022).
- Macroscopic cycling CSVs cannot prove microscopic chemical failure mechanisms (SEI thickness, lithium plating, particle cracking) without EIS, $dQ/dV$, or post-mortem diagnostics.
- Empirical NASA dataset tables in `docs/research/RESULTS_AND_DISCUSSION.md` remain marked `[Pending]` until populated from your own local execution.

## License

License selection (e.g., MIT or Apache-2.0 for original CellSense code, while respecting NASA PCoE public-domain/attribution terms for external datasets) is left as an explicit repository owner decision before public release.

## Future Scope

- Incremental Capacity ($dQ/dV$) and Differential Voltage ($dV/dQ$) electrochemical feature extraction.
- Nonlinear Peukert & thermal derating curves in the UPS simulator.
- Prediction uncertainty intervals (bootstrap/quantile bounds) alongside point forecasts.
- Multi-repository benchmarks (CALCE, Oxford, MIT/Stanford fast-charging datasets).
