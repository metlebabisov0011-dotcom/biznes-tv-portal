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

type ReportStatus = "Gözləmədə" | "Təsdiqləndi" | "Düzəliş tələb olunur";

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
    case "Təsdiqləndi":
      return {
        backgroundColor: "rgba(16, 185, 129, 0.16)",
        color: "#6ee7b7",
        border: "1px solid rgba(16, 185, 129, 0.35)",
      };
    case "Düzəliş tələb olunur":
      return {
        backgroundColor: "rgba(245, 158, 11, 0.16)",
        color: "#fcd34d",
        border: "1px solid rgba(245, 158, 11, 0.35)",
      };
    default:
      return {
        backgroundColor: "rgba(56, 189, 248, 0.16)",
        color: "#7dd3fc",
        border: "1px solid rgba(56, 189, 248, 0.35)",
      };
  }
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
    status: "Təsdiqləndi",
  },
  {
    id: "HSB-102",
    date: todayIso(),
    authorName: "Nigar Ələsgərova",
    department: "İstehsal və Layihələr",
    summary: "Çəkiliş planlaması, tərəfdaş materialları və redaksiya koordinasiyası",
    completedWork:
      "Bugünkü çəkiliş və reportaj mövzuları dəqiqləşdirildi, təhvil saatları bölüşdürüldü.",
    blockersOrNotes: "Montaj komandasından son kadrların təhvili gözlənilir.",
    kpiScore: 92,
    status: "Gözləmədə",
  },
];

export default function DailyReportPage() {
  const { selectedStaff } = usePortalRole();
  const [reports, setReports] = useState<DailyReportItem[]>(INITIAL_REPORTS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const [date, setDate] = useState(todayIso());
  const [authorName, setAuthorName] = useState(
    selectedStaff?.name || "Mətin Abışov"
  );
  const [department, setDepartment] = useState("İT və Yayım Texnologiyaları");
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
      approved: reports.filter((r) => r.status === "Təsdiqləndi").length,
      pending: reports.filter((r) => r.status === "Gözləmədə").length,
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
        status: "Gözləmədə",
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
          <ClipboardList size={19} color="#38bdf8" />
        </div>
        <div>
          <h1 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
            Gündəlik Hesabat
          </h1>
          <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#94a3b8" }}>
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
            backgroundColor: "rgba(10, 25, 52, 0.75)",
            border: "1px solid rgba(148, 197, 255, 0.14)",
          }}
        >
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Ümumi Hesabat</div>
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Təsdiqlənib</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#6ee7b7",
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
            backgroundColor: "rgba(10, 25, 52, 0.75)",
            border: "1px solid rgba(148, 197, 255, 0.14)",
          }}
        >
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Gözləmədə</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#7dd3fc",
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Orta KPI Balı</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#a5b4fc",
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
          backgroundColor: "rgba(10, 25, 52, 0.75)",
          border: "1px solid rgba(148, 197, 255, 0.14)",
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
              border: "1px solid rgba(148, 197, 255, 0.2)",
              backgroundColor: "#040e20",
              color: "#ffffff",
              padding: "8px 10px",
              fontSize: "12.5px",
            }}
          />

          <select
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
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
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            placeholder="Şöbə"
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
            type="number"
            min={0}
            max={100}
            value={kpiScore}
            onChange={(e) => setKpiScore(e.target.value)}
            placeholder="KPI balı (0-100)"
            style={{
              borderRadius: "8px",
              border: "1px solid rgba(148, 197, 255, 0.2)",
              backgroundColor: "#040e20",
              color: "#ffffff",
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
            border: "1px solid rgba(148, 197, 255, 0.2)",
            backgroundColor: "#040e20",
            color: "#ffffff",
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
              border: "1px solid rgba(148, 197, 255, 0.2)",
              backgroundColor: "#040e20",
              color: "#ffffff",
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
            placeholder="Əməkdaş, şöbə, xülasə və ya görülən iş üzrə axtar..."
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
          <option value="Gözləmədə">Gözləmədə</option>
          <option value="Təsdiqləndi">Təsdiqləndi</option>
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
                  {rep.status}
                </span>
                <span style={{ fontSize: "12px", color: "#a5b4fc", fontWeight: 600 }}>
                  KPI: {rep.kpiScore}%
                </span>
              </div>

              <div style={{ fontSize: "15px", fontWeight: 700, marginTop: "2px" }}>
                {rep.summary}
              </div>

              <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                Əməkdaş: <strong style={{ color: "#e2e8f0" }}>{rep.authorName}</strong> · {rep.department}
              </div>

              <div style={{ fontSize: "12.5px", color: "#cbd5e1", marginTop: "2px" }}>
                <strong>Görülən işlər:</strong> {rep.completedWork}
              </div>

              <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                <strong>Qeyd:</strong> {rep.blockersOrNotes}
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              <button
                type="button"
                onClick={() => handleStatusChange(rep.id, "Təsdiqləndi")}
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
                <span>Təsdiqlə</span>
              </button>

              <button
                type="button"
                onClick={() => handleStatusChange(rep.id, "Düzəliş tələb olunur")}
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
                <RotateCcw size={14} />
                <span>Düzəliş</span>
              </button>

              <button
                type="button"
                onClick={() => handleDelete(rep.id)}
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
