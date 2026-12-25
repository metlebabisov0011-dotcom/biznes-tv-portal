import { NextResponse } from "next/server";
import { getBtvState } from "@/src/lib/btv-store";
import {
  computeDailyAttendanceBalance,
  getExtendedBtvState,
} from "@/src/lib/btv-modules";

type AnyRecord = Record<string, unknown>;

function asArray<T = AnyRecord>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function asNumber(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export async function GET() {
  const core = (getBtvState() ?? {}) as AnyRecord;
  const ext = (getExtendedBtvState() ?? {}) as AnyRecord;

  const workItems = asArray<AnyRecord>(core.workItems);
  const shoots = asArray<AnyRecord>(core.shoots);
  const dailyReports = asArray<AnyRecord>(core.dailyReports);

  const attendanceEvents = asArray<AnyRecord>(ext.attendanceEvents);
  const customers = asArray<AnyRecord>(ext.customers);
  const sales = asArray<AnyRecord>(ext.sales);
  const payments = asArray<AnyRecord>(ext.payments);
  const rooms = asArray<AnyRecord>(ext.rooms);
  const assets = asArray<AnyRecord>(ext.assets);
  const inventorySessions = asArray<AnyRecord>(ext.inventorySessions);
  const documents = asArray<AnyRecord>(ext.documents);

  const attendanceSummary = computeDailyAttendanceBalance({
    events: attendanceEvents,
    expectedMinutes: 480,
  });

  const totalAwardedWorkPoints = workItems.reduce(
    (sum, item) => sum + asNumber(item.awardedPoints),
    0
  );

  return NextResponse.json({
    ok: true,
    counts: {
      workItems: workItems.length,
      shoots: shoots.length,
      dailyReports: dailyReports.length,
      attendanceEvents: attendanceEvents.length,
      customers: customers.length,
      sales: sales.length,
      payments: payments.length,
      inventoryAssets: assets.length,
      inventorySessions: inventorySessions.length,
      documents: documents.length,
    },
    totalAwardedWorkPoints,
    attendanceSummary,
    data: {
      workItems,
      shoots,
      dailyReports,
      customers,
      sales,
      payments,
      rooms,
      assets,
      inventorySessions,
      documents,
    },
  });
}
