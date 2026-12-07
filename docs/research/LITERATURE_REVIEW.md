# Structured Literature Review

**Project Title:** CellSense: AI-Powered Battery Health Monitoring, Degradation Prediction and Backup Runtime Estimation Platform

> **Epistemic Note:** This chapter summarizes established scientific findings from peer-reviewed literature, NASA documentation, and recognized engineering standards. Findings cited here belong to the original published studies and are strictly distinguished from CellSense's own software implementation and pending empirical observations.

## 1. Lithium-Ion Battery Fundamentals

Rechargeable lithium-ion batteries operate via the reversible intercalation and de-intercalation of lithium ions ($\text{Li}^+$) between a positive electrode (cathode, typically a layered lithium transition-metal oxide such as $\text{LiCoO}_2$ or NMC, or an olivine phosphate such as $\text{LiFePO}_4$) and a negative electrode (anode, predominantly graphite), separated by a microporous polymer membrane soaked in a non-aqueous organic carbonate electrolyte containing a lithium salt such as $\text{LiPF}_6$ [2], [3]. As reviewed by Tarascon and Armand [2] and Goodenough and Park [3], the high cell voltage (typically $3.2\text{–}4.2\text{ V}$) and favourable gravimetric energy density of lithium-ion chemistry arise from the large chemical potential difference between the intercalated electrodes and the low atomic mass of lithium.

## 2. Battery Charging and Discharging

During charging, an external power source drives electrons through the external circuit from the cathode to the anode while $\text{Li}^+$ ions migrate internally through the electrolyte and separator to intercalate into the graphite layers. During discharging, the spontaneous electrochemical reaction reverses: $\text{Li}^+$ ions de-intercalate from the anode, travel through the electrolyte back to the cathode, and electrons deliver electrical work through the external load [2], [3]. Commercial 18650 lithium-ion cells used in standard ageing benchmarks (such as the NASA PCoE dataset) are commonly cycled under a Constant-Current Constant-Voltage (CC–CV) charging protocol followed by constant-current discharging until a defined cut-off voltage is reached [1].

## 3. Battery Ageing and Degradation

Lithium-ion battery degradation results from multiple coupled physical and chemical processes occurring simultaneously across the electrodes, electrolyte, separator, and current collectors [4], [5], [6]. Vetter *et al.* [4] categorized carbon-anode ageing mechanisms into Solid Electrolyte Interphase (SEI) formation and growth, electrolyte decomposition, active material loss, binder and current-collector degradation, and lithium metal plating. Birkl *et al.* [5] demonstrated experimentally that these microscopic mechanisms cluster into three measurable thermodynamic degradation modes:

1. **Loss of Lithium Inventory (LLI):** Cyclable $\text{Li}^+$ ions are irreversibly consumed by parasitic side reactions such as SEI thickening or lithium plating.
2. **Loss of Active Material at the Negative Electrode ($\text{LAM}_{\text{NE}}$):** Graphite particles lose electrical contact or undergo mechanical cracking/exfoliation.
3. **Loss of Active Material at the Positive Electrode ($\text{LAM}_{\text{PE}}$):** Structural disordering, particle fracture, or transition-metal dissolution reduces cathode host sites.

Edge *et al.* [6] further emphasized that these mechanisms interact through positive feedback loops—for instance, SEI growth increases local impedance and heat generation, which in turn accelerates further electrolyte reduction and capacity fade.

## 4. Capacity Fade and State of Health (SOH) Estimation

Capacity fade refers to the progressive decline in usable discharge capacity (Ah) relative to a cell's fresh or nominal reference capacity. State of Health (SOH) is widely defined as the percentage ratio of current measured discharge capacity to nominal or initial reference capacity, although resistance-based SOH definitions are also used for power-centric applications [8]. In a critical review of battery management system (BMS) SOH monitoring methods, Xiong *et al.* [8] grouped estimation approaches into experimental direct measurement methods (coulomb counting, capacity tests, impedance spectroscopy), model-based adaptive filters (equivalent circuit and electrochemical models), and data-driven machine learning methods. In laboratory benchmarks such as the NASA PCoE dataset, end-of-life (EOL) is commonly defined at 30% capacity fade (i.e., $70\%$ of rated $2.0\text{ Ah}$ capacity, or $1.4\text{ Ah}$) [1].

## 5. Internal Resistance and Battery Performance

Degradation affects not only thermodynamic capacity but also kinetic performance through increasing internal resistance (or cell impedance) [4], [5]. Rising ohmic and charge-transfer resistance causes greater voltage drop ($I \cdot R$) under load, reduces deliverable power (power fade), increases Joule heating ($I^2 R$), and causes a discharging cell to hit its lower cut-off voltage earlier—further reducing practical usable capacity at high discharge rates [4], [6]. In the NASA PCoE experimental protocol, Electrochemical Impedance Spectroscopy (EIS) sweeps are periodically executed to monitor electrolyte resistance ($R_e$) and charge-transfer resistance ($R_{ct}$) alongside charge–discharge cycling [1].

## 6. Temperature Effects on Battery Ageing

Operating temperature strongly governs which ageing pathway dominates. In a post-mortem ageing study, Waldmann *et al.* [7] showed that lithium-ion cells exhibit an optimal intermediate temperature window around $25\text{ }^\circ\text{C}$: below $25\text{ }^\circ\text{C}$, sluggish diffusion and negative anode polarization favour **lithium metal plating**, whereas above $25\text{ }^\circ\text{C}$, elevated thermal energy accelerates **SEI layer growth** and **cathode degradation**. Vetter *et al.* [4] similarly noted that elevated storage and cycling temperatures hasten electrolyte decomposition and impedance rise.

## 7. Statistical Methods for Battery Analysis

Exploratory data analysis (EDA) forms the empirical foundation before predictive modelling. Descriptive statistics (mean, standard deviation, quartiles), Pearson linear correlation ($r$), and Spearman rank correlation ($\rho$) quantify how capacity, temperature, voltage, and internal resistance co-vary over cycling. For identifying anomalous observations, classical nonparametric and parametric rules—notably Tukey's $1.5 \times \text{IQR}$ fence [13] and Z-score standardization described by Iglewicz and Hoaglin [14]—provide transparent, interpretable outlier labelling without modifying underlying experimental datasets.

## 8. Machine Learning for Battery Capacity Prediction

Data-driven machine learning has emerged as a powerful complement to physics-based electrochemical modelling for SOH estimation and remaining useful life (RUL) prediction [8], [9], [10]. Severson *et al.* [9] demonstrated that regularized regression models trained on early-cycle discharge voltage-curve features can accurately predict battery cycle life prior to substantial capacity fade. Ng *et al.* [10] reviewed the application of supervised learning algorithms—including linear models, support vector machines, ensemble tree methods such as Random Forests [11], and neural networks—for SOC and SOH prediction, highlighting the critical importance of domain-aware validation, prevention of data leakage, and careful handling of out-of-distribution extrapolation. Random Forest regression, introduced by Breiman [11], aggregates bootstrap-sampled decision trees to capture nonlinear relationships robustly, though tree ensembles remain piecewise constant outside their training domain.

## 9. Battery Anomaly Detection

Early detection of abnormal voltage drops, thermal excursions, or sudden capacity shifts supports proactive maintenance and safety investigation. Hu *et al.* [12] reviewed lithium-ion battery fault mechanisms, observable fault features, and diagnostic methodologies, classifying approaches into threshold/rule-based checks, model-based residual generation, and data-driven statistical or machine learning detectors. Importantly, the literature emphasizes that macroscopic statistical anomalies in cycling logs can stem from sensor noise, ambient test-chamber fluctuations, or rest-period capacity recovery rather than confirmed internal cell faults [12], [14].

## 10. UPS Systems and Data-Centre Backup Energy

Global data-centre electricity demand represents a major pillar of modern digital infrastructure, making power-delivery efficiency and reliability central engineering concerns [16]. Masanet *et al.* [16] documented how improvements in IT equipment efficiency and infrastructure power usage effectiveness (PUE) have shaped data-centre energy consumption, while emphasizing ongoing efficiency and power-management opportunities. For stationary backup power, IEEE Std 1184-2022 [15] provides engineering guidance on selecting, sizing, maintaining, and testing batteries for Uninterruptible Power Supply (UPS) systems, highlighting the roles of battery ageing, usable capacity, inverter conversion efficiency, and reserve design margins. CellSense translates these conceptual parameters into an educational constant-load simulator while explicitly noting that real industrial UPS sizing requires full IEEE Std 1184 / manufacturer discharge-table engineering rather than simplified linear equations.

## 11. Summary: Literature vs. CellSense Scope

| Topic | Established Literature Basis | CellSense Implementation Scope |
| :--- | :--- | :--- |
| Electrochemical ageing | SEI growth, LLI, LAM, plating, impedance rise [4]–[7] | Educational chemistry context; CSV cycling data cannot directly prove microscopic mechanisms |
| Dataset & preprocessing | NASA PCoE 18650 `.mat` repository [1] | Dynamic SciPy `.mat` inspector, 12-column CSV exporter, non-destructive validation |
| SOH & statistical analysis | Capacity-based SOH [8], Tukey IQR [13], Z-score [14] | Browser-native SOH, fade, rolling OLS rate, Pearson/Spearman, IQR/Z-score anomaly rules |
| ML prediction | Regression & tree ensembles [9]–[11] | Linear, Polynomial (deg 2–4), seeded Random Forest with chronological/battery-wise splits |
| Data-centre UPS backup | IEEE Std 1184-2022 [15], data-centre energy efficiency [16] | Transparent constant-load educational simulator and Scenarios A–F optimisation lab |
