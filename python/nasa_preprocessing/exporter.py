"""Runs the full reproducible NASA .mat -> CellSense CSV/JSON/MD export pipeline."""

from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Sequence

import pandas as pd

from .extractor import STANDARD_COLUMNS, extract_nasa_mat
from .validator import validate_extracted_dataframe

NASA_SOURCE_URL = (
    "https://www.nasa.gov/intelligent-systems-division/discovery-and-systems-health/pcoe/pcoe-data-set-repository/"
)

STANDARD_UNITS = {
    "cycle_number": "cycles",
    "temperature": "degC",
    "voltage": "V",
    "current": "A",
    "discharge_capacity_ah": "Ah",
    "charge_capacity_ah": "Ah",
    "internal_resistance": "Ohm",
    "discharge_duration_seconds": "s",
}


def run_nasa_pipeline(
    mat_filepaths: Sequence[str | Path],
    output_dir: str | Path,
    dataset_name: str = "NASA PCoE Li-ion Battery Aging",
    discharge_only_clean: bool = True,
) -> dict[str, Any]:
    """Processes one or more NASA .mat files and writes all 5 standardized CellSense output files."""
    out = Path(output_dir)
    out.mkdir(parents=True, exist_ok=True)

    raw_frames: list[pd.DataFrame] = []
    validation_frames: list[pd.DataFrame] = []
    original_files: list[str] = []
    extraction_logs: list[dict[str, Any]] = []

    for fp in mat_filepaths:
        path = Path(fp)
        original_files.append(path.name)
        df_raw, notes = extract_nasa_mat(path, dataset_name=dataset_name)
        raw_frames.append(df_raw)
        val_df, val_summary = validate_extracted_dataframe(df_raw, path.name)
        validation_frames.append(val_df)
        extraction_logs.append({"file": path.name, "notes": notes, "validation_summary": val_summary})

    combined_raw = pd.concat(raw_frames, ignore_index=True) if raw_frames else pd.DataFrame(columns=STANDARD_COLUMNS)
    combined_validation = (
        pd.concat(validation_frames, ignore_index=True)
        if validation_frames
        else pd.DataFrame(columns=["source_file", "severity", "check", "affected_records", "detail"])
    )

    # Preserve cycle ordering per battery without merging different battery IDs
    combined_raw = combined_raw.sort_values(by=["battery_id", "operation_type", "cycle_number"], kind="mergesort")

    if discharge_only_clean:
        clean_df = combined_raw[combined_raw["operation_type"] == "discharge"].copy()
    else:
        clean_df = combined_raw.copy()

    # 1. cellsense_raw_extracted.csv
    raw_csv_path = out / "cellsense_raw_extracted.csv"
    combined_raw.to_csv(raw_csv_path, index=False)

    # 2. cellsense_battery_data.csv
    clean_csv_path = out / "cellsense_battery_data.csv"
    clean_df.to_csv(clean_csv_path, index=False)

    # 3. cellsense_validation_report.csv
    val_csv_path = out / "cellsense_validation_report.csv"
    combined_validation.to_csv(val_csv_path, index=False)

    # 4. cellsense_dataset_metadata.json
    battery_ids = sorted(combined_raw["battery_id"].dropna().astype(str).unique().tolist())
    available_cols = [
        c for c in STANDARD_COLUMNS if clean_df[c].notna().any() and (clean_df[c].astype(str).str.strip() != "").any()
    ]
    unavailable_cols = [c for c in STANDARD_COLUMNS if c not in available_cols]
    export_date = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    metadata = {
        "dataset_name": dataset_name,
        "dataset_source": "NASA Ames Prognostics Center of Excellence (PCoE) — Li-ion Battery Aging Dataset",
        "source_reference_url": NASA_SOURCE_URL,
        "original_filenames": original_files,
        "battery_identifiers": battery_ids,
        "units": STANDARD_UNITS,
        "available_columns": available_cols,
        "unavailable_columns": unavailable_cols,
        "raw_extracted_rows": int(len(combined_raw)),
        "standardized_export_rows": int(len(clean_df)),
        "processing_date_utc": export_date,
        "processing_method": (
            "Python scipy.io.loadmat dynamic inspection + cycle-level extraction "
            "(recorded discharge Capacity preferred; trapezoidal |I|dt/3600 fallback if absent; "
            "non-destructive validation)."
        ),
        "known_limitations": [
            "NASA PCoE B0005-B0018 files record Capacity on discharge cycles only; charge_capacity_ah remains empty.",
            "Impedance cycles (Re, Rct) are recorded separately from discharge cycles in standard NASA files.",
            "Does not claim compatibility with all NASA MAT schemas (e.g. RW* randomized-walk step layouts require separate parsing).",
        ],
    }
    meta_json_path = out / "cellsense_dataset_metadata.json"
    meta_json_path.write_text(json.dumps(metadata, indent=2) + "\n", encoding="utf-8")

    # 5. cellsense_preprocessing_report.md
    report_lines = [
        "# CellSense NASA Battery Preprocessing Report",
        "",
        f"- **Dataset Name:** {dataset_name}",
        f"- **Official Source:** {NASA_SOURCE_URL}",
        f"- **Original Files Processed:** {', '.join(original_files)}",
        f"- **Battery Identifiers:** {', '.join(battery_ids) if battery_ids else 'None'}",
        f"- **Processing Date (UTC):** {export_date}",
        f"- **Raw Extracted Records:** {len(combined_raw)}",
        f"- **Standardized Export Records (`cellsense_battery_data.csv`):** {len(clean_df)}",
        "",
        "## Field Availability",
        f"- **Available Columns:** {', '.join(available_cols) if available_cols else 'None'}",
        f"- **Unavailable (Left Empty, Never Fabricated):** {', '.join(unavailable_cols) if unavailable_cols else 'None'}",
        "",
        "## Processing Method & Assumptions",
        "- MATLAB `.mat` files inspected dynamically via `scipy.io.loadmat` without hardcoding a single battery ID.",
        "- Discharge capacity uses the dataset's directly recorded `Capacity` (Ah) whenever present; if absent, trapezoidal current-time integration `integral(|I| dt) / 3600` is used and logged.",
        "- Suspicious or missing measurements are flagged in `cellsense_validation_report.csv` and never silently deleted.",
        "- Original uploaded `.mat` files are never overwritten.",
    ]
    report_md_path = out / "cellsense_preprocessing_report.md"
    report_md_path.write_text("\n".join(report_lines) + "\n", encoding="utf-8")

    return {
        "metadata": metadata,
        "output_files": {
            "standardized_csv": str(clean_csv_path),
            "metadata_json": str(meta_json_path),
            "validation_csv": str(val_csv_path),
            "preprocessing_report_md": str(report_md_path),
            "raw_extracted_csv": str(raw_csv_path),
        },
        "extraction_logs": extraction_logs,
    }
