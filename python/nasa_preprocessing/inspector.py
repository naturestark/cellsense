"""Dynamic MATLAB (.mat) structure inspector for NASA battery ageing datasets."""

from __future__ import annotations

from pathlib import Path
from typing import Any

import numpy as np
from scipy.io import loadmat


def _field_names(obj: Any) -> list[str]:
    if hasattr(obj, "_fieldnames"):
        return list(obj._fieldnames)
    if isinstance(obj, np.void) and obj.dtype.names:
        return list(obj.dtype.names)
    if isinstance(obj, dict):
        return list(obj.keys())
    return []


def _get_field(obj: Any, name: str) -> Any:
    if hasattr(obj, name):
        return getattr(obj, name)
    if isinstance(obj, dict) and name in obj:
        return obj[name]
    if isinstance(obj, np.void) and obj.dtype.names and name in obj.dtype.names:
        return obj[name]
    return None


def _as_sequence(obj: Any) -> list[Any]:
    if obj is None:
        return []
    if isinstance(obj, np.ndarray):
        return list(obj.flat)
    if isinstance(obj, (list, tuple)):
        return list(obj)
    return [obj]


def inspect_mat_file(filepath: str | Path) -> dict[str, Any]:
    """Inspects a MATLAB .mat file without hardcoding variable names or schemas."""
    path = Path(filepath)
    if not path.exists():
        raise FileNotFoundError(f"MATLAB file not found: {path}")

    mat = loadmat(str(path), squeeze_me=True, struct_as_record=False)
    user_vars = {k: v for k, v in mat.items() if not k.startswith("__")}

    variables_summary: list[dict[str, Any]] = []
    detected_batteries: list[dict[str, Any]] = []

    for var_name, val in user_vars.items():
        shape = list(val.shape) if hasattr(val, "shape") else []
        fields = _field_names(val)
        variables_summary.append(
            {
                "name": var_name,
                "python_type": type(val).__name__,
                "shape": shape,
                "nested_fields": fields,
            }
        )

        # Check for NASA PCoE layout: top-level struct containing 'cycle'
        if "cycle" in fields:
            cycles = _as_sequence(_get_field(val, "cycle"))
            op_counts: dict[str, int] = {}
            data_fields_by_op: dict[str, set[str]] = {}
            for cyc in cycles:
                op_raw = _get_field(cyc, "type")
                op = str(op_raw).strip().lower() if op_raw is not None else "unknown"
                op_counts[op] = op_counts.get(op, 0) + 1
                data_obj = _get_field(cyc, "data")
                d_fields = _field_names(data_obj)
                data_fields_by_op.setdefault(op, set()).update(d_fields)

            detected_batteries.append(
                {
                    "battery_id": var_name,
                    "total_cycle_entries": len(cycles),
                    "operation_counts": op_counts,
                    "measurement_fields_by_operation": {
                        k: sorted(v) for k, v in data_fields_by_op.items()
                    },
                }
            )

    supported = len(detected_batteries) > 0
    unsupported_reason = None
    if not supported:
        unsupported_reason = (
            "No top-level MATLAB struct with a 'cycle' field was found. "
            "This file may use a different MATLAB schema (such as NASA Randomized Battery Usage 'data.step' "
            "or a non-battery .mat archive). Inspect variables_summary to verify the layout."
        )

    return {
        "file_name": path.name,
        "supported_nasa_cycle_layout": supported,
        "unsupported_reason": unsupported_reason,
        "variables_summary": variables_summary,
        "detected_batteries": detected_batteries,
    }
