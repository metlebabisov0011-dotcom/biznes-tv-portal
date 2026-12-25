"use client";

import React, { useMemo, useState } from "react";
import {
  BarChart3,
  Download,
  Search,
  TrendingUp,
} from "lucide-react";
import { usePortalRole } from "@/components/PortalChrome";
import { STAFF_MEMBERS } from "../../components/Sidebar";

interface AnalyticsMetricRow {
  id: string;
  moduleName: string;
  department: string;
  ownerName: string;
  completionRate: number;
  activeItems: number;
  statusNote: string;
}

const INITIAL_METRICS: AnalyticsMetricRow[] = [
  {
    id: "ANL-01",
    moduleName: "Efir və Yayım Axınları (vMix / SRT / RTMP)",
    department: "İT və Yayım Texnologiyaları",
    ownerName: STAFF_MEMBERS[0]?.name || "Mətin Abışov",
    completionRate: 98,
    activeItems: 12,
    statusNote: "Əsas və rezerv axınlar stabil işləyir",
  },
  {
    id: "ANL-02",
    moduleName: "Çəkiliş, Montaj və Layihə İcrası",
    department: "İstehsal və Layihələr",
    ownerName: STAFF_MEMBERS[1]?.name || "Nigar Ələsgərova",
    completionRate: 94,
    activeItems: 8,
    statusNote: "Reportaj və tərəfdaş materialları plan üzrə irəliləyir",
  },
  {
    id: "ANL-03",
    moduleName: "Gündəlik Hesabat və Tapşırıq İntizamı",
    department: "Əməliyyat və Koordinasiya",
    ownerName: STAFF_MEMBERS[2]?.name || "Əməliyyat Koordinatoru",
    completionRate: 92,
    activeItems: 19,
    statusNote: "Günlük hesabatlar vaxtında toplanır və yoxlanılır",
  },
  {
    id: "ANL-04",
    moduleName: "Sənəd, İmza və Məlumat Bazası",
    department: "Kontent və Sənəd Dövriyyəsi",
    ownerName: STAFF_MEMBERS[3]?.name || "Portal Əməkdaşı",
    completionRate: 90,
    activeItems: 14,
    statusNote: "Arxiv və təlimat qeydləri yenilənir",
  },
];

function escapeCsvCell(val: string | number): string {
  const s = String(val).replace(/"/g, '""');
  return `"${s}"`;
}

export default function AnalyticsPage() {
  const { selectedStaff } = usePortalRole();
  const [rows] = useState<AnalyticsMetricRow[]>(INITIAL_METRICS);
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState<string>("ALL");

  const departments = useMemo(() => {
    return Array.from(new Set(rows.map((r) => r.department)));
  }, [rows]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (departmentFilter !== "ALL" && r.department !== departmentFilter)
        return false;
      if (!q) return true;
      return (
        r.id.toLowerCase().includes(q) ||
        r.moduleName.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q) ||
        r.ownerName.toLowerCase().includes(q) ||
        r.statusNote.toLowerCase().includes(q)
      );
    });
  }, [rows, search, departmentFilter]);

  const summary = useMemo(() => {
    const totalItems = filtered.reduce((acc, r) => acc + r.activeItems, 0);
    const avgCompletion =
      filtered.length > 0
        ? (
            filtered.reduce((acc, r) => acc + r.completionRate, 0) /
            filtered.length
          ).toFixed(1)
        : "0.0";
    return {
      moduleCount: filtered.length,
      totalItems,
      avgCompletion,
    };
  }, [filtered]);

  const handleExportCsv = () => {
    const headers = [
      "ID",
      "Modul",
      "Şöbə",
      "Məsul Şəxs",
      "İcra Faizi (%)",
      "Aktiv Qeyd Sayı",
      "Qeyd",
    ];
    const lines = [
      headers.map(escapeCsvCell).join(","),
      ...filtered.map((r) =>
        [
          r.id,
          r.moduleName,
          r.department,
          r.ownerName,
          r.completionRate,
          r.activeItems,
          r.statusNote,
        ]
          .map(escapeCsvCell)
          .join(",")
      ),
    ];

    const blob = new Blob(["\uFEFF" + lines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `btv-srs-analitika-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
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
            <BarChart3 size={19} color="#38bdf8" />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
              Analitika və CSV İxrac
            </h1>
            <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#94a3b8" }}>
              BTV-SRS v3.0 · Şöbə göstəriciləri, icra səviyyəsi və CSV hesabat ixracı
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            padding: "8px 14px",
            borderRadius: "9px",
            border: "none",
            backgroundColor: "#2563eb",
            color: "#ffffff",
            fontSize: "12.5px",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          <Download size={15} />
          <span>CSV İxrac Et</span>
        </button>
      </div>

      {/* Xülasə kartları */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Orta İcra</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#6ee7b7",
              marginTop: "4px",
            }}
          >
            {summary.avgCompletion}%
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Aktiv Qeydlər</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#38bdf8",
              marginTop: "4px",
            }}
          >
            {summary.totalItems}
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>
            Analiz Edilən Modul
          </div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#a5b4fc",
              marginTop: "4px",
            }}
          >
            {summary.moduleCount}
          </div>
        </div>
      </div>

      {/* Axtarış və şöbə filtri */}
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
            placeholder="Modul, şöbə, məsul şəxs və ya qeyd üzrə axtar..."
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
          value={departmentFilter}
          onChange={(e) => setDepartmentFilter(e.target.value)}
          style={{
            borderRadius: "9px",
            border: "1px solid rgba(148, 197, 255, 0.2)",
            backgroundColor: "#061124",
            color: "#f8fafc",
            padding: "7px 10px",
            fontSize: "12.5px",
          }}
        >
          <option value="ALL">Bütün şöbələr</option>
          {departments.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      {/* Göstəricilər siyahısı */}
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {filtered.map((row) => (
          <div
            key={row.id}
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
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <TrendingUp size={15} color="#38bdf8" />
                <span style={{ fontSize: "15px", fontWeight: 700 }}>
                  {row.moduleName}
                </span>
              </div>

              <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                Şöbə: <strong style={{ color: "#e2e8f0" }}>{row.department}</strong> · Məsul: {row.ownerName} · Aktiv qeyd: {row.activeItems}
              </div>

              <div style={{ fontSize: "12px", color: "#cbd5e1", marginTop: "2px" }}>
                {row.statusNote} · Baxış: {selectedStaff?.name || "Mətin Abışov"}
              </div>
            </div>

            <div
              style={{
                padding: "8px 14px",
                borderRadius: "10px",
                backgroundColor: "rgba(16, 185, 129, 0.14)",
                border: "1px solid rgba(16, 185, 129, 0.32)",
                color: "#6ee7b7",
                fontSize: "15px",
                fontWeight: 800,
              }}
            >
              {row.completionRate}%
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
