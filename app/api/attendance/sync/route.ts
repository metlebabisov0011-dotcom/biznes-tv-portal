import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const firstIn = body.firstIn ? new Date(body.firstIn) : null;
  const lastOut = body.lastOut ? new Date(body.lastOut) : null;
  const expectedMinutes = Number(body.expectedMinutes ?? 480);

  let workedMinutes = 0;
  if (firstIn && lastOut && lastOut.getTime() > firstIn.getTime()) {
    workedMinutes = Math.round((lastOut.getTime() - firstIn.getTime()) / 60000);
  }

  const balanceMinutes = workedMinutes - expectedMinutes;

  return NextResponse.json({
    ok: true,
    hikvisionEmployeeId: body.hikvisionEmployeeId || null,
    workedMinutes,
    expectedMinutes,
    balanceMinutes,
  });
}
