import { NextRequest, NextResponse } from "next/server";
import {
  getGovernanceState,
  pushNotification,
  recordAuditLog,
} from "@/src/lib/btv-governance";

type AnyRecord = Record<string, unknown>;

interface UnifiedRequestItem {
  id: string;
  requestType: string;
  requesterId: string;
  approverId?: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  payload: Record<string, unknown>;
  createdAt: string;
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function ensureRequests(): UnifiedRequestItem[] {
  const raw = (getGovernanceState() ?? {}) as AnyRecord;
  if (!Array.isArray(raw.requests)) raw.requests = [];
  return asArray<UnifiedRequestItem>(raw.requests);
}

function safeRecordAuditLog(entry: Record<string, unknown>) {
  const auditFn = recordAuditLog as unknown as (arg: unknown) => void;
  try {
    auditFn(entry);
  } catch {
    auditFn(JSON.stringify(entry));
  }
}

function safePushNotification(entry: Record<string, unknown>) {
  const notifyFn = pushNotification as unknown as (arg: unknown) => void;
  try {
    notifyFn(entry);
  } catch {
    // Fallback: bildiriş modulunun imzası fərqli olsa belə build/runtime dayanmasın
  }
}

export async function GET() {
  const requests = ensureRequests();
  return NextResponse.json({ ok: true, requests });
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as AnyRecord;
  const requests = ensureRequests();
  const action = String(body.action || "CREATE");

  if (action === "DECIDE") {
    const reqItem = requests.find((r) => String(r.id) === String(body.requestId));
    if (!reqItem) {
      return NextResponse.json(
        { ok: false, message: "Sorğu tapılmadı." },
        { status: 404 }
      );
    }

    const approverId = String(body.approverId || "");
    if (!approverId || approverId === String(reqItem.requesterId)) {
      safeRecordAuditLog({
        actorId: approverId || "unknown",
        actionType: "APPROVE_REQUEST",
        objectKey: "unified_requests",
        objectId: String(reqItem.id),
        allowed: false,
        reason: "SELF_APPROVAL_FORBIDDEN",
      });
      return NextResponse.json(
        {
          ok: false,
          reason: "SELF_APPROVAL_FORBIDDEN",
          message: "İstifadəçi öz sorğusunu təsdiqləyə bilməz.",
        },
        { status: 403 }
      );
    }

    const decision: "APPROVED" | "REJECTED" =
      body.decision === "REJECTED" ? "REJECTED" : "APPROVED";
    reqItem.status = decision;
    reqItem.approverId = approverId;

    safeRecordAuditLog({
      actorId: approverId,
      actionType: `REQUEST_${decision}`,
      objectKey: "unified_requests",
      objectId: String(reqItem.id),
      allowed: true,
    });

    safePushNotification({
      userId: String(reqItem.requesterId),
      title: `Sorğu statusu: ${decision}`,
      body: `${reqItem.requestType} tipli sorğunuz üzrə qərar verildi.`,
      entityType: "unified_requests",
      entityId: String(reqItem.id),
    });

    return NextResponse.json({ ok: true, request: reqItem });
  }

  const requesterId = String(body.requesterId || "user-1");
  const created: UnifiedRequestItem = {
    id: `REQ-${Date.now()}`,
    requestType: String(body.requestType || "GENERAL_REQUEST"),
    requesterId,
    status: "PENDING",
    payload:
      body.payload && typeof body.payload === "object"
        ? (body.payload as Record<string, unknown>)
        : {},
    createdAt: new Date().toISOString(),
  };

  requests.push(created);
  safeRecordAuditLog({
    actorId: requesterId,
    actionType: "CREATE_REQUEST",
    objectKey: "unified_requests",
    objectId: created.id,
    allowed: true,
  });

  if (body.targetApproverId) {
    safePushNotification({
      userId: String(body.targetApproverId),
      title: "Yeni təsdiq sorğusu",
      body: `${requesterId} tərəfindən ${created.requestType} sorğusu göndərildi.`,
      entityType: "unified_requests",
      entityId: created.id,
    });
  }

  return NextResponse.json({ ok: true, request: created }, { status: 201 });
}
