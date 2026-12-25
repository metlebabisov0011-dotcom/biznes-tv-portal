import { NextRequest, NextResponse } from "next/server";
import { getExtendedBtvState } from "@/src/lib/btv-modules";

type AnyRecord = Record<string, unknown>;

interface DocumentVersion {
  versionNumber: number;
  fileUrl: string;
  changeNote?: string;
  uploadedBy: string;
  uploadedAt: string;
}

interface DocumentRecord {
  id: string;
  docCode: string;
  title: string;
  docType: string;
  currentVersion: number;
  status: "DRAFT" | "PENDING_APPROVAL" | "APPROVED";
  createdBy: string;
  approvedBy?: string;
  versions: DocumentVersion[];
  acknowledgements: unknown[];
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function ensureDocuments(): DocumentRecord[] {
  const raw = (getExtendedBtvState() ?? {}) as AnyRecord;
  if (!Array.isArray(raw.documents)) raw.documents = [];
  return asArray<DocumentRecord>(raw.documents);
}

export async function GET() {
  const documents = ensureDocuments();
  return NextResponse.json({ ok: true, documents });
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as AnyRecord;
  const documents = ensureDocuments();
  const action = String(body.action || "CREATE");

  if (action === "ADD_VERSION") {
    const doc = documents.find((d) => String(d.id) === String(body.documentId));
    if (!doc) {
      return NextResponse.json(
        { ok: false, message: "Sənəd tapılmadı." },
        { status: 404 }
      );
    }

    const currentVersion = Number(doc.currentVersion) || 1;
    const nextVersion = currentVersion + 1;
    const ver: DocumentVersion = {
      versionNumber: nextVersion,
      fileUrl: String(body.fileUrl || ""),
      changeNote: body.changeNote ? String(body.changeNote) : undefined,
      uploadedBy: String(body.uploadedBy || "user-1"),
      uploadedAt: new Date().toISOString(),
    };

    if (!Array.isArray(doc.versions)) doc.versions = [];
    doc.versions.push(ver);
    doc.currentVersion = nextVersion;
    doc.status = "PENDING_APPROVAL";
    doc.approvedBy = undefined;

    return NextResponse.json(
      { ok: true, document: doc, version: ver },
      { status: 201 }
    );
  }

  if (action === "APPROVE") {
    const doc = documents.find((d) => String(d.id) === String(body.documentId));
    if (!doc) {
      return NextResponse.json(
        { ok: false, message: "Sənəd tapılmadı." },
        { status: 404 }
      );
    }

    const approverId = String(body.approverId || "");
    if (!approverId || approverId === String(doc.createdBy)) {
      return NextResponse.json(
        {
          ok: false,
          reason: "SELF_APPROVAL_FORBIDDEN",
          message: "Sənədi yaradan şəxs öz sənədini təsdiqləyə bilməz.",
        },
        { status: 403 }
      );
    }

    doc.approvedBy = approverId;
    doc.status = "APPROVED";
    return NextResponse.json({ ok: true, document: doc });
  }

  const createdBy = String(body.createdBy || "user-1");
  const doc: DocumentRecord = {
    id: `DOC-${Date.now()}`,
    docCode: String(body.docCode || `BTV-DOC-${documents.length + 1}`),
    title: String(body.title || "Yeni rəsmi sənəd"),
    docType: String(body.docType || "POLICY"),
    currentVersion: 1,
    status: "DRAFT",
    createdBy,
    versions: [
      {
        versionNumber: 1,
        fileUrl: String(body.fileUrl || "/docs/v1.pdf"),
        changeNote: body.changeNote ? String(body.changeNote) : "İlkin versiya",
        uploadedBy: createdBy,
        uploadedAt: new Date().toISOString(),
      },
    ],
    acknowledgements: [],
  };

  documents.push(doc);
  return NextResponse.json({ ok: true, document: doc }, { status: 201 });
}
