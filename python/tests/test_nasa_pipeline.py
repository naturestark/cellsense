"""Unit tests for CellSense Task 007 NASA MATLAB Preprocessing Pipeline.

IMPORTANT: Uses small synthetic .mat fixtures created via scipy.io.savemat strictly
for software verification. These synthetic fixtures are test data only and must never
be mixed into scientific research results.
"""

from __future__ import annotations

import json
import sys
import tempfile
import unittest
from pathlib import Path

import numpy as np
import pandas as pd
from scipy.io import savemat

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from nasa_preprocessing.inspector import inspect_mat_file
from nasa_preprocessing.extractor import STANDARD_COLUMNS, extract_nasa_mat, format_matlab_datevec, integrate_capacity_ah
from nasa_preprocessing.validator import validate_extracted_dataframe
from nasa_preprocessing.exporter import run_nasa_pipeline


def _make_synthetic_nasa_mat(
    filepath: Path,
    battery_id: str = "SYNTH_TEST_B0005",
    include_recorded_capacity: bool = True,
    include_negative_cap: bool = False,
    include_duplicate_discharge: bool = False,
) -> None:
    """Creates a small synthetic MATLAB .mat file mimicking NASA PCoE cycle struct layout."""
    cycles = []

    # Cycle 1: Charge operation (no discharge capacity)
    cycles.append(
        {
            "type": "charge",
            "ambient_temperature": 24.0,
            "time": np.array([2008, 4, 2, 13, 8, 17], dtype=float),
            "data": {
                "Voltage_measured": np.array([3.8, 4.0, 4.2], dtype=float),
                "Current_measured": np.array([1.5, 1.5, 0.2], dtype=float),
                "Temperature_measured": np.array([24.1, 24.5, 24.8], dtype=float),
                "Time": np.array([0.0, 1800.0, 3600.0], dtype=float),
            },
        }
    )

    # Cycle 2: Discharge operation #1
    dis1_data = {
        "Voltage_measured": np.array([4.1, 3.7, 2.7], dtype=float),
        "Current_measured": np.array([-2.0, -2.0, -2.0], dtype=float),
        "Temperature_measured": np.array([25.0, 27.0, 30.0], dtype=float),
        "Time": np.array([0.0, 1800.0, 3600.0], dtype=float),  # 2.0 A * 1 hr = 2.0 Ah
    }
    if include_recorded_capacity:
        dis1_data["Capacity"] = np.array([1.856], dtype=float)
    cycles.append(
        {
            "type": "discharge",
            "ambient_temperature": 24.0,
            "time": np.array([2008, 4, 2, 15, 25, 41], dtype=float),
            "data": dis1_data,
        }
    )

    if include_duplicate_discharge:
        cycles.append(cycles[-1])

    # Cycle 3: Impedance operation
    cycles.append(
        {
            "type": "impedance",
            "ambient_temperature": 24.0,
            "time": np.array([2008, 4, 2, 16, 40, 0], dtype=float),
            "data": {
                "Re": np.array([0.045], dtype=float),
                "Rct": np.array([0.065], dtype=float),
            },
        }
    )

    # Cycle 4: Discharge operation #2 (optionally negative capacity to test validation flagging)
    dis2_data = {
        "Voltage_measured": np.array([4.0, 3.6, 2.7], dtype=float),
        "Current_measured": np.array([-2.0, -2.0, -2.0], dtype=float),
        "Temperature_measured": np.array([25.5, 28.0, 31.0], dtype=float),
        "Time": np.array([0.0, 1750.0, 3500.0], dtype=float),
        "Capacity": np.array([-0.25 if include_negative_cap else 1.842], dtype=float),
    }
    cycles.append(
        {
            "type": "discharge",
            "ambient_temperature": 24.0,
            "time": np.array([2008, 4, 2, 18, 0, 0], dtype=float),
            "data": dis2_data,
        }
    )

    savemat(str(filepath), {battery_id: {"cycle": np.array(cycles, dtype=object)}})


class TestNasaPreprocessingPipeline(unittest.TestCase):
    def test_mat_inspection_supported_and_unsupported(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            supported_path = Path(tmp) / "SYNTH_TEST_B0005.mat"
            _make_synthetic_nasa_mat(supported_path)
            info = inspect_mat_file(supported_path)
            self.assertTrue(info["supported_nasa_cycle_layout"])
            self.assertEqual(info["detected_batteries"][0]["battery_id"], "SYNTH_TEST_B0005")
            self.assertEqual(info["detected_batteries"][0]["operation_counts"]["discharge"], 2)
            self.assertEqual(info["detected_batteries"][0]["operation_counts"]["charge"], 1)
            self.assertEqual(info["detected_batteries"][0]["operation_counts"]["impedance"], 1)

            unsupported_path = Path(tmp) / "unsupported.mat"
            savemat(str(unsupported_path), {"random_matrix": np.ones((3, 3))})
            bad_info = inspect_mat_file(unsupported_path)
            self.assertFalse(bad_info["supported_nasa_cycle_layout"])
            self.assertIsNotNone(bad_info["unsupported_reason"])

    def test_cycle_and_capacity_extraction_recorded_vs_integrated(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            # Recorded capacity preferred
            p1 = Path(tmp) / "recorded.mat"
            _make_synthetic_nasa_mat(p1, include_recorded_capacity=True)
            df1, notes1 = extract_nasa_mat(p1)
            dis1 = df1[df1["operation_type"] == "discharge"]
            self.assertAlmostEqual(float(dis1.iloc[0]["discharge_capacity_ah"]), 1.856, places=5)
            self.assertEqual(notes1["capacity_extraction_methods"]["direct_recorded"], 2)
            # Charge capacity must not be mixed with discharge capacity
            chg1 = df1[df1["operation_type"] == "charge"]
            self.assertTrue(pd.isna(chg1.iloc[0]["discharge_capacity_ah"]))
            # Impedance Re + Rct = 0.045 + 0.065 = 0.110 Ohm
            imp1 = df1[df1["operation_type"] == "impedance"]
            self.assertAlmostEqual(float(imp1.iloc[0]["internal_resistance"]), 0.110, places=5)

            # Integrated fallback when Capacity is omitted (2.0 A * 3600 s / 3600 = 2.0 Ah)
            p2 = Path(tmp) / "integrated.mat"
            _make_synthetic_nasa_mat(p2, include_recorded_capacity=False)
            df2, notes2 = extract_nasa_mat(p2)
            dis2 = df2[df2["operation_type"] == "discharge"]
            self.assertAlmostEqual(float(dis2.iloc[0]["discharge_capacity_ah"]), 2.0, places=5)
            self.assertEqual(notes2["capacity_extraction_methods"]["integrated_current_time"], 1)

    def test_unit_conversions_and_timestamps(self) -> None:
        self.assertEqual(format_matlab_datevec([2008, 4, 2, 15, 25, 41]), "2008-04-02 15:25:41")
        cap = integrate_capacity_ah(np.array([-2.0, -2.0]), np.array([0.0, 1800.0]))
        self.assertAlmostEqual(cap or 0.0, 1.0, places=6)

    def test_validation_flags_negative_capacity_and_duplicates_without_deletion(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp) / "suspect.mat"
            _make_synthetic_nasa_mat(p, include_negative_cap=True, include_duplicate_discharge=True)
            df, _ = extract_nasa_mat(p)
            val_df, summary = validate_extracted_dataframe(df, p.name)
            checks = set(val_df["check"].tolist())
            self.assertIn("invalid_capacity_negative", checks)
            self.assertEqual(summary["records_extracted"], summary["records_retained"])

    def test_multi_battery_export_and_metadata_generation(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            b1 = Path(tmp) / "SYNTH_TEST_B0005.mat"
            b2 = Path(tmp) / "SYNTH_TEST_B0006.mat"
            _make_synthetic_nasa_mat(b1, battery_id="SYNTH_TEST_B0005")
            _make_synthetic_nasa_mat(b2, battery_id="SYNTH_TEST_B0006")
            out_dir = Path(tmp) / "exports"

            res = run_nasa_pipeline([b1, b2], out_dir, dataset_name="Synthetic Test Fixture")
            for fpath in res["output_files"].values():
                self.assertTrue(Path(fpath).exists())

            clean_df = pd.read_csv(out_dir / "cellsense_battery_data.csv")
            self.assertEqual(list(clean_df.columns), STANDARD_COLUMNS)
            # Battery IDs preserved separately without merging
            self.assertEqual(sorted(clean_df["battery_id"].unique().tolist()), ["SYNTH_TEST_B0005", "SYNTH_TEST_B0006"])
            # Unavailable charge_capacity_ah stays NaN/empty, never fabricated
            self.assertTrue(clean_df["charge_capacity_ah"].isna().all())

            meta = json.loads((out_dir / "cellsense_dataset_metadata.json").read_text(encoding="utf-8"))
            self.assertEqual(meta["battery_identifiers"], ["SYNTH_TEST_B0005", "SYNTH_TEST_B0006"])
            self.assertIn("discharge_capacity_ah", meta["available_columns"])
            self.assertIn("charge_capacity_ah", meta["unavailable_columns"])


if __name__ == "__main__":
    unittest.main()
