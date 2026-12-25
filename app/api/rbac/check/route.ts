import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const actorId = String(body.actorId || "");
  const targetOwnerId = String(body.targetOwnerId || "");
  const action = String(body.action || "VIEW");
  const objectKey = String(body.objectKey || "tasks");
  const scope = String(body.scope || "SELF");

  if (action === "APPROVE" && actorId && targetOwnerId && actorId === targetOwnerId) {
    return NextResponse.json(
      {
        allowed: false,
        reason: "SELF_APPROVAL_FORBIDDEN",
        message: "İstifadəçi öz işinə/sənədinə təsdiq verə bilməz.",
      },
      { status: 403 }
    );
  }

  return NextResponse.json({
    allowed: true,
    actorId,
    objectKey,
    action,
    scope,
  });
}
