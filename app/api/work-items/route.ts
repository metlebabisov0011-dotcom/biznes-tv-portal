import { NextRequest, NextResponse } from "next/server";
import { calculateUnifiedWorkPoints } from "@/src/lib/btv-core";

type AnyRecord = Record<string, unknown>;

interface WorkItemRecord {
  id: string;
  title: string;
  sourceType: "TASK" | "SHOOT" | "CRM_DEAL" | "MANUAL_WORK";
  basePoints: number;
  pointsAwardedOnce: boolean;
  totalAwardedPoints: number;
}

const workRegistry = new Map<string, WorkItemRecord>();

function normalizeSourceType(
  value: unknown
): "TASK" | "SHOOT" | "CRM_DEAL" | "MANUAL_WORK" {
  if (
    value === "SHOOT" ||
    value === "CRM_DEAL" ||
    value === "MANUAL_WORK"
  ) {
    return value;
  }
  return "TASK";
}

function safeCalculatePoints(params: {
  workItemId: string;
  basePoints: number;
  alreadyAwardedOnce: boolean;
}): { markAwardedOnce: boolean; pointsToAward: number } {
  const fn = calculateUnifiedWorkPoints as unknown as (
    arg: Record<string, unknown>
  ) => unknown;

  try {
    const raw = fn(params);
    if (raw && typeof raw === "object") {
      const rec = raw as AnyRecord;
      const markAwardedOnce =
        typeof rec.markAwardedOnce === "boolean"
          ? rec.markAwardedOnce
          : params.alreadyAwardedOnce || true;
      const rawPoints = Number(rec.pointsToAward ?? rec.points ?? 0);
      return {
        markAwardedOnce,
        pointsToAward: Number.isFinite(rawPoints) ? rawPoints : 0,
      };
    }
  } catch {
    // Fallback: imza uyğunsuzluğu halında təhlükəsiz hesablama
  }

  return {
    markAwardedOnce: true,
    pointsToAward: params.alreadyAwardedOnce ? 0 : params.basePoints,
  };
}

export async function GET() {
  return NextResponse.json({ items: Array.from(workRegistry.values()) });
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as AnyRecord;
  const id = String(body.id || `WI-${Date.now()}`);
  const title = String(body.title || "Yeni iş qeydi");
  const sourceType = normalizeSourceType(body.sourceType);
  const rawBase = Number(body.basePoints ?? 10);
  const basePoints = Number.isFinite(rawBase) ? rawBase : 10;

  const existing = workRegistry.get(id);
  const alreadyAwardedOnce = existing?.pointsAwardedOnce ?? false;

  const scoreRes = safeCalculatePoints({
    workItemId: id,
    basePoints,
    alreadyAwardedOnce,
  });

  const record: WorkItemRecord = {
    id,
    title,
    sourceType,
    basePoints,
    pointsAwardedOnce: scoreRes.markAwardedOnce,
    totalAwardedPoints:
      (existing?.totalAwardedPoints ?? 0) + scoreRes.pointsToAward,
  };

  workRegistry.set(id, record);

  return NextResponse.json({
    ok: true,
    duplicateScoreBlocked: Boolean(existing?.pointsAwardedOnce),
    pointsAwardedThisCall: scoreRes.pointsToAward,
    record,
  });
}
