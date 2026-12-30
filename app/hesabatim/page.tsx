"use client";

import React, { useMemo, useState } from "react";
import {
  ClipboardList,
  Plus,
  Search,
  CheckCircle2,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { usePortalRole } from "@/components/PortalChrome";
import { STAFF_MEMBERS } from "../../components/Sidebar";
import {
  DEPARTMENTS,
  ApprovalStage,
  getApprovalStageLabel,
  canActOnApprovalStage,
  nextApprovalStage,
} from "@/lib/permissions";

type ReportStatus = ApprovalStage | "Düzəliş tələb olunur";

interface DailyReportItem {
  id: string;
  date: string;
  authorName: string;
  department: string;
  summary: string;
  completedWork: string;
  blockersOrNotes: string;
  kpiScore: number;
  status: ReportStatus;
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function reportBadgeStyle(status: ReportStatus): React.CSSProperties {
  switch (status) {
    case "APPROVED":
      return {
        backgroundColor: "rgba(16, 185, 129, 0.16)",
        color: "#047857",
        border: "1px solid rgba(16, 185, 129, 0.35)",
      };
    case "Düzəliş tələb olunur":
    case "REJECTED":
      return {
        backgroundColor: "rgba(245, 158, 11, 0.16)",
        color: "#b45309",
        border: "1px solid rgba(245, 158, 11, 0.35)",
      };
    default:
      return {
        backgroundColor: "rgba(56, 189, 248, 0.16)",
        color: "#0369a1",
        border: "1px solid rgba(56, 189, 248, 0.35)",
      };
  }
}

function reportStatusLabel(status: ReportStatus): string {
  if (status === "Düzəliş tələb olunur") return status;
  return getApprovalStageLabel(status as ApprovalStage);
}

const INITIAL_REPORTS: DailyReportItem[] = [
  {
    id: "HSB-101",
    date: todayIso(),
    authorName: "Mətin Abışov",
    department: "İT və Yayım Texnologiyaları",
    summary: "vMix yayım axınları, şəbəkə keçidləri və portal modullarının yoxlanışı",
    completedWork:
      "SRT/RTMP axın parametrləri nəzarətdə saxlanıldı, portal səhifələri və marşrutlaşdırma yoxlanıldı.",
    blockersOrNotes: "Sistem sabit işləyir, əlavə fasilə qeydə alınmayıb.",
    kpiScore: 96,
    status: "APPROVED",
  },
  {
    id: "HSB-102",
    date: todayIso(),
    authorName: "Nigar Ələsgərova",
    department: "Redaksiya",
    summary: "Çəkiliş planlaması, tərəfdaş materialları və redaksiya koordinasiyası",
    completedWork:
      "Bugünkü çəkiliş və reportaj mövzuları dəqiqləşdirildi, təhvil saatları bölüşdürüldü.",
    blockersOrNotes: "Montaj komandasından son kadrların təhvili gözlənilir.",
    kpiScore: 92,
    status: "PENDING_DEPARTMENT",
  },
];

export default function DailyReportPage() {
  const { selectedStaff, role, department: myDepartment } = usePortalRole();
  const [reports, setReports] = useState<DailyReportItem[]>(INITIAL_REPORTS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const [date, setDate] = useState(todayIso());
  const [authorName, setAuthorName] = useState(
    selectedStaff?.name || "Mətin Abışov"
  );
  const [department, setDepartment] = useState<string>(myDepartment || DEPARTMENTS[0]);
  const [summary, setSummary] = useState("");
  const [completedWork, setCompletedWork] = useState("");
  const [blockersOrNotes, setBlockersOrNotes] = useState("");
  const [kpiScore, setKpiScore] = useState("95");

  const stats = useMemo(() => {
    const avgKpi =
      reports.length > 0
        ? Math.round(
            reports.reduce((acc, r) => acc + r.kpiScore, 0) / reports.length
          )
        : 0;
    return {
      total: reports.length,
      approved: reports.filter((r) => r.status === "APPROVED").length,
      pending: reports.filter((r) => r.status !== "APPROVED" && r.status !== "REJECTED").length,
      avgKpi,
    };
  }, [reports]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reports.filter((r) => {
      if (statusFilter !== "ALL" && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.id.toLowerCase().includes(q) ||
        r.authorName.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q) ||
        r.summary.toLowerCase().includes(q) ||
        r.completedWork.toLowerCase().includes(q)
      );
    });
  }, [reports, search, statusFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!summary.trim() || !completedWork.trim()) return;

    const score = Math.min(100, Math.max(0, Number(kpiScore) || 90));

    setReports((prev) => [
      {
        id: `HSB-${Math.floor(200 + Math.random() * 799)}`,
        date: date || todayIso(),
        authorName: authorName || selectedStaff?.name || "Mətin Abışov",
        department: department.trim() || "Ümumi",
        summary: summary.trim(),
        completedWork: completedWork.trim(),
        blockersOrNotes: blockersOrNotes.trim() || "Əlavə qeyd daxil edilməyib.",
        kpiScore: score,
        status: "PENDING_DEPARTMENT",
      },
      ...prev,
    ]);

    setSummary("");
    setCompletedWork("");
    setBlockersOrNotes("");
  };

  const handleStatusChange = (id: string, status: ReportStatus) => {
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r))
    );
  };

  // Hesabatın cari mərhələsinə görə bu istifadəçi qərar verə bilirmi
  // (departament rəhbəri yalnız öz departamentindəkini, sonra son söz baş direktorundur)
  const canDecide = (r: DailyReportItem) =>
    r.status !== "Düzəliş tələb olunur" &&
    canActOnApprovalStage(role, r.status as ApprovalStage, myDepartment || undefined, r.department);

  const handleApprove = (r: DailyReportItem) => {
    handleStatusChange(r.id, nextApprovalStage(role, r.status as ApprovalStage));
  };

  const handleDelete = (id: string) => {
    setReports((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      {/* Başlıq */}
      <div
        style={{
          padding: "16px 20px",
          borderRadius: "14px",
          backgroundColor: "#ffffff",
          border: "1px solid #e2e8f0",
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
          <ClipboardList size={19} color="#0369a1" />
        </div>
        <div>
          <h1 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
            Gündəlik Hesabat
          </h1>
          <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#64748b" }}>
            BTV-SRS v3.0 · Gündəlik iş nəticələri, təsdiq/düzəliş və KPI göstəricisi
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
            backgroundColor: "#ffffff",
            border: "1px solid #e2e8f0",
          }}
        >
          <div style={{ fontSize: "11.5px", color: "#64748b" }}>Ümumi Hesabat</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#0369a1",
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
            backgroundColor: "#ffffff",
            border: "1px solid #e2e8f0",
          }}
        >
          <div style={{ fontSize: "11.5px", color: "#64748b" }}>Təsdiqlənib</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#047857",
              marginTop: "4px",
            }}
          >
            {stats.approved}
          </div>
        </div>

        <div
          style={{
            padding: "14px 16px",
            borderRadius: "12px",
            backgroundColor: "#ffffff",
            border: "1px solid #e2e8f0",
          }}
        >
          <div style={{ fontSize: "11.5px", color: "#64748b" }}>Gözləmədə</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#0369a1",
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
            backgroundColor: "#ffffff",
            border: "1px solid #e2e8f0",
          }}
        >
          <div style={{ fontSize: "11.5px", color: "#64748b" }}>Orta KPI Balı</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#4338ca",
              marginTop: "4px",
            }}
          >
            {stats.avgKpi}%
          </div>
        </div>
      </div>

      {/* Yeni hesabat formu */}
      <form
        onSubmit={handleCreate}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "10px",
          padding: "14px 16px",
          borderRadius: "12px",
          backgroundColor: "#ffffff",
          border: "1px solid #e2e8f0",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
            gap: "10px",
          }}
        >
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            style={{
              borderRadius: "8px",
              border: "1px solid #e2e8f0",
              backgroundColor: "#ffffff",
              color: "#001a4d",
              padding: "8px 10px",
              fontSize: "12.5px",
            }}
          />

          <select
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            style={{
              borderRadius: "8px",
              border: "1px solid #e2e8f0",
              backgroundColor: "#ffffff",
              color: "#001a4d",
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

          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            style={{
              borderRadius: "8px",
              border: "1px solid #e2e8f0",
              backgroundColor: "#ffffff",
              color: "#001a4d",
              padding: "8px 10px",
              fontSize: "12.5px",
            }}
          >
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <input
            type="number"
            min={0}
            max={100}
            value={kpiScore}
            onChange={(e) => setKpiScore(e.target.value)}
            placeholder="KPI balı (0-100)"
            style={{
              borderRadius: "8px",
              border: "1px solid #e2e8f0",
              backgroundColor: "#ffffff",
              color: "#001a4d",
              padding: "8px 10px",
              fontSize: "12.5px",
            }}
          />
        </div>

        <input
          type="text"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="Gündəlik hesabatın qısa xülasəsi *"
          style={{
            borderRadius: "8px",
            border: "1px solid #e2e8f0",
            backgroundColor: "#ffffff",
            color: "#001a4d",
            padding: "8px 10px",
            fontSize: "12.5px",
          }}
        />

        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
          <input
            type="text"
            value={completedWork}
            onChange={(e) => setCompletedWork(e.target.value)}
            placeholder="Görülən işlər və nəticələr *"
            style={{
              flex: "1 1 240px",
              borderRadius: "8px",
              border: "1px solid #e2e8f0",
              backgroundColor: "#ffffff",
              color: "#001a4d",
              padding: "8px 10px",
              fontSize: "12.5px",
            }}
          />

          <input
            type="text"
            value={blockersOrNotes}
            onChange={(e) => setBlockersOrNotes(e.target.value)}
            placeholder="Gecikmə / Qeyd"
            style={{
              flex: "1 1 180px",
              borderRadius: "8px",
              border: "1px solid #e2e8f0",
              backgroundColor: "#ffffff",
              color: "#001a4d",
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
            <span>Hesabat əlavə et</span>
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
          backgroundColor: "#ffffff",
          border: "1px solid #e2e8f0",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            flex: "1 1 240px",
            backgroundColor: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "9px",
            padding: "7px 11px",
          }}
        >
          <Search size={15} color="#64748b" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Əməkdaş, şöbə, xülasə və ya görülən iş üzrə axtar..."
            style={{
              width: "100%",
              background: "transparent",
              border: "none",
              color: "#001a4d",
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
            border: "1px solid #e2e8f0",
            backgroundColor: "#ffffff",
            color: "#001a4d",
            padding: "7px 10px",
            fontSize: "12.5px",
          }}
        >
          <option value="ALL">Bütün statuslar</option>
          <option value="PENDING_DEPARTMENT">Departament rəhbərini gözləyir</option>
          <option value="PENDING_DIRECTOR">Baş direktoru gözləyir</option>
          <option value="APPROVED">Təsdiqləndi</option>
          <option value="Düzəliş tələb olunur">Düzəliş tələb olunur</option>
        </select>
      </div>

      {/* Hesabatlar siyahısı */}
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {filtered.map((rep) => (
          <div
            key={rep.id}
            style={{
              padding: "16px 18px",
              borderRadius: "12px",
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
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
                    color: "#0369a1",
                    backgroundColor: "rgba(56, 189, 248, 0.12)",
                    padding: "2px 8px",
                    borderRadius: "6px",
                  }}
                >
                  {rep.id} · {rep.date}
                </span>
                <span
                  style={{
                    ...reportBadgeStyle(rep.status),
                    fontSize: "11.5px",
                    fontWeight: 600,
                    padding: "2px 9px",
                    borderRadius: "999px",
                  }}
                >
                  {reportStatusLabel(rep.status)}
                </span>
                <span style={{ fontSize: "12px", color: "#4338ca", fontWeight: 600 }}>
                  KPI: {rep.kpiScore}%
                </span>
              </div>

              <div style={{ fontSize: "15px", fontWeight: 700, marginTop: "2px" }}>
                {rep.summary}
              </div>

              <div style={{ fontSize: "12px", color: "#64748b" }}>
                Əməkdaş: <strong style={{ color: "#001a4d" }}>{rep.authorName}</strong> · {rep.department}
              </div>

              <div style={{ fontSize: "12.5px", color: "#334155", marginTop: "2px" }}>
                <strong>Görülən işlər:</strong> {rep.completedWork}
              </div>

              <div style={{ fontSize: "12px", color: "#64748b" }}>
                <strong>Qeyd:</strong> {rep.blockersOrNotes}
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {canDecide(rep) && (
                <button
                  type="button"
                  onClick={() => handleApprove(rep)}
                  className="btv-hover-pop"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                    padding: "6px 10px",
                    borderRadius: "8px",
                    border: "1px solid rgba(16, 185, 129, 0.35)",
                    backgroundColor: "rgba(16, 185, 129, 0.14)",
                    color: "#047857",
                    fontSize: "12px",
                    cursor: "pointer",
                  }}
                >
                  <CheckCircle2 size={14} />
                  <span>
                    {rep.status === "PENDING_DEPARTMENT"
                      ? "Departament olaraq təsdiqlə"
                      : "Son təsdiq"}
                  </span>
                </button>
              )}

              {canDecide(rep) && (
                <button
                  type="button"
                  onClick={() => handleStatusChange(rep.id, "Düzəliş tələb olunur")}
                  className="btv-hover-pop"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                    padding: "6px 10px",
                    borderRadius: "8px",
                    border: "1px solid rgba(245, 158, 11, 0.35)",
                    backgroundColor: "rgba(245, 158, 11, 0.14)",
                    color: "#b45309",
                    fontSize: "12px",
                    cursor: "pointer",
                  }}
                >
                  <RotateCcw size={14} />
                  <span>Düzəliş</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => handleDelete(rep.id)}
                className="btv-hover-pop"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  padding: "6px 10px",
                  borderRadius: "8px",
                  border: "1px solid rgba(239, 68, 68, 0.35)",
                  backgroundColor: "rgba(239, 68, 68, 0.14)",
                  color: "#b91c1c",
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
