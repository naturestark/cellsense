# Viva and Oral Examination Preparation (55 Questions & Answers)

**Project Title:** CellSense: AI-Powered Battery Health Monitoring, Degradation Prediction and Backup Runtime Estimation Platform

---

## Section 1: Basic Project Questions (Q1–Q8)

**Q1. What is CellSense?**
CellSense is an educational, browser-native web platform combining Applied Chemistry and Information Technology to analyse lithium-ion battery ageing datasets, detect statistical anomalies, forecast future discharge capacity using machine learning, and simulate data-centre UPS backup runtime.

**Q2. What problem does CellSense solve?**
Battery ageing research and backup power planning are usually split across separate MATLAB scripts, spreadsheets, ML notebooks, and UPS sizing tools. CellSense integrates preprocessing, SOH analysis, anomaly detection, leakage-free ML forecasting, and UPS simulation in one transparent, zero-cost platform.

**Q3. Why did you select this topic?**
Lithium-ion batteries power both portable devices and critical stationary backup systems like data centres. Combining electrochemical degradation concepts with data science and web engineering directly demonstrates how Applied Chemistry and IT solve real-world reliability challenges together.

**Q4. What is the main innovation of CellSense?**
CellSense runs all analytics, anomaly detection, ML training, and UPS simulation 100% inside the browser at zero cost while enforcing strict epistemic separation between measured laboratory data, calculated metrics, model predictions, and simulated estimates.

**Q5. Who is the intended audience for CellSense?**
Engineering students, applied chemistry learners, academic researchers, and energy-systems trainees who want an interactive, reproducible environment to study battery degradation and UPS backup energy modelling.

**Q6. Is CellSense a certified industrial Battery Management System (BMS)?**
No. CellSense is explicitly an educational research prototype, not a certified industrial BMS, battery safety controller, or production UPS engineering design tool.

**Q7. Why does CellSense have zero operating cost?**
It uses a static React + TypeScript + Vite frontend deployable free to GitHub Pages, browser-side CSV parsing (`PapaParse`) and TypeScript ML algorithms, and optional free Google Colab preprocessing—requiring no paid cloud APIs, backend servers, or databases.

**Q8. What public research dataset is CellSense designed to support?**
It includes a dedicated Python/Colab preprocessing pipeline for the NASA Ames Prognostics Center of Excellence (PCoE) Li-Ion Battery Aging Dataset (Saha and Goebel, 2007), while also accepting any compatible lithium-ion battery cycling CSV file.

---

## Section 2: Applied Chemistry Questions (Q9–Q20)

**Q9. What is a lithium-ion battery?**
A rechargeable electrochemical cell that stores and releases electrical energy by reversibly moving lithium ions ($\text{Li}^+$) between a positive electrode (cathode) and a negative electrode (anode) through an ion-conducting electrolyte.

**Q10. What are the anode and cathode in a typical lithium-ion cell?**
The anode (negative electrode during discharge) is typically graphite ($\text{C}_6$), and the cathode (positive electrode) is a lithium transition-metal oxide (such as $\text{LiCoO}_2$ or NMC) or lithium iron phosphate ($\text{LiFePO}_4$).

**Q11. What is the role of the electrolyte?**
The electrolyte (usually a lithium salt such as $\text{LiPF}_6$ dissolved in organic carbonate solvents) conducts $\text{Li}^+$ ions between electrodes inside the cell while preventing direct internal electron flow.

**Q12. What is the role of the separator?**
The separator is a thin microporous polymer film placed between the anode and cathode that physically prevents an internal electrical short circuit while allowing $\text{Li}^+$ ions to pass through its pores.

**Q13. What is SEI (Solid Electrolyte Interphase)?**
SEI is a thin passivating film formed on the graphite anode surface during initial charging when the organic electrolyte decomposes at low electrode potential. While an initial SEI protects the anode, continued SEI thickening consumes cyclable lithium and increases internal resistance.

**Q14. What is battery degradation?**
Battery degradation is the progressive, irreversible loss of a cell's energy storage capability (capacity fade) and power delivery capability (impedance rise) caused by repeated charge–discharge cycling and calendar ageing.

**Q15. What are the three main degradation modes described in battery literature?**
Loss of Lithium Inventory (LLI), Loss of Active Material at the Negative Electrode ($\text{LAM}_{\text{NE}}$), and Loss of Active Material at the Positive Electrode ($\text{LAM}_{\text{PE}}$).

**Q16. What is capacity fade?**
Capacity fade is the percentage or absolute (Ah) reduction in a battery's usable discharge capacity compared with its initial or nominal rated reference capacity: $\text{Capacity Fade (\%)} = 100 - \text{Capacity Retention (\%)}$.

**Q17. What is State of Health (SOH)?**
In CellSense, capacity-based SOH is calculated as $\text{SOH (\%)} = (\text{Current Measured Discharge Capacity} / \text{Reference Capacity}) \times 100$. A fresh cell starts near $100\%$, and many benchmarks define end-of-life (EOL) around $70\%\text{–}80\%$ SOH.

**Q18. Why does temperature affect battery performance and ageing?**
High temperatures accelerate parasitic chemical side reactions such as SEI growth and electrolyte decomposition, speeding up capacity fade. Low temperatures slow $\text{Li}^+$ diffusion and increase polarization, which can trigger metallic lithium plating during charging.

**Q19. What is internal resistance and why does it matter?**
Internal resistance is the opposition to current flow inside the cell (ohmic + charge-transfer resistance). As it rises with ageing, load voltage drops more ($I \cdot R$), more energy is lost as heat ($I^2 R$), and the cell reaches its lower cut-off voltage earlier.

**Q20. Can CSV cycling data alone prove which chemical mechanism caused capacity fade?**
No. Macroscopic cycling CSVs show capacity, voltage, current, and temperature trends, but confirming microscopic mechanisms (SEI growth vs. plating vs. cathode cracking) requires specialized diagnostics like EIS, $dQ/dV$ analysis, or post-mortem microscopy.

---

## Section 3: Machine Learning & Statistics Questions (Q21–Q32)

**Q21. What is supervised learning?**
Supervised learning trains a mathematical model on labelled input–output pairs (for example, cycle number and sensor features mapped to measured discharge capacity) so the model can estimate outputs on unseen test data.

**Q22. What is Linear Regression (OLS)?**
Ordinary Least Squares (OLS) Linear Regression fits a straight-line (or hyperplane) relationship $\hat{y} = \beta_0 + \sum \beta_j x_j$ by minimizing the sum of squared differences between actual and predicted values.

**Q23. What is Polynomial Regression and what is its main risk?**
Polynomial Regression extends linear regression with powers of the cycle index ($c, c^2, \dots, c^d$) to fit curved capacity-fade trends. Its main risk is overfitting and rapid divergence when extrapolating far beyond the training cycles.

**Q24. What is a Random Forest regressor?**
An ensemble algorithm introduced by Leo Breiman (2001) that trains many decision trees on bootstrap samples of the training data and averages their predictions to capture nonlinear patterns with lower variance.

**Q25. Why does CellSense use a seeded PRNG (Mulberry32) in its Random Forest?**
Using a deterministic seeded pseudo-random number generator ensures that running the same dataset and hyperparameters produces reproducible results across experiments and unit tests.

**Q26. What is a key limitation of Random Forest for future battery forecasting?**
Decision-tree ensembles cannot linearly extrapolate beyond the range of the training features; for cycles beyond the highest training cycle, Random Forest predictions flatten into a piecewise-constant value.

**Q27. What are MAE and RMSE?**
MAE (Mean Absolute Error) is the average absolute prediction error in Ah, easy to interpret directly. RMSE (Root Mean Square Error) squares errors before averaging and taking the square root, penalizing large errors more heavily than MAE.

**Q28. What is $R^2$ (Coefficient of Determination)?**
$R^2$ measures the proportion of variance in the target variable explained by the model ($1.0$ is a perfect fit; $0.0$ equals predicting the test mean; negative $R^2$ means the model performs worse than predicting a constant mean).

**Q29. What is overfitting?**
Overfitting occurs when a model memorizes noise or idiosyncratic fluctuations in the training cycles instead of learning the underlying degradation trend, leading to low training error but poor held-out test error.

**Q30. What is data leakage in battery machine learning?**
Data leakage happens when information from the test set inadvertently influences training—such as randomly shuffling cycles of the same battery into train and test sets, allowing the model to interpolate between adjacent future and past cycles.

**Q31. Why does CellSense enforce chronological splitting (and battery-wise holdout)?**
Chronological splitting trains on earlier cycles and tests on later cycles, mirroring real-world forecasting. Battery-wise holdout tests generalization on completely unseen cells. Both prevent temporal data leakage.

**Q32. What is the difference between Pearson ($r$) and Spearman ($\rho$) correlation, and why doesn't correlation prove causation?**
Pearson $r$ measures linear association between raw values, while Spearman $\rho$ measures monotonic association using ranked values (robust to nonlinear monotonic curves). Neither proves causation because two variables may co-vary due to a shared confounding factor such as cycle age.

---

## Section 4: Data-Centre & Engineering Questions (Q33–Q41)

**Q33. What is a UPS (Uninterruptible Power Supply)?**
An electrical power system containing a rectifier/charger, battery bank, and inverter that provides instantaneous backup AC power to critical loads (such as servers and storage) when utility grid power fails.

**Q34. What is the difference between kW and kWh?**
Kilowatt ($\text{kW}$) measures instantaneous power (the rate of energy use), whereas kilowatt-hour ($\text{kWh}$) measures total energy stored or consumed over time ($\text{Energy} = \text{Power} \times \text{Time}$).

**Q35. How does CellSense estimate backup runtime?**
It cascades total nominal battery energy through SOH, usable SOC window ($\text{SOC} - \text{SOC}_{\min}$), UPS efficiency, and reserve margin to obtain usable AC energy (kWh), then divides usable AC energy by total enabled load (kW) to get runtime in hours.

**Q36. What is UPS efficiency and why does it reduce backup runtime?**
UPS efficiency ($\eta_{\text{UPS}}$) is the percentage of DC battery energy successfully converted into usable AC output power by the inverter. Conversion losses (typically $3\%\text{–}10\%$) dissipate as heat, reducing available runtime.

**Q37. How does battery SOH affect estimated backup runtime?**
In the constant-load model, usable energy scales linearly with SOH. A battery bank degraded to $75\%$ SOH stores $25\%$ less usable energy and delivers $25\%$ less estimated runtime at the same load compared with $100\%$ SOH.

**Q38. Why do we apply a Minimum SOC ($\text{SOC}_{\min}$) and a Reserve Margin?**
$\text{SOC}_{\min}$ prevents damaging deep discharge of lithium-ion cells, while a reserve margin provides an engineering safety buffer against estimation uncertainty or unexpected load spikes.

**Q39. What is UPS Load Percentage ($U_{\text{UPS}}$)?**
$U_{\text{UPS}} = (\text{Total Enabled Load} / \text{UPS Rated Output Power}) \times 100\%$. Exceeding $100\%$ means the requested load overloads the UPS inverter rating.

**Q40. How does the Energy Optimisation Lab calculate required nominal battery energy?**
It divides the target energy demand ($\text{Target Runtime} \times \text{Total Load}$) by the product of SOH fraction, usable SOC fraction, UPS efficiency fraction, and $(1 - \text{Reserve fraction})$.

**Q41. Why does the Energy Optimisation Lab warn against turning off cooling or critical IT loads?**
In real data centres, disabling cooling causes rapid server overheating and thermal shutdown. Therefore, CellSense restricts load-shedding scenarios to explicitly non-critical categories and displays safety warnings.

---

## Section 5: Software & Engineering Questions (Q42–Q48)

**Q42. Why did you choose React and TypeScript (strict mode)?**
React enables modular, reactive UI components across 12 analytical views, while TypeScript strict mode catches type mismatches, nullability bugs, and unit-handling errors at compile time—crucial for scientific calculations.

**Q43. What is CSV parsing and why use PapaParse?**
CSV parsing converts plain-text comma-separated tables into structured JavaScript objects. PapaParse runs directly in the browser, handles headers and malformed rows gracefully, and requires zero server uploads.

**Q44. Why use Python and Google Colab for NASA `.mat` preprocessing?**
MATLAB `.mat` files are binary nested structs that are best unpacked using `scipy.io.loadmat` in Python. Providing a free Google Colab notebook lets any student run the exact same reproducible pipeline without installing local software.

**Q45. How does the CellSense dashboard share state across modules?**
`src/App.tsx` manages shared in-memory React state for the uploaded dataset, confirmed column mappings, and optional user-confirmed SOH transfer, wrapped in an `ErrorBoundary` so one view cannot crash the entire app.

**Q46. How is user data privacy maintained in CellSense?**
All CSV parsing, statistical computing, anomaly detection, and ML training run locally inside the user's browser memory. Zero files or measurements are transmitted to any external server or API.

**Q47. How does CellSense handle missing or invalid numeric cells?**
Pure calculation services validate every number with `Number.isFinite(...)` and return `null` (displayed as `"Not available"`) instead of inserting zeros or fabricated defaults, while `datasetValidator.ts` flags issues non-destructively.

**Q48. How is CellSense tested and deployed?**
Unit tests are written in Vitest + React Testing Library (`src/__tests__/`) for TypeScript modules and Python `unittest` (`python/tests/test_nasa_pipeline.py`) for the NASA pipeline. A GitHub Actions workflow (`.github/workflows/deploy-gh-pages.yml`) automates zero-cost static deployment to GitHub Pages.

---

## Section 6: Critical Thinking & Research Integrity Questions (Q49–Q55)

**Q49. What are the main limitations of CellSense?**
It uses simplified constant-load UPS physics (no Peukert or thermal derating), lightweight browser ML models without deep electrochemical features ($dQ/dV$), no live hardware/BMS telemetry, and requires user-supplied preprocessed datasets for empirical results.

**Q50. Can CellSense predict exact battery failure or thermal runaway?**
No. CellSense computes capacity trends and statistical/trend anomaly indicators (`Normal`, `Monitor`, `Elevated`). An anomaly flag signals unusual measurements for human inspection—it never proves safety risk or exact failure timing.

**Q51. Are the data-centre runtime results real measurements or simulated estimates?**
They are **100% simulated estimates** based on user-configured parameters and constant-load equations. Every simulator view carries a permanent `SIMULATION MODE` banner to prevent misinterpretation.

**Q52. Why do Z-score and IQR anomaly detectors sometimes flag healthy cycles?**
In laboratory datasets, rest periods between cycles can cause temporary capacity recovery ("rebound"), and sensor glitches or chamber temperature resets can create sharp spikes. That is why CellSense lets users inspect the verbatim original CSV row for every flagged anomaly.

**Q53. How would you validate the ML model on completely unseen batteries?**
Using CellSense's **battery-wise holdout split**: train the model exclusively on one subset of cells (e.g., `B0005`, `B0006`, `B0007`) and evaluate MAE, RMSE, and $R^2$ on a held-out cell (`B0018`) that was never seen during training.

**Q54. Why did you keep empirical dataset results marked as pending instead of inserting sample accuracy numbers?**
Academic integrity prohibits fabricating accuracy scores, curves, or experimental observations. Marking empirical tables as pending with exact collection instructions ensures that every number submitted in the final thesis comes directly from a real executed run.

**Q55. What improvements would you prioritize in future work?**
Adding Incremental Capacity Analysis ($dQ/dV$) for chemistry-linked degradation features, incorporating Peukert and thermal derating curves from IEEE Std 1184-2022 into the UPS simulator, and adding prediction uncertainty intervals to ML forecasts.
