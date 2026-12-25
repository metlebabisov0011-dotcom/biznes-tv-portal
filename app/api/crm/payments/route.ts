import { NextRequest, NextResponse } from "next/server";
import { getExtendedBtvState } from "@/src/lib/btv-modules";

type AnyRecord = Record<string, unknown>;

interface PaymentRecord {
  id: string;
  saleId: string;
  customerId: string;
  amount: number;
  status: "PENDING" | "PARTIAL" | "PAID";
  invoiceRef?: string;
  paidAt?: string;
  createdAt: string;
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function ensurePayments(): PaymentRecord[] {
  const raw = (getExtendedBtvState() ?? {}) as AnyRecord;
  if (!Array.isArray(raw.payments)) raw.payments = [];
  return asArray<PaymentRecord>(raw.payments);
}

export async function GET() {
  const payments = ensurePayments();
  return NextResponse.json({ ok: true, payments });
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as AnyRecord;
  const payments = ensurePayments();

  const saleId = String(body.saleId || "");
  const customerId = String(body.customerId || "");
  if (!saleId || !customerId) {
    return NextResponse.json(
      { ok: false, message: "Satış (saleId) və müştəri (customerId) göstərilməlidir." },
      { status: 400 }
    );
  }

  const rawStatus = body.status;
  const status: "PENDING" | "PARTIAL" | "PAID" =
    rawStatus === "PAID" || rawStatus === "PARTIAL" ? rawStatus : "PENDING";

  const payment: PaymentRecord = {
    id: `PAY-${Date.now()}`,
    saleId,
    customerId,
    amount: Number(body.amount ?? 0),
    status,
    invoiceRef: body.invoiceRef ? String(body.invoiceRef) : undefined,
    paidAt: status === "PAID" ? new Date().toISOString() : undefined,
    createdAt: new Date().toISOString(),
  };

  payments.push(payment);
  return NextResponse.json({ ok: true, payment }, { status: 201 });
}
