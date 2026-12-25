import { NextRequest, NextResponse } from "next/server";
import {
  computeDailyAttendanceBalance,
  getExtendedBtvState,
} from "@/src/lib/btv-modules";

type AnyRecord = Record<string, unknown>;

interface AttendanceEvent {
  id: string;
  userId: string;
  hikvisionEmployeeId: string;
  workDate: string;
  eventTime: string;
  direction: "IN" | "OUT";
  deviceSerial?: string;
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function ensureAttendanceEvents(): AttendanceEvent[] {
  const raw = (getExtendedBtvState() ?? {}) as AnyRecord;
  if (!Array.isArray(raw.attendanceEvents)) raw.attendanceEvents = [];
  return asArray<AttendanceEvent>(raw.attendanceEvents);
}

function safeComputeBalance(events: AttendanceEvent[], expectedMinutes: number) {
  const computeFn = computeDailyAttendanceBalance as unknown as (
    arg: unknown
  ) => unknown;
  try {
    return computeFn({ events, expectedMinutes });
  } catch {
    return { expectedMinutes, workedMinutes: 0, balanceMinutes: 0 };
  }
}

export async function GET(req: NextRequest) {
  const events = ensureAttendanceEvents();
  const userId = req.nextUrl.searchParams.get("userId");
  const workDate = req.nextUrl.searchParams.get("workDate");
  const expectedMinutes = Number(
    req.nextUrl.searchParams.get("expectedMinutes") ?? 480
  );

  const filtered = events.filter((ev) => {
    if (userId && String(ev.userId) !== userId) return false;
    if (workDate && String(ev.workDate) !== workDate) return false;
    return true;
  });

  const summary = safeComputeBalance(
    filtered,
    Number.isFinite(expectedMinutes) ? expectedMinutes : 480
  );

  return NextResponse.json({
    ok: true,
    count: filtered.length,
    events: filtered,
    summary,
  });
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as AnyRecord;
  const events = ensureAttendanceEvents();

  const eventTime = body.eventTime
    ? new Date(String(body.eventTime)).toISOString()
    : new Date().toISOString();
  const workDate = String(body.workDate || eventTime.slice(0, 10));
  const direction: "IN" | "OUT" = body.direction === "OUT" ? "OUT" : "IN";

  const ev: AttendanceEvent = {
    id: `ATT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    userId: String(body.userId || "user-1"),
    hikvisionEmployeeId: String(body.hikvisionEmployeeId || "HK-001"),
    workDate,
    eventTime,
    direction,
    deviceSerial: body.deviceSerial ? String(body.deviceSerial) : undefined,
  };

  events.push(ev);

  const dayEvents = events.filter(
    (e) => String(e.userId) === ev.userId && String(e.workDate) === ev.workDate
  );
  const expectedMinutes = Number(body.expectedMinutes ?? 480);
  const summary = safeComputeBalance(
    dayEvents,
    Number.isFinite(expectedMinutes) ? expectedMinutes : 480
  );

  return NextResponse.json({ ok: true, event: ev, summary }, { status: 201 });
}
