# Problem Statement

**Project Title:** CellSense: AI-Powered Battery Health Monitoring, Degradation Prediction and Backup Runtime Estimation Platform

## 1. Context of the Problem

Lithium-ion batteries are widely deployed in stationary energy storage and data-centre Uninterruptible Power Supply (UPS) systems because of their high gravimetric and volumetric energy density, compact footprint, and fast recharge characteristics compared with traditional valve-regulated lead-acid (VRLA) batteries. Despite these advantages, lithium-ion cells undergo progressive, irreversible electrochemical ageing during operation and storage. This degradation manifests macroscopically as declining discharge capacity, falling State of Health (SOH), rising internal resistance, and heightened thermal sensitivity.

In critical digital infrastructure such as enterprise and cloud data centres, backup battery banks bridge the gap between a utility power interruption and either standby generator transfer or orderly server shutdown. If battery degradation is poorly understood or overlooked, nominal nameplate capacity can significantly overestimate actual usable backup energy, creating operational risk during power outages.

## 2. Core Challenges in Existing Workflows

Students, researchers, and junior energy-systems analysts investigating battery degradation and backup power planning face four persistent practical barriers:

1. **Fragmented Analytical Workflows:** Electrochemical cycling datasets (such as NASA PCoE `.mat` archives) require scientific programming to unpack, statistical software to clean and correlate, machine learning notebooks to forecast capacity, and separate engineering calculators to estimate UPS runtime. Disconnected tools break data lineage and make end-to-end learning difficult.
2. **Risk of Methodological Errors in Predictive Modelling:** Naive application of machine learning to battery cycling data frequently introduces temporal data leakage (for example, random train–test splitting across cycles of the same cell) or hides the distinction between held-out test accuracy and out-of-domain future extrapolation.
3. **Opaque Anomaly and Risk Interpretation:** Raw cycling measurements often contain sensor spikes, rest-period capacity recovery, or logging glitches. Without transparent statistical rules and non-destructive raw-row inspection, analysts may misinterpret measurement noise as imminent cell failure or discard valid experimental records.
4. **Lack of Transparency Between Experimental Data and Simulated Infrastructure:** Many software tools blur the boundary between measured laboratory cell performance and hypothetical pack-level backup runtime estimates, obscuring how SOH, usable State of Charge (SOC), UPS conversion efficiency, reserve margins, and server load composition interact.

## 3. Problem Statement Summary

There is a need for an accessible, reproducible, zero-cost educational research platform that unifies experimental lithium-ion battery data preprocessing, quantitative SOH and degradation analysis, statistical anomaly detection, leakage-free machine learning forecasting, and transparent data-centre UPS backup energy simulation within a single web-based environment—while rigorously separating measured laboratory data, calculated metrics, model predictions, and simulated engineering estimates.
