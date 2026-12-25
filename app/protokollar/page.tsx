"use client";

import React, { useMemo, useState } from "react";
import {
  FileSpreadsheet,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  Trash2,
} from "lucide-react";
import { usePortalRole } from "@/components/PortalChrome";
import { STAFF_MEMBERS } from "../../components/Sidebar";

type ProtocolStatus = "Layihə" | "Təsdiqləndi" | "Arxiv";

interface ProtocolItem {
  id: string;
  title: string;
  meetingDate: string;
  chairperson: string;
  participants: string;
  decisions: string;
  status: ProtocolStatus;
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function protocolBadgeStyle(status: ProtocolStatus): React.CSSProperties {
  switch (status) {
    case "Təsdiqləndi":
      return {
        backgroundColor: "rgba(16, 185, 129, 0.16)",
        color: "#6ee7b7",
        border: "1px solid rgba(16, 185, 129, 0.35)",
      };
    case "Arxiv":
      return {
        backgroundColor: "rgba(148, 163, 184, 0.16)",
        color: "#cbd5e1",
        border: "1px solid rgba(148, 163, 184, 0.35)",
      };
    default:
      return {
        backgroundColor: "rgba(245, 158, 11, 0.16)",
        color: "#fcd34d",
        border: "1px solid rgba(245, 158, 11, 0.35)",
      };
  }
}

const INITIAL_PROTOCOLS: ProtocolItem[] = [
  {
    id: "PRT-101",
    title: "Həftəlik Efir, Yayım və Əməliyyat Koordinasiya İclası",
    meetingDate: todayIso(),
    chairperson: "Mətin Abışov",
    participants: "Mətin Abışov, Nigar Ələsgərova, Əməliyyat Koordinatoru",
    decisions:
      "Yayım axınlarının ehtiyat xətləri yoxlanıldı, günlük hesabat və tapşırıqların icra vaxtları təsdiqləndi.",
    status: "Təsdiqləndi",
  },
  {
    id: "PRT-102",
    title: "Layihə və Tərəfdaşlıq Materiallarının Planlaşdırılması",
    meetingDate: todayIso(),
    chairperson: "Nigar Ələsgərova",
    participants: "Nigar Ələsgərova, Mətin Abışov, Portal Əməkdaşı",
    decisions:
      "Çəkiliş və montaj təhvil mərhələləri üzrə məsuliyyətlər bölüşdürüldü, portal arxivi yeniləndi.",
    status: "Layihə",
  },
];

export default function ProtocolsPage() {
  const { selectedStaff } = usePortalRole();
  const [protocols, setProtocols] = useState<ProtocolItem[]>(INITIAL_PROTOCOLS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const [title, setTitle] = useState("");
  const [meetingDate, setMeetingDate] = useState(todayIso());
  const [chairperson, setChairperson] = useState(
    selectedStaff?.name || "Mətin Abışov"
  );
  const [participants, setParticipants] = useState(
    "Mətin Abışov, Nigar Ələsgərova"
  );
  const [decisions, setDecisions] = useState("");

  const stats = useMemo(() => {
    return {
      total: protocols.length,
      approved: protocols.filter((p) => p.status === "Təsdiqləndi").length,
      draft: protocols.filter((p) => p.status === "Layihə").length,
      archived: protocols.filter((p) => p.status === "Arxiv").length,
    };
  }, [protocols]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return protocols.filter((p) => {
      if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.id.toLowerCase().includes(q) ||
        p.title.toLowerCase().includes(q) ||
        p.chairperson.toLowerCase().includes(q) ||
        p.participants.toLowerCase().includes(q) ||
        p.decisions.toLowerCase().includes(q)
      );
    });
  }, [protocols, search, statusFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !decisions.trim()) return;

    setProtocols((prev) => [
      {
        id: `PRT-${Math.floor(200 + Math.random() * 799)}`,
        title: title.trim(),
        meetingDate: meetingDate || todayIso(),
        chairperson: chairperson || selectedStaff?.name || "Mətin Abışov",
        participants: participants.trim() || "Komanda üzvləri",
        decisions: decisions.trim(),
        status: "Layihə",
      },
      ...prev,
    ]);

    setTitle("");
    setDecisions("");
  };

  const handleStatusChange = (id: string, status: ProtocolStatus) => {
    setProtocols((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status } : p))
    );
  };

  const handleDelete = (id: string) => {
    setProtocols((prev) => prev.filter((p) => p.id !== id));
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
          <FileSpreadsheet size={19} color="#38bdf8" />
        </div>
        <div>
          <h1 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
            Protokollar
          </h1>
          <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#94a3b8" }}>
            BTV-SRS v3.0 · İclas protokolları, iştirakçılar və qəbul edilən qərarlar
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Ümumi Protokol</div>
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Layihə</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#fcd34d",
              marginTop: "4px",
            }}
          >
            {stats.draft}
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Arxiv</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#cbd5e1",
              marginTop: "4px",
            }}
          >
            {stats.archived}
          </div>
        </div>
      </div>

      {/* Yeni protokol formu */}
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
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="İclas / Protokol başlığı *"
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
            value={meetingDate}
            onChange={(e) => setMeetingDate(e.target.value)}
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
            value={chairperson}
            onChange={(e) => setChairperson(e.target.value)}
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
            value={participants}
            onChange={(e) => setParticipants(e.target.value)}
            placeholder="İştirakçılar"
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

        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
          <input
            type="text"
            value={decisions}
            onChange={(e) => setDecisions(e.target.value)}
            placeholder="Qəbul edilən qərarlar və tapşırıqlar *"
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
            <span>Protokol yarat</span>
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
            placeholder="Başlıq, sədr, iştirakçı və ya qərar üzrə axtar..."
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
          <option value="Layihə">Layihə</option>
          <option value="Təsdiqləndi">Təsdiqləndi</option>
          <option value="Arxiv">Arxiv</option>
        </select>
      </div>

      {/* Protokollar siyahısı */}
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {filtered.map((item) => (
          <div
            key={item.id}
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
                  {item.id} · {item.meetingDate}
                </span>
                <span
                  style={{
                    ...protocolBadgeStyle(item.status),
                    fontSize: "11.5px",
                    fontWeight: 600,
                    padding: "2px 9px",
                    borderRadius: "999px",
                  }}
                >
                  {item.status}
                </span>
              </div>

              <div style={{ fontSize: "15px", fontWeight: 700, marginTop: "2px" }}>
                {item.title}
              </div>

              <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                Sədr: <strong style={{ color: "#e2e8f0" }}>{item.chairperson}</strong> · İştirakçılar: {item.participants}
              </div>

              <div style={{ fontSize: "12.5px", color: "#cbd5e1", marginTop: "2px" }}>
                <strong>Qərarlar:</strong> {item.decisions}
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              <button
                type="button"
                onClick={() => handleStatusChange(item.id, "Təsdiqləndi")}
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
                onClick={() => handleStatusChange(item.id, "Layihə")}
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
                <span>Layihə</span>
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
        ))}
      </div>
    </div>
  );
}
