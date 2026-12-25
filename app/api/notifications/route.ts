import { NextRequest, NextResponse } from "next/server";
import { getGovernanceState } from "@/src/lib/btv-governance";

type AnyRecord = Record<string, unknown>;

interface NotificationRecord {
  id: string;
  userId: string;
  title?: string;
  body?: string;
  isRead: boolean;
  createdAt?: string;
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function ensureNotifications(): NotificationRecord[] {
  const raw = (getGovernanceState() ?? {}) as AnyRecord;
  if (!Array.isArray(raw.notifications)) raw.notifications = [];
  return asArray<NotificationRecord>(raw.notifications);
}

export async function GET(req: NextRequest) {
  const notifications = ensureNotifications();
  const userId = req.nextUrl.searchParams.get("userId");
  const items = userId
    ? notifications.filter((n) => String(n.userId) === userId)
    : notifications;

  return NextResponse.json({
    ok: true,
    unreadCount: items.filter((n) => !n.isRead).length,
    notifications: items,
  });
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as AnyRecord;
  const notifications = ensureNotifications();
  const notif = notifications.find((n) => String(n.id) === String(body.id));

  if (!notif) {
    return NextResponse.json(
      { ok: false, message: "Bildiriş tapılmadı." },
      { status: 404 }
    );
  }

  notif.isRead = true;
  return NextResponse.json({ ok: true, notification: notif });
}
