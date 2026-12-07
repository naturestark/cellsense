import type {
  ColumnMapping,
  DatasetValidationReport,
  ParsedDataset,
  StandardFieldKey,
  ValidationCheckItem,
  ValidationIssue,
} from '../types/dataset';
import { parseStrictNumber } from './statisticsService';

export function validateBatteryDataset(
  dataset: ParsedDataset,
  mapping: ColumnMapping
): DatasetValidationReport {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  const checks: ValidationCheckItem[] = [];

  const isReadable = dataset.columnCount > 0 && dataset.rowCount > 0;
  checks.push({
    label: 'CSV Readable & Structured',
    status: isReadable ? 'pass' : 'fail',
    detail: isReadable
      ? `${dataset.rowCount} rows across ${dataset.columnCount} columns loaded in browser memory.`
      : 'No readable rows detected.',
  });
  if (!isReadable) {
    errors.push({
      id: 'err-unreadable',
      severity: 'error',
      code: 'UNREADABLE_CSV',
      title: 'Dataset is not readable',
      detail: 'The CSV file contains no valid header or data rows.',
    });
  }

  const numericCols = dataset.columnProfiles.filter((c) => c.isNumeric);
  const hasNumericColumns = numericCols.length > 0;
  checks.push({
    label: 'Numeric Measurement Columns',
    status: hasNumericColumns ? 'pass' : 'fail',
    detail: hasNumericColumns
      ? `${numericCols.length} of ${dataset.columnCount} columns identified as numeric.`
      : 'No numeric measurement columns found.',
  });
  if (!hasNumericColumns) {
    errors.push({
      id: 'err-no-numeric',
      severity: 'error',
      code: 'NO_NUMERIC_COLUMNS',
      title: 'No numeric measurement columns detected',
      detail: 'Battery analysis requires numeric measurements such as capacity, voltage, temperature, or cycle index.',
    });
  }

  for (const w of dataset.parseWarnings) {
    warnings.push({
      id: `warn-parse-${warnings.length}`,
      severity: 'warning',
      code: 'INCONSISTENT_COLUMNS',
      title: 'Inconsistent column count detected',
      detail: w,
    });
  }

  const cycleCol = mapping.cycleNumber;
  const cycleProfile = cycleCol ? dataset.columnProfiles.find((c) => c.name === cycleCol) : undefined;
  const hasCycleNumber = Boolean(cycleCol && cycleProfile?.isNumeric);
  checks.push({
    label: 'Cycle Number Mapped',
    status: hasCycleNumber ? 'pass' : 'warn',
    detail: hasCycleNumber
      ? `Mapped to "${cycleCol}" (${cycleProfile?.numericCount ?? 0} numeric values).`
      : cycleCol
      ? `Mapped column "${cycleCol}" is non-numeric.`
      : 'Unmapped — map Cycle Number to unlock cycle-indexed degradation charts.',
  });
  if (!hasCycleNumber) {
    warnings.push({
      id: 'warn-no-cycle',
      severity: 'warning',
      code: 'MISSING_CYCLE_MAPPING',
      title: 'Cycle number column not mapped or non-numeric',
      detail: 'Map a numeric Cycle Number column to generate cycle-indexed scientific visualizations.',
    });
  }

  const capCol = mapping.dischargeCapacity;
  const capProfile = capCol ? dataset.columnProfiles.find((c) => c.name === capCol) : undefined;
  const hasDischargeCapacity = Boolean(capCol && capProfile?.isNumeric);
  checks.push({
    label: 'Discharge Capacity Mapped',
    status: hasDischargeCapacity ? 'pass' : 'warn',
    detail: hasDischargeCapacity
      ? `Mapped to "${capCol}" (${capProfile?.numericCount ?? 0} numeric values).`
      : capCol
      ? `Mapped column "${capCol}" is non-numeric.`
      : 'Unmapped — map Discharge Capacity to track capacity fade.',
  });
  if (!hasDischargeCapacity) {
    warnings.push({
      id: 'warn-no-capacity',
      severity: 'warning',
      code: 'MISSING_CAPACITY_MAPPING',
      title: 'Discharge capacity column not mapped or non-numeric',
      detail: 'Dataset remains usable for inspection and statistics, but capacity-fade charts require a mapped numeric Discharge Capacity column.',
    });
  }

  checks.push({
    label: 'Missing Values Check',
    status: dataset.totalMissingCells === 0 ? 'pass' : 'warn',
    detail:
      dataset.totalMissingCells === 0
        ? 'No missing cells detected.'
        : `${dataset.totalMissingCells} missing cell(s) preserved verbatim (never fabricated).`,
  });
  if (dataset.totalMissingCells > 0) {
    warnings.push({
      id: 'warn-missing-cells',
      severity: 'warning',
      code: 'MISSING_VALUES',
      title: `${dataset.totalMissingCells} missing value(s) detected`,
      detail: 'Missing values are excluded from statistical calculations and never filled with synthetic numbers.',
    });
  }

  checks.push({
    label: 'Duplicate Rows Check',
    status: dataset.duplicateRowCount === 0 ? 'pass' : 'warn',
    detail:
      dataset.duplicateRowCount === 0
        ? 'No exact duplicate rows found.'
        : `${dataset.duplicateRowCount} exact duplicate row(s) flagged for review.`,
  });
  if (dataset.duplicateRowCount > 0) {
    warnings.push({
      id: 'warn-duplicates',
      severity: 'warning',
      code: 'DUPLICATE_ROWS',
      title: `${dataset.duplicateRowCount} duplicate row(s) detected`,
      detail: 'Duplicate rows were kept intact without automatic deletion so you can verify experimental logs.',
    });
  }

  let suspiciousTotal = 0;
  const checkRange = (
    field: StandardFieldKey,
    label: string,
    predicate: (val: number) => boolean,
    reason: string
  ) => {
    const col = mapping[field];
    if (!col) return;
    let flagged = 0;
    for (const row of dataset.rawRows) {
      const num = parseStrictNumber(row[col]);
      if (num !== null && predicate(num)) {
        flagged += 1;
      }
    }
    if (flagged > 0) {
      suspiciousTotal += flagged;
      warnings.push({
        id: `warn-range-${field}`,
        severity: 'warning',
        code: 'IMPLAUSIBLE_VALUES',
        title: `${flagged} value(s) in "${col}" (${label}) require inspection`,
        detail: `${reason} CellSense never deletes suspicious measurements automatically.`,
      });
    }
  };

  checkRange('cycleNumber', 'Cycle Number', (v) => v < 0, 'Negative cycle index detected.');
  checkRange('dischargeCapacity', 'Discharge Capacity', (v) => v < 0, 'Negative discharge capacity detected.');
  checkRange('chargeCapacity', 'Charge Capacity', (v) => v < 0, 'Negative charge capacity detected.');
  checkRange('internalResistance', 'Internal Resistance', (v) => v < 0, 'Negative internal resistance detected.');
  checkRange('dischargeDuration', 'Discharge Duration', (v) => v < 0, 'Negative discharge duration detected.');
  checkRange('temperature', 'Temperature', (v) => v < -40 || v > 100, 'Temperature outside -40 °C to 100 °C inspection range.');
  checkRange('voltage', 'Voltage', (v) => v < 0 || v > 1000, 'Voltage outside 0 V to 1000 V inspection range.');

  checks.push({
    label: 'Physical Plausibility & Sign Check',
    status: suspiciousTotal === 0 ? 'pass' : 'warn',
    detail:
      suspiciousTotal === 0
        ? 'No negative or out-of-range values flagged in currently mapped fields.'
        : `${suspiciousTotal} value(s) flagged for manual scientific review (none deleted).`,
  });

  return {
    isReadable,
    isUsable: errors.length === 0,
    hasNumericColumns,
    hasCycleNumber,
    hasDischargeCapacity,
    errors,
    warnings,
    checks,
  };
}
