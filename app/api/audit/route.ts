import { NextResponse } from "next/server";
import { getGovernanceState } from "@/src/lib/btv-governance";

export async function GET() {
  const state = getGovernanceState();
  return NextResponse.json({
    ok: true,
    count: state.auditLogs.length,
    logs: state.auditLogs,
  });
}
