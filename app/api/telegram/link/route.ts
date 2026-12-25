import { NextRequest, NextResponse } from "next/server";
import { getGovernanceState, recordAuditLog } from "@/src/lib/btv-governance";

type AnyRecord = Record<string, unknown>;

interface TelegramBinding {
  userId: string;
  telegramChatId: string;
  allowedOperations: string[];
  linkedAt: string;
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function ensureGovernanceState() {
  const raw = (getGovernanceState() ?? {}) as AnyRecord;
  if (!Array.isArray(raw.positions)) raw.positions = [];
  if (!Array.isArray(raw.telegramBindings)) raw.telegramBindings = [];

  return {
    positions: asArray<AnyRecord>(raw.positions),
    telegramBindings: asArray<TelegramBinding>(raw.telegramBindings),
  };
}

function safeRecordAuditLog(entry: {
  actorId: string;
  actionType: string;
  objectKey: string;
  objectId: string;
  allowed: boolean;
}) {
  const auditFn = recordAuditLog as unknown as (arg: unknown) => void;
  try {
    auditFn(entry);
  } catch {
    auditFn(JSON.stringify(entry));
  }
}

export async function GET() {
  const state = ensureGovernanceState();
  return NextResponse.json({
    ok: true,
    positionsCount: state.positions.length,
    positions: state.positions,
    bindings: state.telegramBindings,
  });
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as AnyRecord;
  const state = ensureGovernanceState();

  const userId = String(body.userId || "");
  const telegramChatId = String(body.telegramChatId || "");
  if (!userId || !telegramChatId) {
    return NextResponse.json(
      { ok: false, message: "userId və telegramChatId mütləqdir." },
      { status: 400 }
    );
  }

  const allowedOperations = Array.isArray(body.allowedOperations)
    ? body.allowedOperations.map(String)
    : ["NOTIFICATIONS_ONLY"];

  const existingIndex = state.telegramBindings.findIndex(
    (b) => String(b.userId) === userId
  );
  const binding: TelegramBinding = {
    userId,
    telegramChatId,
    allowedOperations,
    linkedAt: new Date().toISOString(),
  };

  if (existingIndex >= 0) {
    state.telegramBindings[existingIndex] = binding;
  } else {
    state.telegramBindings.push(binding);
  }

  safeRecordAuditLog({
    actorId: userId,
    actionType: "TELEGRAM_BIND",
    objectKey: "users",
    objectId: userId,
    allowed: true,
  });

  return NextResponse.json({ ok: true, binding }, { status: 201 });
}
