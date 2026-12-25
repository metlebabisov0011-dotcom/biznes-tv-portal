"use client";

import React, { useMemo, useState } from "react";
import {
  ShieldCheck,
  Plus,
  Search,
  CheckCircle2,
  AlertTriangle,
  Trash2,
} from "lucide-react";
import { usePortalRole } from "@/components/PortalChrome";
import { STAFF_MEMBERS } from "../../components/Sidebar";

type AuditStatus = "Yoxlanıldı" | "Diqqət tələb edir" | "Həll olundu";
type AuditArea = "Yayım & vMix" | "Şəbəkə & Server" | "Portal & RBAC" | "Sənəd & Uçot";

interface AuditRecord {
  id: string;
  area: AuditArea;
  targetName: string;
  auditorName: string;
  checkedAt: string;
  findings: string;
  status: AuditStatus;
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function auditBadgeStyle(status: AuditStatus): React.CSSProperties {
  switch (status) {
    case "Yoxlanıldı":
    case "Həll olundu":
      return {
        backgroundColor: "rgba(16, 185, 129, 0.16)",
        color: "#6ee7b7",
        border: "1px solid rgba(16, 185, 129, 0.35)",
      };
    default:
      return {
        backgroundColor: "rgba(245, 158, 11, 0.16)",
        color: "#fcd34d",
        border: "1px solid rgba(245, 158, 11, 0.35)",
      };
  }
}

const INITIAL_AUDITS: AuditRecord[] = [
  {
    id: "AUD-101",
    area: "Portal & RBAC",
    targetName: "BTV-SRS v3.0 Marşrutlaşdırma və Rol Konteksti",
    auditorName: STAFF_MEMBERS[0]?.name || "Mətin Abışov",
    checkedAt: todayIso(),
    findings:
      "Bütün səhifə marşrutları və rol/əməkdaş baxışı uyğunluğu yoxlanıldı, əsas səhifə və modul keçidləri aktivdir.",
    status: "Yoxlanıldı",
  },
  {
    id: "AUD-102",
    area: "Yayım & vMix",
    targetName: "SRT / RTMP Axınları və Ehtiyat Yayım Xətləri",
    auditorName: STAFF_MEMBERS[0]?.name || "Mətin Abışov",
    checkedAt: todayIso(),
    findings:
      "Əsas və rezerv yayım axınlarının keçid gecikməsi və audio/video sinxronluğu nəzarətdə saxlanılır.",
    status: "Yoxlanıldı",
  },
];

export default function StructureAuditPage() {
  const { selectedStaff } = usePortalRole();
  const [records, setRecords] = useState<AuditRecord[]>(INITIAL_AUDITS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const [area, setArea] = useState<AuditArea>("Portal & RBAC");
  const [targetName, setTargetName] = useState("");
  const [auditorName, setAuditorName] = useState(
    selectedStaff?.name || "Mətin Abışov"
  );
  const [findings, setFindings] = useState("");

  const stats = useMemo(() => {
    return {
      total: records.length,
      passed: records.filter(
        (r) => r.status === "Yoxlanıldı" || r.status === "Həll olundu"
      ).length,
      attention: records.filter((r) => r.status === "Diqqət tələb edir").length,
    };
  }, [records]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((r) => {
      if (statusFilter !== "ALL" && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.id.toLowerCase().includes(q) ||
        r.area.toLowerCase().includes(q) ||
        r.targetName.toLowerCase().includes(q) ||
        r.auditorName.toLowerCase().includes(q) ||
        r.findings.toLowerCase().includes(q)
      );
    });
  }, [records, search, statusFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetName.trim() || !findings.trim()) return;

    setRecords((prev) => [
      {
        id: `AUD-${Math.floor(200 + Math.random() * 799)}`,
        area,
        targetName: targetName.trim(),
        auditorName: auditorName || selectedStaff?.name || "Mətin Abışov",
        checkedAt: todayIso(),
        findings: findings.trim(),
        status: "Yoxlanıldı",
      },
      ...prev,
    ]);

    setTargetName("");
    setFindings("");
  };

  const handleStatusChange = (id: string, status: AuditStatus) => {
    setRecords((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r))
    );
  };

  const handleDelete = (id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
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
          alignItems: "center",
          gap: "12px",
        }}
      >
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
          <ShieldCheck size={19} color="#38bdf8" />
        </div>
        <div>
          <h1 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
            Struktur Audit
          </h1>
          <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#94a3b8" }}>
            BTV-SRS v3.0 · Sistem, yayım, rol və struktur uyğunluğunun yoxlanması
          </p>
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Ümumi Yoxlama</div>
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Uyğun / Həll Olundu</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#6ee7b7",
              marginTop: "4px",
            }}
          >
            {stats.passed}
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Diqqət Tələb Edir</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#fcd34d",
              marginTop: "4px",
            }}
          >
            {stats.attention}
          </div>
        </div>
      </div>

      {/* Yeni audit qeydi formu */}
      <form
        onSubmit={handleCreate}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "10px",
          padding: "14px 16px",
          borderRadius: "12px",
          backgroundColor: "rgba(10, 25, 52, 0.75)",
          border: "1px solid rgba(148, 197, 255, 0.14)",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
            gap: "10px",
          }}
        >
          <select
            value={area}
            onChange={(e) => setArea(e.target.value as AuditArea)}
            style={{
              borderRadius: "8px",
              border: "1px solid rgba(148, 197, 255, 0.2)",
              backgroundColor: "#040e20",
              color: "#ffffff",
              padding: "8px 10px",
              fontSize: "12.5px",
            }}
          >
            <option value="Portal & RBAC">Portal & RBAC</option>
            <option value="Yayım & vMix">Yayım & vMix</option>
            <option value="Şəbəkə & Server">Şəbəkə & Server</option>
            <option value="Sənəd & Uçot">Sənəd & Uçot</option>
          </select>

          <input
            type="text"
            value={targetName}
            onChange={(e) => setTargetName(e.target.value)}
            placeholder="Yoxlanılan obyekt / modul *"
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
            value={auditorName}
            onChange={(e) => setAuditorName(e.target.value)}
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
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
          <input
            type="text"
            value={findings}
            onChange={(e) => setFindings(e.target.value)}
            placeholder="Audit nəticəsi və qeydlər *"
            style={{
              flex: "1 1 260px",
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
              padding: "8px 14px",
              fontSize: "12.5px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <Plus size={15} />
            <span>Audit əlavə et</span>
          </button>
        </div>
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
            placeholder="Sahə, obyekt, yoxlayan və ya nəticə üzrə axtar..."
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
          <option value="Yoxlanıldı">Yoxlanıldı</option>
          <option value="Diqqət tələb edir">Diqqət tələb edir</option>
          <option value="Həll olundu">Həll olundu</option>
        </select>
      </div>

      {/* Audit siyahısı */}
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {filtered.map((rec) => (
          <div
            key={rec.id}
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
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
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
                  {rec.id} · {rec.area}
                </span>
                <span
                  style={{
                    ...auditBadgeStyle(rec.status),
                    fontSize: "11.5px",
                    fontWeight: 600,
                    padding: "2px 9px",
                    borderRadius: "999px",
                  }}
                >
                  {rec.status}
                </span>
                <span style={{ fontSize: "12px", color: "#94a3b8" }}>
                  Tarix: {rec.checkedAt}
                </span>
              </div>

              <div style={{ fontSize: "15px", fontWeight: 700, marginTop: "2px" }}>
                {rec.targetName}
              </div>

              <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                Yoxlayan: <strong style={{ color: "#e2e8f0" }}>{rec.auditorName}</strong>
              </div>

              <div style={{ fontSize: "12.5px", color: "#cbd5e1", marginTop: "2px" }}>
                {rec.findings}
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              <button
                type="button"
                onClick={() => handleStatusChange(rec.id, "Yoxlanıldı")}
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
                <span>Uyğundur</span>
              </button>

              <button
                type="button"
                onClick={() => handleStatusChange(rec.id, "Diqqət tələb edir")}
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
                <AlertTriangle size={14} />
                <span>Diqqət</span>
              </button>

              <button
                type="button"
                onClick={() => handleDelete(rec.id)}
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
                <Trash2 size={13} />
                <span>Sil</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
