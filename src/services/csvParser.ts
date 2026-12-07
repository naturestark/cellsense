import Papa from 'papaparse';
import type { ColumnProfile, ParsedDataset } from '../types/dataset';
import { isMissingValue, parseStrictNumber } from './statisticsService';

export const MAX_CSV_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function validateCsvFileMetadata(file: Pick<File, 'name' | 'size' | 'type'>): string | null {
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.mat')) {
    return 'MATLAB (.mat) files are not directly supported. Please preprocess NASA or laboratory .mat files into standard comma-separated .csv files first.';
  }
  if (
    !lower.endsWith('.csv') &&
    file.type !== 'text/csv' &&
    file.type !== 'application/vnd.ms-excel'
  ) {
    return 'Unsupported file format. Please upload a standard comma-separated .csv file.';
  }
  if (file.size === 0) {
    return 'The selected CSV file is empty (0 bytes).';
  }
  if (file.size > MAX_CSV_FILE_SIZE_BYTES) {
    return `File size (${formatFileSize(file.size)}) exceeds the 25 MB browser-memory limit.`;
  }
  return null;
}

export function parseCsvText(
  csvText: string,
  fileName: string,
  fileSizeBytes: number
): { dataset: ParsedDataset | null; error: string | null } {
  const trimmed = csvText.replace(/^\uFEFF/, '').trim();
  if (!trimmed) {
    return { dataset: null, error: 'CSV file contains no readable rows.' };
  }

  const parsed = Papa.parse<string[]>(trimmed, {
    header: false,
    delimiter: ',',
    skipEmptyLines: 'greedy',
  });

  const fatalQuoteError = parsed.errors.find((e) => e.type === 'Quotes');
  if (fatalQuoteError) {
    return {
      dataset: null,
      error: `Malformed CSV quoting near row ${(fatalQuoteError.row ?? 0) + 1}: ${fatalQuoteError.message}`,
    };
  }

  const matrix = parsed.data.filter(
    (row) => Array.isArray(row) && row.some((cell) => String(cell ?? '').trim().length > 0)
  );
  if (matrix.length === 0) {
    return { dataset: null, error: 'CSV file contains no readable header or data rows.' };
  }

  const rawHeaders = matrix[0].map((h) => String(h ?? '').trim());
  if (rawHeaders.length === 0 || rawHeaders.every((h) => h === '')) {
    return { dataset: null, error: 'CSV header row is empty or missing column names.' };
  }

  const seenCounts = new Map<string, number>();
  const headers: string[] = rawHeaders.map((h, idx) => {
    const base = h || `Column_${idx + 1}`;
    const count = seenCounts.get(base) ?? 0;
    seenCounts.set(base, count + 1);
    return count === 0 ? base : `${base}_${count + 1}`;
  });

  const dataLines = matrix.slice(1);
  if (dataLines.length === 0) {
    return { dataset: null, error: 'CSV file has a header row but zero measurement rows.' };
  }

  const parseWarnings: string[] = [];
  let inconsistentColumnRows = 0;
  let totalMissingCells = 0;

  const rawRows: Record<string, string>[] = [];
  const rowSignatures = new Set<string>();
  let duplicateRowCount = 0;

  for (const cells of dataLines) {
    if (cells.length !== headers.length) {
      inconsistentColumnRows += 1;
    }
    const record: Record<string, string> = {};
    const signatureParts: string[] = [];
    for (let c = 0; c < headers.length; c += 1) {
      const value = cells[c] !== undefined ? String(cells[c]) : '';
      record[headers[c]] = value;
      signatureParts.push(value.trim());
      if (isMissingValue(value)) {
        totalMissingCells += 1;
      }
    }
    const signature = signatureParts.join('\u001f');
    if (rowSignatures.has(signature)) {
      duplicateRowCount += 1;
    } else {
      rowSignatures.add(signature);
    }
    rawRows.push(record);
  }

  if (inconsistentColumnRows > 0) {
    parseWarnings.push(
      `${inconsistentColumnRows} row(s) had a different column count than the ${headers.length}-column header. Missing cells were preserved as empty.`
    );
  }

  const columnProfiles: ColumnProfile[] = headers.map((col) => {
    let numericCount = 0;
    let nonNumericCount = 0;
    let missingCount = 0;

    for (const r of rawRows) {
      const rawVal = r[col];
      if (isMissingValue(rawVal)) {
        missingCount += 1;
      } else if (parseStrictNumber(rawVal) !== null) {
        numericCount += 1;
      } else {
        nonNumericCount += 1;
      }
    }

    const presentCount = numericCount + nonNumericCount;
    const isNumeric = numericCount > 0 && presentCount > 0 && numericCount / presentCount >= 0.8;

    return {
      name: col,
      isNumeric,
      numericCount,
      nonNumericCount,
      missingCount,
      totalCount: rawRows.length,
    };
  });

  return {
    dataset: {
      fileName,
      fileSizeBytes,
      uploadedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      headers,
      rawRows,
      rowCount: rawRows.length,
      columnCount: headers.length,
      duplicateRowCount,
      totalMissingCells,
      columnProfiles,
      parseWarnings,
    },
    error: null,
  };
}

export async function parseCsvFile(
  file: File
): Promise<{ dataset: ParsedDataset | null; error: string | null }> {
  const metaError = validateCsvFileMetadata(file);
  if (metaError) {
    return { dataset: null, error: metaError };
  }
  try {
    const text = await file.text();
    return parseCsvText(text, file.name, file.size);
  } catch {
    return { dataset: null, error: 'Failed to read the selected CSV file in browser memory.' };
  }
}
