"use client";

import React, { useMemo, useState } from "react";
import {
  TrendingUp,
  Plus,
  Search,
  CheckCircle2,
  Trash2,
  Target,
} from "lucide-react";
import { usePortalRole } from "@/components/PortalChrome";
import { STAFF_MEMBERS } from "../../components/Sidebar";

type KpiCategory =
  | "Yayım & SRT/RTMP"
  | "İnfrastruktur & Təhlükəsizlik"
  | "Kontent & Hesabat"
  | "Operativ Nizam-İntizam";

type KpiPeriod = "Dekabr 2026" | "Q4 2026" | "İllik Hədəf";

interface PersonalKpiItem {
  id: string;
  metric: string;
  category: KpiCategory;
  period: KpiPeriod;
  target: number;
  actual: number;
  weight: number;
  note: string;
}

interface RoleContextShape {
  role?: string;
  selectedStaff?: {
    id?: string;
    name?: string;
    roleLabel?: string;
  } | null;
}

const INITIAL_KPIS: PersonalKpiItem[] = [
  {
    id: "KPI-01",
    metric: "Canlı yayım fasiləsizliyi (SRT / RTMP)",
    category: "Yayım & SRT/RTMP",
    period: "Dekabr 2026",
    target: 99,
    actual: 98,
    weight: 35,
    note: "Əsas və rezerv axınların vaxtında nəzarəti",
  },
  {
    id: "KPI-02",
    metric: "Gündəlik hesabat və tapşırıqların vaxtında bağlanması",
    category: "Operativ Nizam-İntizam",
    period: "Dekabr 2026",
    target: 95,
    actual: 92,
    weight: 25,
    note: "Hesabatım və tapşırıq siyahısı üzrə icra",
  },
  {
    id: "KPI-03",
    metric: "Server, şəbəkə və terminal monitorinqi",
    category: "İnfrastruktur & Təhlükəsizlik",
    period: "Q4 2026",
    target: 96,
    actual: 94,
    weight: 25,
    note: "MikroTik, bulud və davamiyyət sistemləri",
  },
  {
    id: "KPI-04",
    metric: "Portal yeniləmələri və sənəd/arxiv nizamı",
    category: "Kontent & Hesabat",
    period: "Q4 2026",
    target: 90,
    actual: 85,
    weight: 15,
    note: "Məlumat bazası və protokolların aktuallığı",
  },
];

function clampScore(value: number) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export default function MyKpiPage() {
  const roleContext = usePortalRole() as unknown as RoleContextShape;
  const fallbackName = STAFF_MEMBERS[0]?.name ?? "Mətin Abışov";
  const activeName = roleContext.selectedStaff?.name ?? fallbackName;
  const activeRoleLabel =
    roleContext.selectedStaff?.roleLabel ?? "İT rəhbər / Baş direktor";

  const [items, setItems] = useState<PersonalKpiItem[]>(INITIAL_KPIS);
  const [search, setSearch] = useState("");
  const [periodFilter, setPeriodFilter] = useState<string>("ALL");

  const [metric, setMetric] = useState("");
  const [category, setCategory] = useState<KpiCategory>("Yayım & SRT/RTMP");
  const [period, setPeriod] = useState<KpiPeriod>("Dekabr 2026");
  const [target, setTarget] = useState("95");
  const [actual, setActual] = useState("90");
  const [weight, setWeight] = useState("20");
  const [note, setNote] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (periodFilter !== "ALL" && item.period !== periodFilter) return false;
      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.metric.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.note.toLowerCase().includes(q)
      );
    });
  }, [items, search, periodFilter]);

  const summary = useMemo(() => {
    const totalWeight = items.reduce((acc, x) => acc + x.weight, 0);
    const weightedSum = items.reduce((acc, x) => {
      const ratio = x.target > 0 ? Math.min(1.1, x.actual / x.target) : 0;
      return acc + ratio * 100 * x.weight;
    }, 0);

    const weightedScore =
      totalWeight > 0 ? Math.min(100, Math.round(weightedSum / totalWeight)) : 0;
    const avgActual =
      items.length > 0
        ? Math.round(items.reduce((acc, x) => acc + x.actual, 0) / items.length)
        : 0;
    const onTargetCount = items.filter((x) => x.actual >= x.target).length;

    return {
      count: items.length,
      weightedScore,
      avgActual,
      onTargetCount,
      totalWeight,
    };
  }, [items]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!metric.trim()) return;

    const nextItem: PersonalKpiItem = {
      id: `KPI-${Math.floor(10 + Math.random() * 89)}`,
      metric: metric.trim(),
      category,
      period,
      target: clampScore(Number(target)),
      actual: clampScore(Number(actual)),
      weight: Math.max(5, Math.min(100, Number(weight) || 15)),
      note: note.trim() || "Şəxsi performans göstəricisi",
    };

    setItems((prev) => [nextItem, ...prev]);
    setMetric("");
    setNote("");
  };

  const handleActualStep = (id: string, delta: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, actual: clampScore(item.actual + delta) }
          : item
      )
    );
  };

  const handleDelete = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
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
            <TrendingUp size={19} color="#38bdf8" />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
              Mənim KPI
            </h1>
            <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#94a3b8" }}>
              BTV-SRS v3.0 · {activeName} ({activeRoleLabel}) — şəxsi hədəf və
              icra nəzarəti
            </p>
          </div>
        </div>

        <div
          style={{
            padding: "6px 12px",
            borderRadius: "999px",
            backgroundColor: "rgba(37, 99, 235, 0.2)",
            border: "1px solid rgba(96, 165, 250, 0.35)",
            fontSize: "12px",
            fontWeight: 700,
            color: "#93c5fd",
          }}
        >
          Çəki cəmi: {summary.totalWeight}%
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
            backgroundColor: "rgba(10, 25, 52, 0.78)",
            border: "1px solid rgba(148, 197, 255, 0.14)",
          }}
        >
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>
            Çəkili Yekun Bal
          </div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 800,
              color: "#38bdf8",
              marginTop: "4px",
            }}
          >
            {summary.weightedScore}%
          </div>
        </div>

        <div
          style={{
            padding: "14px 16px",
            borderRadius: "12px",
            backgroundColor: "rgba(10, 25, 52, 0.78)",
            border: "1px solid rgba(148, 197, 255, 0.14)",
          }}
        >
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>
            Orta Faktiki İcra
          </div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 800,
              color: "#6ee7b7",
              marginTop: "4px",
            }}
          >
            {summary.avgActual}%
          </div>
        </div>

        <div
          style={{
            padding: "14px 16px",
            borderRadius: "12px",
            backgroundColor: "rgba(10, 25, 52, 0.78)",
            border: "1px solid rgba(148, 197, 255, 0.14)",
          }}
        >
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>
            Hədəfə Çatan
          </div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 800,
              color: "#fcd34d",
              marginTop: "4px",
            }}
          >
            {summary.onTargetCount} / {summary.count}
          </div>
        </div>
      </div>

      {/* Yeni KPI hədəfi formu */}
      <form
        onSubmit={handleAdd}
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
          gap: "10px",
          padding: "14px 16px",
          borderRadius: "12px",
          backgroundColor: "rgba(10, 25, 52, 0.78)",
          border: "1px solid rgba(148, 197, 255, 0.14)",
        }}
      >
        <input
          type="text"
          value={metric}
          onChange={(e) => setMetric(e.target.value)}
          placeholder="KPI göstəricisi *"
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
          value={category}
          onChange={(e) => setCategory(e.target.value as KpiCategory)}
          style={{
            borderRadius: "8px",
            border: "1px solid rgba(148, 197, 255, 0.2)",
            backgroundColor: "#040e20",
            color: "#ffffff",
            padding: "8px 10px",
            fontSize: "12.5px",
          }}
        >
          <option value="Yayım & SRT/RTMP">Yayım & SRT/RTMP</option>
          <option value="İnfrastruktur & Təhlükəsizlik">
            İnfrastruktur & Təhlükəsizlik
          </option>
          <option value="Kontent & Hesabat">Kontent & Hesabat</option>
          <option value="Operativ Nizam-İntizam">
            Operativ Nizam-İntizam
          </option>
        </select>

        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value as KpiPeriod)}
          style={{
            borderRadius: "8px",
            border: "1px solid rgba(148, 197, 255, 0.2)",
            backgroundColor: "#040e20",
            color: "#ffffff",
            padding: "8px 10px",
            fontSize: "12.5px",
          }}
        >
          <option value="Dekabr 2026">Dekabr 2026</option>
          <option value="Q4 2026">Q4 2026</option>
          <option value="İllik Hədəf">İllik Hədəf</option>
        </select>

        <input
          type="number"
          min="1"
          max="100"
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          placeholder="Hədəf %"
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
          min="0"
          max="100"
          value={actual}
          onChange={(e) => setActual(e.target.value)}
          placeholder="Faktiki %"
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
          min="5"
          max="100"
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
          placeholder="Çəki %"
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
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Qısa qeyd"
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
          <span>Hədəf əlavə et</span>
        </button>
      </form>

      {/* Axtarış və dövr filtri */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "10px",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "12px 16px",
          borderRadius: "12px",
          backgroundColor: "rgba(10, 25, 52, 0.78)",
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
            placeholder="Göstərici, kateqoriya və ya qeyd üzrə axtar..."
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
          value={periodFilter}
          onChange={(e) => setPeriodFilter(e.target.value)}
          style={{
            borderRadius: "9px",
            border: "1px solid rgba(148, 197, 255, 0.2)",
            backgroundColor: "#061124",
            color: "#f8fafc",
            padding: "7px 10px",
            fontSize: "12.5px",
          }}
        >
          <option value="ALL">Bütün dövrlər</option>
          <option value="Dekabr 2026">Dekabr 2026</option>
          <option value="Q4 2026">Q4 2026</option>
          <option value="İllik Hədəf">İllik Hədəf</option>
        </select>
      </div>

      {/* KPI kartları */}
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {filtered.map((item) => {
          const isMet = item.actual >= item.target;
          const progressWidth = Math.max(0, Math.min(100, item.actual));

          return (
            <div
              key={item.id}
              style={{
                padding: "16px 18px",
                borderRadius: "12px",
                backgroundColor: "rgba(10, 25, 52, 0.88)",
                border: "1px solid rgba(148, 197, 255, 0.16)",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "10px",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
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
                      {item.id} · {item.category} · {item.period}
                    </span>
                    <span
                      style={{
                        fontSize: "11px",
                        fontWeight: 600,
                        padding: "2px 9px",
                        borderRadius: "999px",
                        backgroundColor: isMet
                          ? "rgba(16, 185, 129, 0.16)"
                          : "rgba(245, 158, 11, 0.16)",
                        color: isMet ? "#6ee7b7" : "#fcd34d",
                        border: isMet
                          ? "1px solid rgba(16, 185, 129, 0.35)"
                          : "1px solid rgba(245, 158, 11, 0.35)",
                      }}
                    >
                      {isMet ? "Hədəfə çatdı" : "Davam edir"}
                    </span>
                  </div>

                  <div style={{ fontSize: "15px", fontWeight: 700 }}>
                    {item.metric}
                  </div>
                  <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                    {item.note} · Çəki: {item.weight}% · Hədəf: {item.target}%
                  </div>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  <button
                    type="button"
                    onClick={() => handleActualStep(item.id, -5)}
                    style={{
                      padding: "6px 10px",
                      borderRadius: "8px",
                      border: "1px solid rgba(148, 197, 255, 0.25)",
                      backgroundColor: "#040f23",
                      color: "#e2e8f0",
                      fontSize: "12px",
                      cursor: "pointer",
                    }}
                  >
                    -5%
                  </button>
                  <button
                    type="button"
                    onClick={() => handleActualStep(item.id, 5)}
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
                    <span>+5%</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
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

              {/* İcra zolağı */}
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <Target size={14} color="#38bdf8" />
                <div
                  style={{
                    flex: 1,
                    height: "7px",
                    borderRadius: "999px",
                    backgroundColor: "#040e20",
                    overflow: "hidden",
                    border: "1px solid rgba(148, 197, 255, 0.14)",
                  }}
                >
                  <div
                    style={{
                      width: `${progressWidth}%`,
                      height: "100%",
                      backgroundColor: isMet ? "#10b981" : "#38bdf8",
                    }}
                  />
                </div>
                <span
                  style={{
                    fontSize: "12.5px",
                    fontWeight: 700,
                    color: isMet ? "#6ee7b7" : "#f8fafc",
                    minWidth: "42px",
                    textAlign: "right",
                  }}
                >
                  {item.actual}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
