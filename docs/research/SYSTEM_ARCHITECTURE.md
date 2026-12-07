# System Architecture and Diagrams

**Project Title:** CellSense: AI-Powered Battery Health Monitoring, Degradation Prediction and Backup Runtime Estimation Platform

CellSense is architected as a **zero-cost, 100% client-side Single-Page Application (SPA)** built with React 18, TypeScript (strict mode), Vite, Tailwind CSS, Recharts, Lucide React, and PapaParse, complemented by an **optional offline/Google Colab Python preprocessing pipeline** (`python/nasa_preprocessing/`) for converting MATLAB `.mat` archives into CSV files. There are **no backend servers, no databases, no cloud storage buckets, and no external paid AI APIs**.

---

## Diagram 1: Overall CellSense System Architecture

```mermaid
flowchart LR
    subgraph External["Offline / Google Colab Preprocessing (Optional)"]
        MAT["NASA PCoE .mat Files"] --> PY["Python + SciPy Pipeline\n(inspector, extractor, validator, exporter)"]
        PY --> CSV["cellsense_battery_data.csv\n+ metadata.json"]
    end

    subgraph Browser["Client-Side Browser Runtime (React 18 + TypeScript Strict + Vite)"]
        CSV --> UP["CSV Uploader & PapaParse\n(DatasetExplorerPage)"]
        UP --> STATE["Shared In-Memory App State\n(src/App.tsx + ErrorBoundary)"]
        STATE --> MOD1["Statistics & SOH Engine\n(batteryHealthService, degradationService)"]
        STATE --> MOD2["Advanced Analytics & Risk\n(correlation, rolling OLS, Z-score/IQR)"]
        STATE --> MOD3["Browser ML Prediction Lab\n(Linear, Polynomial, Seeded RF)"]
        STATE --> MOD4["Data Centre Simulator &\nEnergy Optimisation Lab"]
        MOD1 & MOD2 & MOD3 & MOD4 --> UI["Recharts Visualizations &\nPrint / CSV Research Reports"]
    end
```

**Explanation:** Raw laboratory `.mat` files are optionally unpacked in Python or free Google Colab into a standardized CSV file. Once uploaded to the browser, all parsing, validation, electrochemical metric calculation, anomaly detection, machine learning training, and UPS runtime simulation execute locally in browser memory, guaranteeing zero hosting cost and full user data privacy.

---

## Diagram 2: End-to-End User Workflow

```mermaid
flowchart TD
    S1["1. Launch CellSense SPA\n(Dashboard Overview)"] --> S2["2. Upload CSV Dataset\n(Research Dataset Explorer)"]
    S2 --> S3["3. Review & Confirm\n9-Field Column Mapping"]
    S3 --> S4["4. Inspect Validation Report\n& Descriptive Statistics"]
    S4 --> S5["5. Run Degradation & SOH Analysis\n(Select Reference Capacity)"]
    S5 --> S6["6. Explore Advanced Analytics\n& Battery Risk / Anomaly Detection"]
    S6 --> S7["7. Train & Compare ML Models\n(Chronological / Battery-Wise Split)"]
    S7 --> S8["8. Simulate UPS Backup Runtime\n& Energy Optimisation (Scenarios A-F)"]
    S8 --> S9["9. Export Print-Ready Report\n& CSV Summaries"]
```

**Explanation:** The platform guides the researcher sequentially from raw data ingestion and schema validation to electrochemical health metrics, anomaly screening, leakage-free machine learning forecasting, and hypothetical data-centre backup runtime planning.

---

## Diagram 3: NASA Dataset Preprocessing Pipeline

```mermaid
flowchart LR
    A["Download Official NASA .mat\n(e.g., B0005.mat)"] --> B["inspector.py\nDynamic SciPy Struct Scan"]
    B --> C{"Valid cycle\nstruct?"}
    C -- No --> D["Report Unsupported Layout\n(e.g., RW* files)"]
    C -- Yes --> E["extractor.py\nExtract charge, discharge, impedance"]
    E --> F["Capacity Rule:\nScalar Capacity (Ah) or\nTrapezoidal |I|dt / 3600"]
    F --> G["validator.py\nNon-Destructive QA Checks"]
    G --> H["exporter.py\n5 Auditable Output Files"]
    H --> I["cellsense_battery_data.csv +\ncellsense_dataset_metadata.json"]
```

**Explanation:** The Python preprocessing package inspects MATLAB structs dynamically without hardcoding battery IDs, extracts discharge capacity verbatim (falling back to current integration only when scalar capacity is absent), validates data integrity non-destructively, and emits five auditable files ready for CellSense import.

---

## Diagram 4: Battery Health & Degradation Analysis Pipeline

```mermaid
flowchart TD
    IN["Mapped CSV Rows\n(Grouped by Battery ID)"] --> REF["Select Reference Capacity Q_ref\n(First Cycle / Max / Custom Ah)"]
    REF --> CALC["batteryHealthService.ts\nSOH %, Retention %, Fade %, Loss Ah"]
    CALC --> DEG["degradationService.ts\nPer-Cycle & Avg. Fade Rates"]
    DEG --> ADV["Advanced Analytics\nRolling OLS Rate, Phase Heuristic, Pearson/Spearman"]
    ADV --> VIZ["Recharts Dashboards\nSOH, Capacity, Temp & Resistance Trends"]
```

**Explanation:** Records are strictly isolated per Battery ID before calculating SOH, retention, fade, and rolling degradation slopes. Missing or non-positive reference capacities return `null` ("Not available") rather than fabricated values.

---

## Diagram 5: Machine Learning Prediction Workflow

```mermaid
flowchart TD
    D["Validated Discharge Records"] --> PREP["dataPreparation.ts\nSelect Battery, Features & Target"]
    PREP --> SPLIT{"Validation Strategy"}
    SPLIT -- Single Battery --> CHRON["Chronological Split\n(Early Cycles Train -> Late Cycles Test)"]
    SPLIT -- Multi-Battery --> BWISE["Battery-Wise Holdout\n(Unseen Cell Test Set)"]
    CHRON & BWISE --> TRAIN["Train Browser-Native Models\nLinear OLS | Polynomial (2-4) | Seeded RF"]
    TRAIN --> EVAL["modelEvaluation.ts\nHeld-Out MAE, RMSE, R2 & Residuals"]
    TRAIN --> FORE["Future Cycle Extrapolation\n(Clamped >= 0 Ah + Extrapolation Warning)"]
    EVAL & FORE --> COMP["Model Comparison & CSV Export"]
```

**Explanation:** To eliminate temporal data leakage, training and testing partitions are constructed strictly chronologically (or across unseen batteries). Held-out test residuals are evaluated separately from future extrapolation forecasts.

---

## Diagram 6: Anomaly Detection & Research Risk Workflow

```mermaid
flowchart TD
    B["Per-Battery Sorted Cycles"] --> STAT["Statistical Rules (n >= 4)\nZ-Score (|z| > 2.5) & IQR (1.5x)"]
    B --> TREND["Consecutive-Cycle Trend Rules\nCapacity -5% | Temp +5 C | R +10% | V +/-0.25 V"]
    STAT & TREND --> AGG["riskIndicatorService.ts\nAggregate Trigger Count & Categories"]
    AGG --> IND["Explainable Research Indicator\nNormal | Monitor | Elevated | Insufficient Data"]
    IND --> TAB["Anomaly Charts, Raw CSV Row Inspector\n& CSV Export (Non-Destructive)"]
```

**Explanation:** Statistical and trend-based anomaly detectors run independently per cell without deleting source rows. Every flagged anomaly links back to its verbatim original CSV record and displays clear caveats that anomalies do not prove battery failure.

---

## Diagram 7: Data-Centre UPS Simulation & Energy Optimisation Workflow

```mermaid
flowchart TD
    CFG["Battery Bank Config\n(Packs, kWh/Pack, SOH, SOC, Min SOC)"] --> EN["batteryEnergyService.ts\nNominal -> SOH -> DC -> Usable AC Energy"]
    UPS["UPS Config\n(Rated kW, Efficiency %, Reserve %)"] --> EN
    LD["6-Category Load Manager\n(CPU, Storage, Network, Cooling, Lighting, Other)"] --> SUM["loadCalculator.ts\nTotal Enabled Load (kW) + Safety Checks"]
    EN & SUM --> RT["runtimeCalculator.ts\nEstimated Runtime (h/min) & UPS Load %"]
    RT --> OPT["optimisationEngine.ts\nScenarios A-F & Required Nominal kWh"]
    OPT --> REC["recommendationEngine.ts\nExplainable Engineering Notes & CSV/Print Export"]
```

**Explanation:** Battery bank parameters, UPS efficiency, reserve margin, and six electrical load categories feed into deterministic energy-cascade and runtime calculators. Users may optionally transfer a research SOH value via explicit confirmation, while all outputs remain permanently tagged as `SIMULATION MODE`.

---

## Diagram 8: Application Module Interaction Diagram

```mermaid
flowchart TB
    APP["App.tsx (Shared Research & Simulation State)"]
    APP --> NAV["AppShell / Sidebar / TopBar\n(12 Registered Routes)"]
    NAV --> P1["DashboardPage"]
    NAV --> P2["DatasetExplorerPage"]
    NAV --> P3["StatisticalAnalysisPage"]
    NAV --> P4["DegradationAnalysisPage"]
    NAV --> P5["AdvancedAnalyticsDashboard"]
    NAV --> P6["BatteryRiskAnalysisPage"]
    NAV --> P7["PredictionLabPage & ModelComparisonPage"]
    NAV --> P8["DataCentreSimulatorPage & EnergyOptimisationLabPage"]
    NAV --> P9["ResearchReportsPage & AboutPage"]

    P2 -- Parsed Dataset & Mappings --> APP
    APP -- Live Dataset --> P3 & P4 & P5 & P6 & P7 & P9
    P4 -- Optional User-Confirmed SOH --> P8
    P8 -- Simulation Summary --> P9
```

**Explanation:** `App.tsx` acts as the centralized client-side state hub across all 12 navigation routes. Dataset ingestion in `DatasetExplorerPage` propagates reactively to statistical, degradation, advanced analytics, anomaly detection, ML prediction, and reporting pages, while transfer of an experimental SOH value into the Data Centre Simulator requires explicit user confirmation.
