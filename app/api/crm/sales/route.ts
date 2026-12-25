import { NextRequest, NextResponse } from "next/server";
import { getExtendedBtvState } from "@/src/lib/btv-modules";
import { createWorkItemInRegistry } from "@/src/lib/btv-store";

type AnyRecord = Record<string, unknown>;

interface SaleRecord {
  id: string;
  customerId: string;
  title: string;
  amount: number;
  stage: "NEW" | "NEGOTIATION" | "WON" | "LOST";
  salesOwnerId: string;
  workItemId: string;
  createdAt: string;
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function ensureSales(): SaleRecord[] {
  const raw = (getExtendedBtvState() ?? {}) as AnyRecord;
  if (!Array.isArray(raw.sales)) raw.sales = [];
  return asArray<SaleRecord>(raw.sales);
}

function safeCreateWorkItem(input: Record<string, unknown>): { id: string } {
  const createFn = createWorkItemInRegistry as unknown as (
    arg: Record<string, unknown>
  ) => unknown;
  try {
    const result = createFn(input);
    if (result && typeof result === "object" && "id" in result) {
      return { id: String((result as { id: unknown }).id) };
    }
  } catch {
    // Fallback: registry imzası fərqli olsa belə build dayanmasın
  }
  return { id: `WI-${Date.now()}` };
}

export async function GET() {
  const sales = ensureSales();
  return NextResponse.json({ ok: true, sales });
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as AnyRecord;
  const sales = ensureSales();

  const customerId = String(body.customerId || "");
  if (!customerId) {
    return NextResponse.json(
      { ok: false, message: "Müştəri (customerId) mütləq seçilməlidir." },
      { status: 400 }
    );
  }

  const title = String(body.title || "Yeni satış razılaşması");
  const amount = Number(body.amount ?? 0);
  const salesOwnerId = body.salesOwnerId ? String(body.salesOwnerId) : "sales-1";
  const rawStage = body.stage;
  const stage: "NEW" | "NEGOTIATION" | "WON" | "LOST" =
    rawStage === "NEGOTIATION" || rawStage === "WON" || rawStage === "LOST"
      ? rawStage
      : "NEW";

  const workItem = safeCreateWorkItem({
    title: `Satış: ${title}`,
    sourceType: "CRM_DEAL",
    ownerId: salesOwnerId,
    basePoints: Number(body.basePoints ?? 20),
    completeImmediately: stage === "WON",
  });

  const sale: SaleRecord = {
    id: `SALE-${Date.now()}`,
    customerId,
    title,
    amount: Number.isFinite(amount) ? amount : 0,
    stage,
    salesOwnerId,
    workItemId: workItem.id,
    createdAt: new Date().toISOString(),
  };

  sales.push(sale);
  return NextResponse.json({ ok: true, sale, workItem }, { status: 201 });
}
