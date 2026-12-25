import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    ok: true,
    system: "BTV-SRS v3.0 Portal",
    mode: "local-vs-code",
    timestamp: new Date().toISOString(),
  });
}
