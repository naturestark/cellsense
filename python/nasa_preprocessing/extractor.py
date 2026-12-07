"""Extracts standardized CellSense battery measurements from NASA PCoE MATLAB (.mat) files."""

from __future__ import annotations

from datetime import datetime
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
from scipy.io import loadmat

from .inspector import _as_sequence, _field_names, _get_field, inspect_mat_file

STANDARD_COLUMNS: list[str] = [
    "dataset_name",
    "battery_id",
    "cycle_number",
    "operation_type",
    "measurement_time",
    "temperature",
    "voltage",
    "current",
    "discharge_capacity_ah",
    "charge_capacity_ah",
    "internal_resistance",
    "discharge_duration_seconds",
]


def format_matlab_datevec(datevec: Any) -> str:
    """Converts a 6-element MATLAB date vector [Y, M, D, H, Min, Sec] into ISO-8601 string."""
    if datevec is None:
        return ""
    arr = np.asarray(datevec, dtype=float).ravel()
    if arr.size < 6 or not np.all(np.isfinite(arr[:6])):
        return ""
    year, month, day, hour, minute = [int(arr[i]) for i in range(5)]
    second = int(round(arr[5]))
    if second == 60:
        second = 59
    try:
        return datetime(year, month, day, hour, minute, second).strftime("%Y-%m-%d %H:%M:%S")
    except ValueError:
        return ""


def _safe_float_array(val: Any) -> np.ndarray:
    if val is None:
        return np.array([], dtype=float)
    arr = np.asarray(val, dtype=float).ravel()
    return arr[np.isfinite(arr)]


def _safe_scalar_float(val: Any) -> float | None:
    arr = _safe_float_array(val)
    if arr.size == 0:
        return None
    return float(arr[0])


def integrate_capacity_ah(current_a: np.ndarray, time_s: np.ndarray) -> float | None:
    """Fallback trapezoidal integration of |current| (A) over time (s) converted to Ah (divide by 3600)."""
    if current_a.size < 2 or time_s.size != current_a.size:
        return None
    order = np.argsort(time_s)
    t_sorted = time_s[order]
    i_sorted = np.abs(current_a[order])
    duration = t_sorted[-1] - t_sorted[0]
    if duration <= 0:
        return None
    amp_seconds = float(np.trapezoid(i_sorted, t_sorted)) if hasattr(np, "trapezoid") else float(np.trapz(i_sorted, t_sorted))
    return amp_seconds / 3600.0


def extract_nasa_mat(
    filepath: str | Path,
    dataset_name: str = "NASA PCoE Li-ion Battery Aging",
    include_operations: tuple[str, ...] = ("discharge", "charge", "impedance"),
) -> tuple[pd.DataFrame, dict[str, Any]]:
    """Extracts cycle-level records from a supported NASA PCoE .mat file without inventing missing fields."""
    inspection = inspect_mat_file(filepath)
    if not inspection["supported_nasa_cycle_layout"]:
        raise ValueError(inspection["unsupported_reason"])

    path = Path(filepath)
    mat = loadmat(str(path), squeeze_me=True, struct_as_record=False)
    rows: list[dict[str, Any]] = []
    capacity_method_counts = {"direct_recorded": 0, "integrated_current_time": 0, "unavailable": 0}
    resistance_notes: set[str] = set()

    for b_info in inspection["detected_batteries"]:
        battery_id = b_info["battery_id"]
        root_struct = mat[battery_id]
        cycles = _as_sequence(_get_field(root_struct, "cycle"))

        op_cycle_counter: dict[str, int] = {"discharge": 0, "charge": 0, "impedance": 0}

        for idx, cyc in enumerate(cycles, start=1):
            op_raw = _get_field(cyc, "type")
            op = str(op_raw).strip().lower() if op_raw is not None else "unknown"
            if op not in include_operations:
                continue

            if op in op_cycle_counter:
                op_cycle_counter[op] += 1
                cycle_num = op_cycle_counter[op]
            else:
                cycle_num = idx

            meas_time = format_matlab_datevec(_get_field(cyc, "time"))
            data_obj = _get_field(cyc, "data")
            data_fields = set(_field_names(data_obj))

            volt_arr = _safe_float_array(_get_field(data_obj, "Voltage_measured")) if "Voltage_measured" in data_fields else np.array([])
            curr_arr = _safe_float_array(_get_field(data_obj, "Current_measured")) if "Current_measured" in data_fields else np.array([])
            temp_arr = _safe_float_array(_get_field(data_obj, "Temperature_measured")) if "Temperature_measured" in data_fields else np.array([])
            time_arr = _safe_float_array(_get_field(data_obj, "Time")) if "Time" in data_fields else np.array([])

            voltage_mean = float(np.mean(volt_arr)) if volt_arr.size > 0 else np.nan
            current_mean = float(np.mean(curr_arr)) if curr_arr.size > 0 else np.nan

            if temp_arr.size > 0:
                temperature_val = float(np.mean(temp_arr))
            else:
                amb = _safe_scalar_float(_get_field(cyc, "ambient_temperature"))
                temperature_val = amb if amb is not None else np.nan

            discharge_cap_ah: float = np.nan
            charge_cap_ah: float = np.nan
            internal_res_ohm: float = np.nan
            duration_s: float = np.nan

            if op == "discharge":
                if time_arr.size >= 2:
                    duration_s = float(np.max(time_arr) - np.min(time_arr))
                recorded_cap = _safe_scalar_float(_get_field(data_obj, "Capacity")) if "Capacity" in data_fields else None
                if recorded_cap is not None:
                    discharge_cap_ah = recorded_cap
                    capacity_method_counts["direct_recorded"] += 1
                else:
                    integrated = integrate_capacity_ah(curr_arr, time_arr)
                    if integrated is not None:
                        discharge_cap_ah = integrated
                        capacity_method_counts["integrated_current_time"] += 1
                    else:
                        capacity_method_counts["unavailable"] += 1
            elif op == "charge":
                recorded_chg = _safe_scalar_float(_get_field(data_obj, "Capacity")) if "Capacity" in data_fields else None
                if recorded_chg is not None:
                    charge_cap_ah = recorded_chg
            elif op == "impedance":
                re_val = _safe_scalar_float(_get_field(data_obj, "Re")) if "Re" in data_fields else None
                rct_val = _safe_scalar_float(_get_field(data_obj, "Rct")) if "Rct" in data_fields else None
                if re_val is not None and rct_val is not None:
                    internal_res_ohm = re_val + rct_val
                    resistance_notes.add("internal_resistance computed as Re + Rct (Ohms) from EIS impedance cycles.")
                elif re_val is not None:
                    internal_res_ohm = re_val
                    resistance_notes.add("internal_resistance extracted as Re (Ohms) from EIS impedance cycles.")

            rows.append(
                {
                    "dataset_name": dataset_name,
                    "battery_id": battery_id,
                    "cycle_number": cycle_num,
                    "operation_type": op,
                    "measurement_time": meas_time,
                    "temperature": temperature_val,
                    "voltage": voltage_mean,
                    "current": current_mean,
                    "discharge_capacity_ah": discharge_cap_ah,
                    "charge_capacity_ah": charge_cap_ah,
                    "internal_resistance": internal_res_ohm,
                    "discharge_duration_seconds": duration_s,
                }
            )

    df = pd.DataFrame(rows, columns=STANDARD_COLUMNS)
    extraction_notes = {
        "source_file": path.name,
        "inspection": inspection,
        "capacity_extraction_methods": capacity_method_counts,
        "resistance_extraction_notes": sorted(resistance_notes),
    }
    return df, extraction_notes
