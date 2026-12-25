"use client";

import React, { useMemo, useState } from "react";
import { TrendingUp, Award, Target, CheckCircle2, Search } from "lucide-react";
import { usePortalRole } from "@/components/PortalChrome";

interface KpiMetricItem {
  id: string;
  title: string;
  category: string;
  target: number;
  achieved: number;
  weight: number;
  period: string;
}

const INITIAL_KPI: KpiMetricItem[] = [
  {
    id: "KPI-01",
    title: "Efir və yayım axınlarının fasiləsizliyi",
    category: "Yayım və İT",
    target: 100,
    achieved: 98,
    weight: 35,
    period: "Dekabr 2026",
  },
  {
    id: "KPI-02",
    title: "Tapşırıqların vaxtında icrası",
    category: "Əməliyyat",
    target: 100,
    achieved: 92,
    weight: 35,
    period: "Dekabr 2026",
  },
  {
    id: "KPI-03",
    title: "Gündəlik hesabatların vaxtında təqdimi",
    category: "Hesabatlılıq",
    target: 100,
    achieved: 95,
    weight: 30,
    period: "Dekabr 2026",
  },
];

export default function KpiPage() {
  const { selectedStaff } = usePortalRole();
  const [items, setItems] = useState<KpiMetricItem[]>(INITIAL_KPI);
  const [search, setSearch] = useState("");

  const weightedScore = useMemo(() => {
    const totalWeight = items.reduce((acc, i) => acc + i.weight, 0) || 100;
    const weighted = items.reduce(
      (acc, i) => acc + (Math.min(i.achieved, i.target) / (i.target || 1)) * i.weight,
      0
    );
    return ((weighted / totalWeight) * 100).toFixed(1);
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.title.toLowerCase().includes(q) || i.category.toLowerCase().includes(q)
    );
  }, [items, search]);

  const handleUpdateAchieved = (id: string, value: number) => {
    const safeVal = Math.min(100, Math.max(0, Number.isNaN(value) ? 0 : value));
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, achieved: safeVal } : item))
    );
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          padding: "16px 20px",
          borderRadius: "14px",
          backgroundColor: "rgba(10, 25, 52, 0.85)",
          border: "1px solid rgba(148, 197, 255, 0.16)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <TrendingUp size={20} color="#38bdf8" />
          <div>
            <h1 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
              Mənim KPI — {selectedStaff?.name || "Mətin Abışov"}
            </h1>
            <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#94a3b8" }}>
              Çəkili performans göstəriciləri və icra səviyyəsi
            </p>
          </div>
        </div>
        <div
          style={{
            padding: "8px 14px",
            borderRadius: "10px",
            backgroundColor: "rgba(16, 185, 129, 0.14)",
            border: "1px solid rgba(16, 185, 129, 0.35)",
            color: "#6ee7b7",
            fontWeight: 700,
            fontSize: "14px",
          }}
        >
          Yekun KPI: {weightedScore}%
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Aktiv Göstərici</div>
          <div style={{ fontSize: "22px", fontWeight: 700, color: "#38bdf8", marginTop: "4px" }}>
            {items.length}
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Ümumi Çəki</div>
          <div style={{ fontSize: "22px", fontWeight: 700, color: "#a5b4fc", marginTop: "4px" }}>
            {items.reduce((a, b) => a + b.weight, 0)}%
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Hədəf Səviyyəsi</div>
          <div style={{ fontSize: "22px", fontWeight: 700, color: "#6ee7b7", marginTop: "4px" }}>
            100%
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
        }}
      >
        <Search size={15} color="#94a3b8" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="KPI göstəricisi və ya kateqoriya axtar..."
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

      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {filtered.map((item) => (
          <div
            key={item.id}
            style={{
              padding: "16px 18px",
              borderRadius: "14px",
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
                <span style={{ fontSize: "11.5px", fontWeight: 700, color: "#38bdf8" }}>
                  {item.id}
                </span>
                <span style={{ fontSize: "12px", color: "#94a3b8" }}>
                  {item.category} · {item.period} · Çəki: {item.weight}%
                </span>
              </div>
              <div style={{ fontSize: "15px", fontWeight: 700 }}>{item.title}</div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <Target size={15} color="#38bdf8" />
              <span style={{ fontSize: "12.5px", color: "#cbd5e1" }}>İcra (%):</span>
              <input
                type="number"
                min={0}
                max={100}
                value={item.achieved}
                onChange={(e) => handleUpdateAchieved(item.id, Number(e.target.value))}
                style={{
                  width: "76px",
                  borderRadius: "8px",
                  border: "1px solid rgba(148, 197, 255, 0.25)",
                  backgroundColor: "#040e20",
                  color: "#ffffff",
                  padding: "6px 8px",
                  fontSize: "13px",
                }}
              />
              <CheckCircle2 size={16} color="#10b981" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
