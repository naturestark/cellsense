"""Non-destructive scientific validation for extracted NASA battery DataFrames."""

from __future__ import annotations

from typing import Any

import pandas as pd


def validate_extracted_dataframe(
    df: pd.DataFrame,
    source_filename: str,
) -> tuple[pd.DataFrame, dict[str, Any]]:
    """Validates extracted records without silently deleting questionable entries."""
    findings: list[dict[str, Any]] = []

    def add_finding(severity: str, check: str, count: int, detail: str) -> None:
        findings.append(
            {
                "source_file": source_filename,
                "severity": severity,
                "check": check,
                "affected_records": count,
                "detail": detail,
            }
        )

    total_records = len(df)
    if total_records == 0:
        add_finding("error", "empty_extraction", 0, "Zero records were extracted from the MAT file.")
        return pd.DataFrame(findings), {"records_extracted": 0, "records_retained": 0, "records_flagged": 0}

    # 1. Missing battery IDs
    missing_bid = int(df["battery_id"].isna().sum() + (df["battery_id"].astype(str).str.strip() == "").sum())
    if missing_bid > 0:
        add_finding("error", "missing_battery_id", missing_bid, "One or more records are missing battery_id.")

    # 2. Invalid cycle numbers
    invalid_cyc = int((pd.to_numeric(df["cycle_number"], errors="coerce").fillna(-1) <= 0).sum())
    if invalid_cyc > 0:
        add_finding("warning", "invalid_cycle_number", invalid_cyc, "Non-positive or non-numeric cycle numbers detected.")

    # 3. Missing discharge operations
    discharge_df = df[df["operation_type"] == "discharge"]
    if len(discharge_df) == 0:
        add_finding("error", "missing_discharge_operations", total_records, "No discharge operations found; capacity degradation cannot be computed.")

    # 4. Duplicate records
    dup_count = int(df.duplicated().sum())
    if dup_count > 0:
        add_finding("warning", "duplicate_records", dup_count, "Exact duplicate rows detected and preserved for user review.")

    # 5. Missing timestamps
    missing_ts = int((df["measurement_time"].fillna("").astype(str).str.strip() == "").sum())
    if missing_ts > 0:
        add_finding("warning", "invalid_measurement_timestamp", missing_ts, "Missing or unparseable MATLAB date vectors.")

    # 6. Invalid discharge capacity values (negative or missing on discharge rows)
    dis_cap = pd.to_numeric(discharge_df["discharge_capacity_ah"], errors="coerce")
    neg_cap = int((dis_cap < 0).sum())
    miss_cap = int(dis_cap.isna().sum())
    if neg_cap > 0:
        add_finding("warning", "invalid_capacity_negative", neg_cap, "Negative discharge capacity values flagged (not deleted).")
    if miss_cap > 0:
        add_finding("warning", "missing_discharge_capacity", miss_cap, "Discharge rows missing recorded capacity.")

    # 7. Unexpected voltage values (< 0 V or > 5.0 V for single 18650 Li-ion cell)
    volt = pd.to_numeric(df["voltage"], errors="coerce")
    bad_volt = int(((volt < 0) | (volt > 5.0)).sum())
    if bad_volt > 0:
        add_finding("warning", "unexpected_voltage", bad_volt, "Mean cycle voltage outside 0.0–5.0 V single-cell inspection bounds.")

    # 8. Unexpected current values (|I| > 50 A)
    curr = pd.to_numeric(df["current"], errors="coerce")
    bad_curr = int((curr.abs() > 50.0).sum())
    if bad_curr > 0:
        add_finding("warning", "unexpected_current", bad_curr, "Mean cycle current magnitude exceeds 50 A single-cell inspection bound.")

    # 9. Missing values summary per column
    available_fields: list[str] = []
    unavailable_fields: list[str] = []
    for col in df.columns:
        non_empty = int(df[col].notna().sum())
        if df[col].dtype == object:
            non_empty = int((df[col].fillna("").astype(str).str.strip() != "").sum())
        if non_empty > 0:
            available_fields.append(col)
        else:
            unavailable_fields.append(col)

    flagged_total = sum(f["affected_records"] for f in findings if f["severity"] in ("warning", "error"))
    if len(findings) == 0:
        add_finding("info", "all_checks_passed", 0, "All validation checks passed without warnings or errors.")

    summary = {
        "records_extracted": total_records,
        "records_retained": total_records,  # Non-destructive: raw rows retained
        "records_flagged": flagged_total,
        "available_fields": available_fields,
        "unavailable_fields": unavailable_fields,
        "warning_count": sum(1 for f in findings if f["severity"] == "warning"),
        "error_count": sum(1 for f in findings if f["severity"] == "error"),
    }
    return pd.DataFrame(findings), summary
