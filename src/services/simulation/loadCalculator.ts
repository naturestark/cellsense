import type { DataCentreLoadConfig } from '../../types/simulation';

export function calculateTotalLoadKw(load: DataCentreLoadConfig): number {
  const parts = [
    load.serverKw,
    load.storageKw,
    load.networkingKw,
    load.coolingKw,
    load.otherKw,
  ];
  return parts.reduce((sum, val) => sum + (Number.isFinite(val) && val > 0 ? val : 0), 0);
}

export function calculateUpsUtilizationPercent(
  totalLoadKw: number,
  upsRatedOutputPowerKw: number
): number | null {
  if (!Number.isFinite(totalLoadKw) || !Number.isFinite(upsRatedOutputPowerKw) || upsRatedOutputPowerKw <= 0) {
    return null;
  }
  return (totalLoadKw / upsRatedOutputPowerKw) * 100;
}
