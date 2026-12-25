import { NextRequest, NextResponse } from "next/server";
import { getExtendedBtvState } from "@/src/lib/btv-modules";

type AnyRecord = Record<string, unknown>;

interface CustomerRecord {
  id: string;
  name: string;
  taxId?: string;
  ownerId?: string;
  createdAt: string;
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function ensureCustomers(): CustomerRecord[] {
  const raw = (getExtendedBtvState() ?? {}) as AnyRecord;
  if (!Array.isArray(raw.customers)) raw.customers = [];
  return asArray<CustomerRecord>(raw.customers);
}

export async function GET() {
  const customers = ensureCustomers();
  return NextResponse.json({ ok: true, customers });
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as AnyRecord;
  const customers = ensureCustomers();

  const customer: CustomerRecord = {
    id: `CUST-${Date.now()}`,
    name: String(body.name || "Yeni Müştəri"),
    taxId: body.taxId ? String(body.taxId) : undefined,
    ownerId: body.ownerId ? String(body.ownerId) : undefined,
    createdAt: new Date().toISOString(),
  };

  customers.push(customer);
  return NextResponse.json({ ok: true, customer }, { status: 201 });
}
