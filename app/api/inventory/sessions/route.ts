import { NextRequest, NextResponse } from "next/server";
import { getExtendedBtvState } from "@/src/lib/btv-modules";

type AnyRecord = Record<string, unknown>;

interface InventoryScan {
  itemId: string;
  barcode: string;
  scannedBy: string;
  scannedRoomId: string;
  scannedCondition: "GOOD" | "DAMAGED" | "MAINTENANCE";
  scannedAt: string;
}

interface InventorySession {
  id: string;
  roomId: string;
  startedBy: string;
  status: "OPEN_SESSION" | "CLOSED_SESSION";
  startedAt: string;
  closedAt?: string;
  scans: InventoryScan[];
}

interface InventoryAsset {
  id: string;
  barcode: string;
  name: string;
  roomId: string;
  conditionStatus: "GOOD" | "DAMAGED" | "MAINTENANCE";
  responsibleUserId?: string;
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function ensureState() {
  const raw = (getExtendedBtvState() ?? {}) as AnyRecord;
  if (!Array.isArray(raw.rooms)) raw.rooms = [];
  if (!Array.isArray(raw.assets)) raw.assets = [];
  if (!Array.isArray(raw.inventorySessions)) raw.inventorySessions = [];

  return {
    rooms: asArray<AnyRecord>(raw.rooms),
    assets: asArray<InventoryAsset>(raw.assets),
    inventorySessions: asArray<InventorySession>(raw.inventorySessions),
  };
}

export async function GET() {
  const state = ensureState();
  return NextResponse.json({
    ok: true,
    rooms: state.rooms,
    assets: state.assets,
    sessions: state.inventorySessions,
  });
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as AnyRecord;
  const state = ensureState();
  const action = String(body.action || "START_SESSION");

  if (action === "REGISTER_ASSET") {
    const asset: InventoryAsset = {
      id: `AST-${Date.now()}`,
      barcode: String(body.barcode || `BC-${Date.now()}`),
      name: String(body.name || "Yeni avadanlıq"),
      roomId: String(body.roomId || "RM-OFFICE-1"),
      conditionStatus: (body.conditionStatus || "GOOD") as
        | "GOOD"
        | "DAMAGED"
        | "MAINTENANCE",
      responsibleUserId: body.responsibleUserId
        ? String(body.responsibleUserId)
        : undefined,
    };
    state.assets.push(asset);
    return NextResponse.json({ ok: true, asset }, { status: 201 });
  }

  if (action === "SCAN_ITEM") {
    const session = state.inventorySessions.find(
      (s) => String(s.id) === String(body.sessionId)
    );
    if (!session || session.status !== "OPEN_SESSION") {
      return NextResponse.json(
        {
          ok: false,
          message: "Aktiv inventar sessiyası tapılmadı və ya artıq bağlanıb.",
        },
        { status: 400 }
      );
    }

    const barcode = String(body.barcode || "");
    const asset = state.assets.find(
      (a) => a.barcode === barcode || String(a.id) === String(body.itemId)
    );
    if (!asset) {
      return NextResponse.json(
        { ok: false, message: "Barkod üzrə inventar obyekti tapılmadı." },
        { status: 404 }
      );
    }

    const scannedRoomId = String(body.roomId || session.roomId || "RM-OFFICE-1");
    const scannedCondition = (body.conditionStatus ||
      asset.conditionStatus ||
      "GOOD") as "GOOD" | "DAMAGED" | "MAINTENANCE";

    asset.roomId = scannedRoomId;
    asset.conditionStatus = scannedCondition;

    if (!Array.isArray(session.scans)) {
      session.scans = [];
    }

    const scan: InventoryScan = {
      itemId: String(asset.id),
      barcode: String(asset.barcode),
      scannedBy: String(body.scannedBy || "user-1"),
      scannedRoomId,
      scannedCondition,
      scannedAt: new Date().toISOString(),
    };
    session.scans.push(scan);

    return NextResponse.json({ ok: true, scan, session });
  }

  if (action === "CLOSE_SESSION") {
    const session = state.inventorySessions.find(
      (s) => String(s.id) === String(body.sessionId)
    );
    if (!session) {
      return NextResponse.json(
        { ok: false, message: "Sessiya tapılmadı." },
        { status: 404 }
      );
    }
    session.status = "CLOSED_SESSION";
    session.closedAt = new Date().toISOString();
    return NextResponse.json({ ok: true, session });
  }

  const newSession: InventorySession = {
    id: `INV-SES-${Date.now()}`,
    roomId: String(body.roomId || "RM-OFFICE-1"),
    startedBy: String(body.startedBy || "user-1"),
    status: "OPEN_SESSION",
    startedAt: new Date().toISOString(),
    scans: [],
  };
  state.inventorySessions.push(newSession);
  return NextResponse.json({ ok: true, session: newSession }, { status: 201 });
}
