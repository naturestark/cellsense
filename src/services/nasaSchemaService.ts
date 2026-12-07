import type { ColumnMapping, ParsedDataset, StandardFieldKey } from '../types/dataset';
import { createEmptyColumnMapping } from '../types/dataset';

export interface DatasetProvenanceMetadata {
  dataset_name: string;
  dataset_source: string;
  source_reference_url?: string;
  original_filenames: string[];
  battery_identifiers: string[];
  units?: Record<string, string>;
  available_columns: string[];
  unavailable_columns?: string[];
  processing_date_utc: string;
  processing_method: string;
  known_limitations: string[];
}

/**
 * Exact standardized CellSense/NASA CSV header -> StandardFieldKey table.
 * Only exact matches are proposed; users must review and explicitly accept them.
 */
export const EXACT_STANDARD_HEADER_MAP: Record<string, StandardFieldKey> = {
  battery_id: 'batteryId',
  cycle_number: 'cycleNumber',
  discharge_capacity_ah: 'dischargeCapacity',
  charge_capacity_ah: 'chargeCapacity',
  temperature: 'temperature',
  voltage: 'voltage',
  current: 'current',
  internal_resistance: 'internalResistance',
  discharge_duration_seconds: 'dischargeDuration',
};

export function detectStandardSchemaMatches(dataset: ParsedDataset): {
  isNasaDerived: boolean;
  proposedMapping: ColumnMapping;
  matchedFields: Array<{ field: StandardFieldKey; header: string }>;
  datasetNameFromRows: string | null;
} {
  const proposedMapping = createEmptyColumnMapping();
  const matchedFields: Array<{ field: StandardFieldKey; header: string }> = [];

  for (const header of dataset.headers) {
    const exactField = EXACT_STANDARD_HEADER_MAP[header];
    if (exactField && !proposedMapping[exactField]) {
      proposedMapping[exactField] = header;
      matchedFields.push({ field: exactField, header });
    }
  }

  let datasetNameFromRows: string | null = null;
  if (dataset.headers.includes('dataset_name') && dataset.rawRows.length > 0) {
    const firstVal = (dataset.rawRows[0].dataset_name ?? '').trim();
    if (firstVal) datasetNameFromRows = firstVal;
  }

  const isNasaDerived =
    Boolean(datasetNameFromRows && /nasa/i.test(datasetNameFromRows)) ||
    /nasa|b0005|b0006|b0007|b0018|cellsense_battery_data/i.test(dataset.fileName);

  return { isNasaDerived, proposedMapping, matchedFields, datasetNameFromRows };
}

export function parseProvenanceMetadataJson(jsonText: string): {
  metadata: DatasetProvenanceMetadata | null;
  error: string | null;
} {
  try {
    const parsed = JSON.parse(jsonText) as Partial<DatasetProvenanceMetadata>;
    if (!parsed || typeof parsed !== 'object' || !parsed.dataset_source || !Array.isArray(parsed.original_filenames)) {
      return {
        metadata: null,
        error: 'Invalid metadata JSON: expected cellsense_dataset_metadata.json with dataset_source and original_filenames.',
      };
    }
    return {
      metadata: {
        dataset_name: parsed.dataset_name ?? 'Uploaded Research Dataset',
        dataset_source: parsed.dataset_source,
        source_reference_url: parsed.source_reference_url,
        original_filenames: parsed.original_filenames,
        battery_identifiers: Array.isArray(parsed.battery_identifiers) ? parsed.battery_identifiers : [],
        units: parsed.units,
        available_columns: Array.isArray(parsed.available_columns) ? parsed.available_columns : [],
        unavailable_columns: Array.isArray(parsed.unavailable_columns) ? parsed.unavailable_columns : [],
        processing_date_utc: parsed.processing_date_utc ?? 'Not recorded',
        processing_method: parsed.processing_method ?? 'Not recorded',
        known_limitations: Array.isArray(parsed.known_limitations) ? parsed.known_limitations : [],
      },
      error: null,
    };
  } catch {
    return { metadata: null, error: 'Could not parse JSON file. Upload a valid cellsense_dataset_metadata.json file.' };
  }
}
