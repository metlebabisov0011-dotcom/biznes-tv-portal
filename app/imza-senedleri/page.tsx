"use client";

import React, { useMemo, useState } from "react";
import {
  FileSignature,
  Plus,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
} from "lucide-react";
import { usePortalRole } from "@/components/PortalChrome";
import { STAFF_MEMBERS } from "../../components/Sidebar";

type SignStatus = "İmza gözləyir" | "İmzalandı" | "İmtina edildi";

interface SignedDocItem {
  id: string;
  title: string;
  docCode: string;
  signerName: string;
  createdAt: string;
  signedAt?: string;
  status: SignStatus;
  note: string;
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function nowTimeStr() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${todayStr()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

function signBadgeStyle(status: SignStatus): React.CSSProperties {
  switch (status) {
    case "İmzalandı":
      return {
        backgroundColor: "rgba(16, 185, 129, 0.16)",
        color: "#6ee7b7",
        border: "1px solid rgba(16, 185, 129, 0.35)",
      };
    case "İmtina edildi":
      return {
        backgroundColor: "rgba(239, 68, 68, 0.16)",
        color: "#fca5a5",
        border: "1px solid rgba(239, 68, 68, 0.35)",
      };
    default:
      return {
        backgroundColor: "rgba(245, 158, 11, 0.16)",
        color: "#fcd34d",
        border: "1px solid rgba(245, 158, 11, 0.35)",
      };
  }
}

const INITIAL_SIGN_DOCS: SignedDocItem[] = [
  {
    id: "IMZ-101",
    title: "Aqro Biznes Forum — Media və Yayım Razılaşması",
    docCode: "MR-2026-14",
    signerName: "Nigar Ələsgərova",
    createdAt: todayStr(),
    status: "İmza gözləyir",
    note: "Yayım saatları və tərəfdaş loqolarının yerləşdirilməsi təsdiqə hazırdır.",
  },
  {
    id: "IMZ-102",
    title: "Efir və Server İnfrastrukturunun Texniki Təhvil Aktı",
    docCode: "TA-2026-09",
    signerName: "Mətin Abışov",
    createdAt: todayStr(),
    signedAt: `${todayStr()} 10:25`,
    status: "İmzalandı",
    note: "Yayım qovşaqları və giriş parametrləri yoxlanılaraq təsdiqlənib.",
  },
];

export default function SignatureDocumentsPage() {
  const { selectedStaff } = usePortalRole();
  const [docs, setDocs] = useState<SignedDocItem[]>(INITIAL_SIGN_DOCS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const [title, setTitle] = useState("");
  const [docCode, setDocCode] = useState("");
  const [signerName, setSignerName] = useState(
    selectedStaff?.name || "Mətin Abışov"
  );
  const [note, setNote] = useState("");

  const stats = useMemo(() => {
    return {
      total: docs.length,
      pending: docs.filter((d) => d.status === "İmza gözləyir").length,
      signed: docs.filter((d) => d.status === "İmzalandı").length,
      rejected: docs.filter((d) => d.status === "İmtina edildi").length,
    };
  }, [docs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return docs.filter((d) => {
      if (statusFilter !== "ALL" && d.status !== statusFilter) return false;
      if (!q) return true;
      return (
        d.id.toLowerCase().includes(q) ||
        d.title.toLowerCase().includes(q) ||
        d.docCode.toLowerCase().includes(q) ||
        d.signerName.toLowerCase().includes(q)
      );
    });
  }, [docs, search, statusFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setDocs((prev) => [
      {
        id: `IMZ-${Math.floor(200 + Math.random() * 799)}`,
        title: title.trim(),
        docCode: docCode.trim() || `SND-${Math.floor(10 + Math.random() * 89)}`,
        signerName: signerName || selectedStaff?.name || "Mətin Abışov",
        createdAt: todayStr(),
        status: "İmza gözləyir",
        note: note.trim() || "İmza üçün göndərildi.",
      },
      ...prev,
    ]);

    setTitle("");
    setDocCode("");
    setNote("");
  };

  const handleStatusUpdate = (id: string, status: SignStatus) => {
    setDocs((prev) =>
      prev.map((d) =>
        d.id === id
          ? {
              ...d,
              status,
              signedAt: status === "İmzalandı" ? nowTimeStr() : d.signedAt,
            }
          : d
      )
    );
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      {/* Başlıq */}
      <div
        style={{
          padding: "16px 20px",
          borderRadius: "14px",
          backgroundColor: "rgba(10, 25, 52, 0.85)",
          border: "1px solid rgba(148, 197, 255, 0.16)",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            style={{
              width: "38px",
              height: "38px",
              borderRadius: "10px",
              backgroundColor: "rgba(56, 189, 248, 0.14)",
              border: "1px solid rgba(56, 189, 248, 0.3)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <FileSignature size={19} color="#38bdf8" />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
              İmza Sənədləri
            </h1>
            <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#94a3b8" }}>
              BTV-SRS v3.0 · Təsdiq və imza gözləyən rəsmi sənədlərin idarəsi
            </p>
          </div>
        </div>
      </div>

      {/* Statistika */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
          gap: "12px",
        }}
      >
        <div
          style={{
            padding: "14px 16px",
            borderRadius: "12px",
            backgroundColor: "rgba(10, 25, 52, 0.75)",
            border: "1px solid rgba(148, 197, 255, 0.14)",
          }}
        >
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Ümumi Sənəd</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#38bdf8",
              marginTop: "4px",
            }}
          >
            {stats.total}
          </div>
        </div>

        <div
          style={{
            padding: "14px 16px",
            borderRadius: "12px",
            backgroundColor: "rgba(10, 25, 52, 0.75)",
            border: "1px solid rgba(148, 197, 255, 0.14)",
          }}
        >
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>İmza Gözləyir</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#fcd34d",
              marginTop: "4px",
            }}
          >
            {stats.pending}
          </div>
        </div>

        <div
          style={{
            padding: "14px 16px",
            borderRadius: "12px",
            backgroundColor: "rgba(10, 25, 52, 0.75)",
            border: "1px solid rgba(148, 197, 255, 0.14)",
          }}
        >
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>İmzalandı</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#6ee7b7",
              marginTop: "4px",
            }}
          >
            {stats.signed}
          </div>
        </div>

        <div
          style={{
            padding: "14px 16px",
            borderRadius: "12px",
            backgroundColor: "rgba(10, 25, 52, 0.75)",
            border: "1px solid rgba(148, 197, 255, 0.14)",
          }}
        >
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>İmtina Edildi</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#fca5a5",
              marginTop: "4px",
            }}
          >
            {stats.rejected}
          </div>
        </div>
      </div>

      {/* Yeni sənəd əlavə etmə formu */}
      <form
        onSubmit={handleCreate}
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(165px, 1fr))",
          gap: "10px",
          padding: "14px 16px",
          borderRadius: "12px",
          backgroundColor: "rgba(10, 25, 52, 0.75)",
          border: "1px solid rgba(148, 197, 255, 0.14)",
        }}
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Sənədin adı *"
          style={{
            borderRadius: "8px",
            border: "1px solid rgba(148, 197, 255, 0.2)",
            backgroundColor: "#040e20",
            color: "#ffffff",
            padding: "8px 10px",
            fontSize: "12.5px",
          }}
        />
        <input
          type="text"
          value={docCode}
          onChange={(e) => setDocCode(e.target.value)}
          placeholder="Sənəd nömrəsi (məs. MR-01)"
          style={{
            borderRadius: "8px",
            border: "1px solid rgba(148, 197, 255, 0.2)",
            backgroundColor: "#040e20",
            color: "#ffffff",
            padding: "8px 10px",
            fontSize: "12.5px",
          }}
        />
        <select
          value={signerName}
          onChange={(e) => setSignerName(e.target.value)}
          style={{
            borderRadius: "8px",
            border: "1px solid rgba(148, 197, 255, 0.2)",
            backgroundColor: "#040e20",
            color: "#ffffff",
            padding: "8px 10px",
            fontSize: "12.5px",
          }}
        >
          {STAFF_MEMBERS.map((m) => (
            <option key={m.id} value={m.name}>
              {m.name}
            </option>
          ))}
        </select>
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Qeyd / İzahat"
          style={{
            borderRadius: "8px",
            border: "1px solid rgba(148, 197, 255, 0.2)",
            backgroundColor: "#040e20",
            color: "#ffffff",
            padding: "8px 10px",
            fontSize: "12.5px",
          }}
        />
        <button
          type="submit"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "6px",
            borderRadius: "8px",
            border: "none",
            backgroundColor: "#2563eb",
            color: "#ffffff",
            padding: "8px 12px",
            fontSize: "12.5px",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          <Plus size={15} />
          <span>İmzaya göndər</span>
        </button>
      </form>

      {/* Axtarış və status filtri */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "10px",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "12px 16px",
          borderRadius: "12px",
          backgroundColor: "rgba(10, 25, 52, 0.75)",
          border: "1px solid rgba(148, 197, 255, 0.14)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            flex: "1 1 240px",
            backgroundColor: "#061124",
            border: "1px solid rgba(148, 197, 255, 0.2)",
            borderRadius: "9px",
            padding: "7px 11px",
          }}
        >
          <Search size={15} color="#94a3b8" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Sənəd adı, kod və ya imzalayan şəxs üzrə axtar..."
            style={{
              width: "100%",
              background: "transparent",
              border: "none",
              color: "#ffffff",
              fontSize: "12.5px",
              outline: "none",
            }}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{
            borderRadius: "9px",
            border: "1px solid rgba(148, 197, 255, 0.2)",
            backgroundColor: "#061124",
            color: "#f8fafc",
            padding: "7px 10px",
            fontSize: "12.5px",
          }}
        >
          <option value="ALL">Bütün statuslar</option>
          <option value="İmza gözləyir">İmza gözləyir</option>
          <option value="İmzalandı">İmzalandı</option>
          <option value="İmtina edildi">İmtina edildi</option>
        </select>
      </div>

      {/* Siyahı */}
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {filtered.map((doc) => (
          <div
            key={doc.id}
            style={{
              padding: "16px 18px",
              borderRadius: "12px",
              backgroundColor: "rgba(10, 25, 52, 0.88)",
              border: "1px solid rgba(148, 197, 255, 0.16)",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px" }}>
                <span
                  style={{
                    fontSize: "11.5px",
                    fontWeight: 700,
                    color: "#38bdf8",
                    backgroundColor: "rgba(56, 189, 248, 0.12)",
                    padding: "2px 8px",
                    borderRadius: "6px",
                  }}
                >
                  {doc.id} · {doc.docCode}
                </span>
                <span
                  style={{
                    ...signBadgeStyle(doc.status),
                    fontSize: "11.5px",
                    fontWeight: 600,
                    padding: "2px 9px",
                    borderRadius: "999px",
                  }}
                >
                  {doc.status}
                </span>
              </div>

              <div style={{ fontSize: "15px", fontWeight: 700, marginTop: "2px" }}>
                {doc.title}
              </div>

              <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                İmzalayan: <strong style={{ color: "#e2e8f0" }}>{doc.signerName}</strong> · Yaradılıb: {doc.createdAt}
                {doc.signedAt ? ` · İmza vaxtı: ${doc.signedAt}` : ""}
              </div>

              <div style={{ fontSize: "12px", color: "#cbd5e1", marginTop: "2px" }}>
                {doc.note}
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              <button
                type="button"
                onClick={() => handleStatusUpdate(doc.id, "İmzalandı")}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  padding: "6px 10px",
                  borderRadius: "8px",
                  border: "1px solid rgba(16, 185, 129, 0.35)",
                  backgroundColor: "rgba(16, 185, 129, 0.14)",
                  color: "#6ee7b7",
                  fontSize: "12px",
                  cursor: "pointer",
                }}
              >
                <CheckCircle2 size={14} />
                <span>İmzala</span>
              </button>

              <button
                type="button"
                onClick={() => handleStatusUpdate(doc.id, "İmza gözləyir")}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  padding: "6px 10px",
                  borderRadius: "8px",
                  border: "1px solid rgba(245, 158, 11, 0.35)",
                  backgroundColor: "rgba(245, 158, 11, 0.14)",
                  color: "#fcd34d",
                  fontSize: "12px",
                  cursor: "pointer",
                }}
              >
                <Clock size={14} />
                <span>Gözləmədə</span>
              </button>

              <button
                type="button"
                onClick={() => handleStatusUpdate(doc.id, "İmtina edildi")}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  padding: "6px 10px",
                  borderRadius: "8px",
                  border: "1px solid rgba(239, 68, 68, 0.35)",
                  backgroundColor: "rgba(239, 68, 68, 0.14)",
                  color: "#fca5a5",
                  fontSize: "12px",
                  cursor: "pointer",
                }}
              >
                <XCircle size={14} />
                <span>İmtina et</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
