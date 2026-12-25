"use client";

import React, { useMemo, useState } from "react";
import {
  Video,
  Plus,
  Search,
  CheckCircle2,
  Film,
  Trash2,
} from "lucide-react";
import { usePortalRole } from "@/components/PortalChrome";
import { STAFF_MEMBERS } from "../../components/Sidebar";

type ShootStage = "Planlaşdırılıb" | "Çəkilişdə" | "Montajda" | "Hazırdır";

interface ShootProjectItem {
  id: string;
  title: string;
  location: string;
  shootDate: string;
  leadStaff: string;
  streamFormat: string;
  stage: ShootStage;
  note: string;
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function stageBadgeStyle(stage: ShootStage): React.CSSProperties {
  switch (stage) {
    case "Hazırdır":
      return {
        backgroundColor: "rgba(16, 185, 129, 0.16)",
        color: "#6ee7b7",
        border: "1px solid rgba(16, 185, 129, 0.35)",
      };
    case "Montajda":
      return {
        backgroundColor: "rgba(168, 85, 247, 0.16)",
        color: "#d8b4fe",
        border: "1px solid rgba(168, 85, 247, 0.35)",
      };
    case "Çəkilişdə":
      return {
        backgroundColor: "rgba(56, 189, 248, 0.16)",
        color: "#7dd3fc",
        border: "1px solid rgba(56, 189, 248, 0.35)",
      };
    default:
      return {
        backgroundColor: "rgba(245, 158, 11, 0.16)",
        color: "#fcd34d",
        border: "1px solid rgba(245, 158, 11, 0.35)",
      };
  }
}

const INITIAL_SHOOTS: ShootProjectItem[] = [
  {
    id: "CHK-101",
    title: "Aqro Biznes və İqtisadi Təşəbbüslər — Xüsusi Reportaj",
    location: "Bakı / Sahə Çəkilişi",
    shootDate: todayIso(),
    leadStaff: "Nigar Ələsgərova",
    streamFormat: "4K / vMix & SRT",
    stage: "Çəkilişdə",
    note: "Müsahibə və kadr planları təsdiqlənib, səs və işıq yoxlanışı aparılır.",
  },
  {
    id: "CHK-102",
    title: "Efir və Yayım Texnologiyaları — Texniki İcmal",
    location: "BİZNES TV Studiya",
    shootDate: todayIso(),
    leadStaff: "Mətin Abışov",
    streamFormat: "1080p60 / RTMP",
    stage: "Montajda",
    note: "Kadr keçidləri və qrafik titrlər yekunlaşdırılır.",
  },
];

export default function ShootsProjectsPage() {
  const { selectedStaff } = usePortalRole();
  const [projects, setProjects] = useState<ShootProjectItem[]>(INITIAL_SHOOTS);
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState<string>("ALL");

  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("Bakı / Studiya");
  const [shootDate, setShootDate] = useState(todayIso());
  const [leadStaff, setLeadStaff] = useState(
    selectedStaff?.name || "Nigar Ələsgərova"
  );
  const [streamFormat, setStreamFormat] = useState("1080p60 / vMix");
  const [note, setNote] = useState("");

  const stats = useMemo(() => {
    return {
      total: projects.length,
      filming: projects.filter((p) => p.stage === "Çəkilişdə").length,
      editing: projects.filter((p) => p.stage === "Montajda").length,
      ready: projects.filter((p) => p.stage === "Hazırdır").length,
    };
  }, [projects]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (stageFilter !== "ALL" && p.stage !== stageFilter) return false;
      if (!q) return true;
      return (
        p.id.toLowerCase().includes(q) ||
        p.title.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.leadStaff.toLowerCase().includes(q) ||
        p.streamFormat.toLowerCase().includes(q)
      );
    });
  }, [projects, search, stageFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setProjects((prev) => [
      {
        id: `CHK-${Math.floor(200 + Math.random() * 799)}`,
        title: title.trim(),
        location: location.trim() || "Bakı",
        shootDate: shootDate || todayIso(),
        leadStaff: leadStaff || selectedStaff?.name || "Nigar Ələsgərova",
        streamFormat: streamFormat.trim() || "1080p60",
        stage: "Planlaşdırılıb",
        note: note.trim() || "Çəkiliş planı əlavə edildi.",
      },
      ...prev,
    ]);

    setTitle("");
    setNote("");
  };

  const handleStageChange = (id: string, stage: ShootStage) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, stage } : p))
    );
  };

  const handleDelete = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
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
          <Video size={19} color="#38bdf8" />
        </div>
        <div>
          <h1 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
            Çəkiliş və Layihələr
          </h1>
          <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#94a3b8" }}>
            BTV-SRS v3.0 · Sahə çəkilişləri, montaj mərhələləri və efir hazırlığı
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Ümumi Layihə</div>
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Çəkilişdə</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#7dd3fc",
              marginTop: "4px",
            }}
          >
            {stats.filming}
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Montajda</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#d8b4fe",
              marginTop: "4px",
            }}
          >
            {stats.editing}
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Hazırdır</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#6ee7b7",
              marginTop: "4px",
            }}
          >
            {stats.ready}
          </div>
        </div>
      </div>

      {/* Yeni çəkiliş / layihə formu */}
      <form
        onSubmit={handleCreate}
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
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
          placeholder="Çəkiliş / Layihə adı *"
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
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Məkan / Ünvan"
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
          type="date"
          value={shootDate}
          onChange={(e) => setShootDate(e.target.value)}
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
          value={leadStaff}
          onChange={(e) => setLeadStaff(e.target.value)}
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
          value={streamFormat}
          onChange={(e) => setStreamFormat(e.target.value)}
          placeholder="Format / Yayım (SRT, 4K...)"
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
          <span>Əlavə et</span>
        </button>
      </form>

      {/* Axtarış və mərhələ filtri */}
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
            placeholder="Layihə adı, məkan, məsul şəxs və ya format üzrə axtar..."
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
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value)}
          style={{
            borderRadius: "9px",
            border: "1px solid rgba(148, 197, 255, 0.2)",
            backgroundColor: "#061124",
            color: "#f8fafc",
            padding: "7px 10px",
            fontSize: "12.5px",
          }}
        >
          <option value="ALL">Bütün mərhələlər</option>
          <option value="Planlaşdırılıb">Planlaşdırılıb</option>
          <option value="Çəkilişdə">Çəkilişdə</option>
          <option value="Montajda">Montajda</option>
          <option value="Hazırdır">Hazırdır</option>
        </select>
      </div>

      {/* Layihə siyahısı */}
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {filtered.map((proj) => (
          <div
            key={proj.id}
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
                  {proj.id} · {proj.shootDate}
                </span>
                <span
                  style={{
                    ...stageBadgeStyle(proj.stage),
                    fontSize: "11.5px",
                    fontWeight: 600,
                    padding: "2px 9px",
                    borderRadius: "999px",
                  }}
                >
                  {proj.stage}
                </span>
                <span style={{ fontSize: "12px", color: "#93c5fd" }}>
                  {proj.streamFormat}
                </span>
              </div>

              <div style={{ fontSize: "15px", fontWeight: 700, marginTop: "2px" }}>
                {proj.title}
              </div>

              <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                Məsul: <strong style={{ color: "#e2e8f0" }}>{proj.leadStaff}</strong> · Məkan: {proj.location}
              </div>

              <div style={{ fontSize: "12px", color: "#cbd5e1", marginTop: "2px" }}>
                {proj.note}
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              <button
                type="button"
                onClick={() => handleStageChange(proj.id, "Montajda")}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  padding: "6px 10px",
                  borderRadius: "8px",
                  border: "1px solid rgba(168, 85, 247, 0.35)",
                  backgroundColor: "rgba(168, 85, 247, 0.14)",
                  color: "#d8b4fe",
                  fontSize: "12px",
                  cursor: "pointer",
                }}
              >
                <Film size={14} />
                <span>Montajda</span>
              </button>

              <button
                type="button"
                onClick={() => handleStageChange(proj.id, "Hazırdır")}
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
                <span>Hazırdır</span>
              </button>

              <button
                type="button"
                onClick={() => handleDelete(proj.id)}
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
