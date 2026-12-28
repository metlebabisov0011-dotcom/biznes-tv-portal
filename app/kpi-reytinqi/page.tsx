"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Trophy, Search, ArrowUpDown, Award, RotateCcw } from "lucide-react";
import { usePortalRole } from "../../components/PortalChrome";
import { STAFF_MEMBERS } from "../../components/Sidebar";

interface StaffKpiRankingItem {
  id: string;
  staffName: string;
  roleLabel: string;
  department: string;
  tasksScore: number;
  reportsScore: number;
  punctualityScore: number;
  totalKpi: number;
}

const STORAGE_KEY = "btv_portal_kpi_rankings_v1";

const ROLE_LABELS: Record<string, string> = {
  bas_admin: "Baş admin",
  bas_direktor: "Baş direktor / İT rəhbər",
  layihe_rehberi: "Layihə rəhbəri",
  koordinator: "Koordinator",
  emekdas: "Əməkdaş",
};

function resolveRoleLabel(
  member?: { role?: string } | null,
  fallback = "Əməkdaş"
): string {
  const roleKey = member?.role;
  if (roleKey && ROLE_LABELS[roleKey]) return ROLE_LABELS[roleKey];
  return roleKey || fallback;
}

const INITIAL_RANKINGS: StaffKpiRankingItem[] = [
  {
    id: "RNK-01",
    staffName: STAFF_MEMBERS[0]?.name || "Mətin Abışov",
    roleLabel: resolveRoleLabel(STAFF_MEMBERS[0], "Baş direktor"),
    department: "İT və Yayım Texnologiyaları",
    tasksScore: 97,
    reportsScore: 96,
    punctualityScore: 98,
    totalKpi: 97.0,
  },
  {
    id: "RNK-02",
    staffName: STAFF_MEMBERS[1]?.name || "Nigar Ələsgərova",
    roleLabel: resolveRoleLabel(STAFF_MEMBERS[1], "İstehsal və Layihə rəhbəri"),
    department: "İstehsal və Layihələr",
    tasksScore: 95,
    reportsScore: 94,
    punctualityScore: 95,
    totalKpi: 94.7,
  },
  {
    id: "RNK-03",
    staffName: STAFF_MEMBERS[2]?.name || "Əməliyyat Koordinatoru",
    roleLabel: resolveRoleLabel(STAFF_MEMBERS[2], "Koordinator"),
    department: "Əməliyyat və Koordinasiya",
    tasksScore: 91,
    reportsScore: 92,
    punctualityScore: 93,
    totalKpi: 92.0,
  },
  {
    id: "RNK-04",
    staffName: STAFF_MEMBERS[3]?.name || "Portal Əməkdaşı",
    roleLabel: resolveRoleLabel(STAFF_MEMBERS[3], "Əməkdaş"),
    department: "Redaksiya və Kontent",
    tasksScore: 89,
    reportsScore: 90,
    punctualityScore: 91,
    totalKpi: 90.0,
  },
];

export default function KpiRankingPage() {
  const { selectedStaff } = usePortalRole();
  const [rankings, setRankings] = useState<StaffKpiRankingItem[]>(INITIAL_RANKINGS);
  const [hydrated, setHydrated] = useState(false);
  const [search, setSearch] = useState("");
  const [sortDesc, setSortDesc] = useState(true);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StaffKpiRankingItem[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setRankings(parsed);
        }
      }
    } catch {
      // Storage oxunmasa ilkin siyahı qalır
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(rankings));
    } catch {
      // ignore
    }
  }, [rankings, hydrated]);

  const sortedAndFiltered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = rankings.filter((r) => {
      if (!q) return true;
      return (
        r.staffName.toLowerCase().includes(q) ||
        r.roleLabel.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) =>
      sortDesc ? b.totalKpi - a.totalKpi : a.totalKpi - b.totalKpi
    );
  }, [rankings, search, sortDesc]);

  const topScore = useMemo(() => {
    if (rankings.length === 0) return "0.0";
    return Math.max(...rankings.map((r) => r.totalKpi)).toFixed(1);
  }, [rankings]);

  const avgScore = useMemo(() => {
    if (rankings.length === 0) return "0.0";
    const sum = rankings.reduce((acc, r) => acc + r.totalKpi, 0);
    return (sum / rankings.length).toFixed(1);
  }, [rankings]);

  const handleResetDemo = () => {
    setRankings(INITIAL_RANKINGS);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_RANKINGS));
    } catch {
      // ignore
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px", minWidth: 0 }}>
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
        <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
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
              flexShrink: 0,
            }}
          >
            <Trophy size={19} color="#38bdf8" />
          </div>
          <div style={{ minWidth: 0 }}>
            <h1 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
              KPI Reytinqi
            </h1>
            <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#94a3b8" }}>
              BTV-SRS v3.0 · Əməkdaşlar üzrə performans sıralaması və bal bölgüsü
            </p>
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          <button
            type="button"
            onClick={() => setSortDesc((prev) => !prev)}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "8px 12px",
              borderRadius: "9px",
              border: "1px solid rgba(148, 197, 255, 0.22)",
              backgroundColor: "rgba(255, 255, 255, 0.05)",
              color: "#e2e8f0",
              fontSize: "12px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <ArrowUpDown size={14} />
            <span>{sortDesc ? "Yüksəkdən aşağı" : "Aşağıdan yuxarı"}</span>
          </button>

          <button
            type="button"
            onClick={handleResetDemo}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "8px 12px",
              borderRadius: "9px",
              border: "1px solid rgba(148, 197, 255, 0.22)",
              backgroundColor: "rgba(15, 23, 42, 0.8)",
              color: "#cbd5e1",
              fontSize: "12px",
              cursor: "pointer",
            }}
          >
            <RotateCcw size={13} />
            <span>İlkin siyahı</span>
          </button>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Ən Yüksək KPI</div>
          <div style={{ fontSize: "22px", fontWeight: 700, color: "#6ee7b7", marginTop: "4px" }}>
            {topScore}%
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Orta Komanda KPI</div>
          <div style={{ fontSize: "22px", fontWeight: 700, color: "#38bdf8", marginTop: "4px" }}>
            {avgScore}%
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Seçilmiş Baxış</div>
          <div style={{ fontSize: "16px", fontWeight: 700, color: "#a5b4fc", marginTop: "8px" }}>
            {selectedStaff?.name || "Mətin Abışov"}
          </div>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          backgroundColor: "#061124",
          border: "1px solid rgba(148, 197, 255, 0.2)",
          borderRadius: "10px",
          padding: "8px 12px",
          minWidth: 0,
        }}
      >
        <Search size={15} color="#94a3b8" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Əməkdaş adı, vəzifə və ya şöbə üzrə axtar..."
          style={{
            width: "100%",
            minWidth: 0,
            background: "transparent",
            border: "none",
            color: "#ffffff",
            fontSize: "12.5px",
            outline: "none",
          }}
        />
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {sortedAndFiltered.length === 0 ? (
          <div
            style={{
              padding: "24px",
              borderRadius: "12px",
              textAlign: "center",
              color: "#94a3b8",
              fontSize: "13px",
              backgroundColor: "rgba(10, 25, 52, 0.65)",
              border: "1px solid rgba(148, 197, 255, 0.14)",
            }}
          >
            Filtrə uyğun əməkdaş tapılmadı.
          </div>
        ) : (
          sortedAndFiltered.map((row, index) => {
            const place = index + 1;
            const isHighlighted = selectedStaff?.name === row.staffName;

            return (
              <div
                key={row.id}
                style={{
                  padding: "16px 18px",
                  borderRadius: "12px",
                  backgroundColor: "rgba(10, 25, 52, 0.88)",
                  border: isHighlighted
                    ? "1px solid rgba(56, 189, 248, 0.5)"
                    : "1px solid rgba(148, 197, 255, 0.16)",
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "12px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0, flex: "1 1 280px" }}>
                  <div
                    style={{
                      width: "34px",
                      height: "34px",
                      borderRadius: "999px",
                      flexShrink: 0,
                      backgroundColor:
                        place === 1
                          ? "rgba(16, 185, 129, 0.18)"
                          : "rgba(37, 99, 235, 0.18)",
                      border:
                        place === 1
                          ? "1px solid rgba(16, 185, 129, 0.4)"
                          : "1px solid rgba(96, 165, 250, 0.35)",
                      color: place === 1 ? "#6ee7b7" : "#93c5fd",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 700,
                      fontSize: "13px",
                    }}
                  >
                    #{place}
                  </div>

                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        alignItems: "center",
                        gap: "8px",
                        fontSize: "15px",
                        fontWeight: 700,
                      }}
                    >
                      <span style={{ wordBreak: "break-word" }}>{row.staffName}</span>
                      {place === 1 && <Award size={15} color="#6ee7b7" />}
                    </div>
                    <div
                      style={{
                        fontSize: "12px",
                        color: "#94a3b8",
                        marginTop: "2px",
                      }}
                    >
                      {row.roleLabel} · {row.department}
                    </div>
                    <div
                      style={{
                        fontSize: "12px",
                        color: "#cbd5e1",
                        marginTop: "4px",
                      }}
                    >
                      Tapşırıq: <strong>{row.tasksScore}%</strong> · Hesabat:{" "}
                      <strong>{row.reportsScore}%</strong> · Davamiyyət:{" "}
                      <strong>{row.punctualityScore}%</strong>
                    </div>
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
                    flexShrink: 0,
                  }}
                >
                  {row.totalKpi.toFixed(1)}%
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
