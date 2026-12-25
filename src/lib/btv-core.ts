export const BTV_CORE_VERSION = "3.0.0";

export function getCoreConfig() {
  return { version: BTV_CORE_VERSION, ok: true };
}
export function calculateUnifiedWorkPoints(input?: unknown): number {
  if (!input || typeof input !== "object") return 0;
  const record = input as Record<string, unknown>;
  const base = Number(record.points ?? record.score ?? 0);
  return Number.isFinite(base) ? base : 0;
}

export function evaluateDailyReportCutoff(input?: unknown): {
  closed: boolean;
  cutoffHour: number;
  meta?: unknown;
} {
  return {
    closed: false,
    cutoffHour: 18,
    meta: input,
  };
}
