import { NextRequest, NextResponse } from "next/server";
import { evaluateDailyReportCutoff } from "@/src/lib/btv-core";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const reportDate = String(body.reportDate || new Date().toISOString().slice(0, 10));
  const cutoffAt = body.cutoffAt ? new Date(body.cutoffAt) : new Date();
  const submittedAt = body.submittedAt ? new Date(body.submittedAt) : null;

  const result = evaluateDailyReportCutoff({ submittedAt, cutoffAt });

  return NextResponse.json({
    ok: true,
    reportDate,
    cutoffAt: cutoffAt.toISOString(),
    submittedAt: submittedAt ? submittedAt.toISOString() : null,
    evaluation: result,
  });
}
