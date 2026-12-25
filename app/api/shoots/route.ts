import { NextRequest, NextResponse } from "next/server";
import { getBtvState, scheduleShootWithConflictCheck } from "@/src/lib/btv-store";

export async function GET() {
  const state = getBtvState();
  return NextResponse.json({ ok: true, shoots: state.shoots });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const res = scheduleShootWithConflictCheck({
    title: String(body.title || "Studiyada çəkiliş"),
    locationName: String(body.locationName || "Əsas Studiya"),
    startsAt: String(body.startsAt),
    endsAt: String(body.endsAt),
    userIds: Array.isArray(body.userIds) ? body.userIds.map(String) : [],
    resourceLabels: Array.isArray(body.resourceLabels) ? body.resourceLabels.map(String) : [],
    createdBy: String(body.createdBy || "user-1"),
    basePoints: Number(body.basePoints ?? 15),
  });

  if (!res.ok) {
    return NextResponse.json(res, { status: 409 });
  }

  return NextResponse.json(res, { status: 201 });
}
