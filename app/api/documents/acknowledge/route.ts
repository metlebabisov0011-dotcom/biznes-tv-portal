import { NextRequest, NextResponse } from "next/server";
import { getExtendedBtvState } from "@/src/lib/btv-modules";

type AnyRecord = Record<string, unknown>;

interface DocumentAcknowledgement {
  versionNumber: number;
  userId: string;
  acknowledgedAt: string;
}

interface DocumentRecord {
  id: string;
  currentVersion: number;
  acknowledgements: DocumentAcknowledgement[];
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function ensureDocuments(): DocumentRecord[] {
  const raw = (getExtendedBtvState() ?? {}) as AnyRecord;
  if (!Array.isArray(raw.documents)) raw.documents = [];
  return asArray<DocumentRecord>(raw.documents);
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as AnyRecord;
  const documents = ensureDocuments();

  const doc = documents.find((d) => String(d.id) === String(body.documentId));
  if (!doc) {
    return NextResponse.json(
      { ok: false, message: "Sənəd tapılmadı." },
      { status: 404 }
    );
  }

  const userId = String(body.userId || "");
  if (!userId) {
    return NextResponse.json(
      { ok: false, message: "İstifadəçi (userId) mütləqdir." },
      { status: 400 }
    );
  }

  if (!Array.isArray(doc.acknowledgements)) {
    doc.acknowledgements = [];
  }

  const currentVersion = Number(doc.currentVersion) || 1;
  const versionNumber = Number(body.versionNumber ?? currentVersion);
  const existing = doc.acknowledgements.find(
    (a) =>
      String(a.userId) === userId && Number(a.versionNumber) === versionNumber
  );

  if (!existing) {
    doc.acknowledgements.push({
      versionNumber,
      userId,
      acknowledgedAt: new Date().toISOString(),
    });
  }

  return NextResponse.json({
    ok: true,
    documentId: doc.id,
    versionNumber,
    acknowledgements: doc.acknowledgements,
  });
}
