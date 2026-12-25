"use client";

import React, { useMemo, useState } from "react";
import {
  Radio,
  Plus,
  Search,
  CheckCircle2,
  Tv,
  Trash2,
} from "lucide-react";
import { usePortalRole } from "@/components/PortalChrome";
import { STAFF_MEMBERS } from "../../components/Sidebar";

type BroadcastStatus = "Planlaşdırılıb" | "Canlı Efirdə" | "Yayımlandı";
type StreamProtocol = "vMix / SRT" | "vMix / RTMP" | "SRT + RTMP Rezerv" | "Arxiv Yayım";

interface BroadcastSlotItem {
  id: string;
  programTitle: string;
  airDate: string;
  timeSlot: string;
  protocol: StreamProtocol;
  operatorName: string;
  targetPlatforms: string;
  status: BroadcastStatus;
  note: string;
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function broadcastBadgeStyle(status: BroadcastStatus): React.CSSProperties {
  switch (status) {
    case "Canlı Efirdə":
      return {
        backgroundColor: "rgba(239, 68, 68, 0.18)",
        color: "#fca5a5",
        border: "1px solid rgba(239, 68, 68, 0.45)",
      };
    case "Yayımlandı":
      return {
        backgroundColor: "rgba(16, 185, 129, 0.16)",
        color: "#6ee7b7",
        border: "1px solid rgba(16, 185, 129, 0.35)",
      };
    default:
      return {
        backgroundColor: "rgba(56, 189, 248, 0.16)",
        color: "#7dd3fc",
        border: "1px solid rgba(56, 189, 248, 0.35)",
      };
  }
}

const INITIAL_SLOTS: BroadcastSlotItem[] = [
  {
    id: "YAY-101",
    programTitle: "Biznes və İqtisadiyyat — Gündüz Buraxılışı",
    airDate: todayIso(),
    timeSlot: "12:00 - 13:00",
    protocol: "SRT + RTMP Rezerv",
    operatorName: STAFF_MEMBERS[0]?.name || "Mətin Abışov",
    targetPlatforms: "YouTube, Bulud TV, KATV, CityNet",
    status: "Canlı Efirdə",
    note: "Əsas SRT axını və ehtiyat RTMP kanal nəzarətdə saxlanılır.",
  },
  {
    id: "YAY-102",
    programTitle: "Aqro Biznes və Regionlar — Xüsusi İcmal",
    airDate: todayIso(),
    timeSlot: "17:30 - 18:15",
    protocol: "vMix / SRT",
    operatorName: STAFF_MEMBERS[1]?.name || "Nigar Ələsgərova",
    targetPlatforms: "YouTube, Megogo, yoda.az",
    status: "Planlaşdırılıb",
    note: "Pleylist ardıcıllığı, suflor mətni və qrafik titrlər hazırlanır.",
  },
];

export default function BroadcastSchedulePage() {
  const { selectedStaff } = usePortalRole();
  const [slots, setSlots] = useState<BroadcastSlotItem[]>(INITIAL_SLOTS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const [programTitle, setProgramTitle] = useState("");
  const [airDate, setAirDate] = useState(todayIso());
  const [timeSlot, setTimeSlot] = useState("14:00 - 14:45");
  const [protocol, setProtocol] = useState<StreamProtocol>("SRT + RTMP Rezerv");
  const [operatorName, setOperatorName] = useState(
    selectedStaff?.name || "Mətin Abışov"
  );
  const [targetPlatforms, setTargetPlatforms] = useState(
    "YouTube, Bulud TV, CityNet"
  );
  const [note, setNote] = useState("");

  const stats = useMemo(() => {
    return {
      total: slots.length,
      live: slots.filter((s) => s.status === "Canlı Efirdə").length,
      planned: slots.filter((s) => s.status === "Planlaşdırılıb").length,
      aired: slots.filter((s) => s.status === "Yayımlandı").length,
    };
  }, [slots]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return slots.filter((s) => {
      if (statusFilter !== "ALL" && s.status !== statusFilter) return false;
      if (!q) return true;
      return (
        s.id.toLowerCase().includes(q) ||
        s.programTitle.toLowerCase().includes(q) ||
        s.protocol.toLowerCase().includes(q) ||
        s.operatorName.toLowerCase().includes(q) ||
        s.targetPlatforms.toLowerCase().includes(q) ||
        s.note.toLowerCase().includes(q)
      );
    });
  }, [slots, search, statusFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!programTitle.trim()) return;

    setSlots((prev) => [
      {
        id: `YAY-${Math.floor(200 + Math.random() * 799)}`,
        programTitle: programTitle.trim(),
        airDate: airDate || todayIso(),
        timeSlot: timeSlot.trim() || "12:00 - 13:00",
        protocol,
        operatorName: operatorName || selectedStaff?.name || "Mətin Abışov",
        targetPlatforms: targetPlatforms.trim() || "YouTube",
        status: "Planlaşdırılıb",
        note: note.trim() || "Efir bloku cədvələ əlavə edildi.",
      },
      ...prev,
    ]);

    setProgramTitle("");
    setNote("");
  };

  const handleStatusChange = (id: string, status: BroadcastStatus) => {
    setSlots((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status } : s))
    );
  };

  const handleDelete = (id: string) => {
    setSlots((prev) => prev.filter((s) => s.id !== id));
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
          <Radio size={19} color="#38bdf8" />
        </div>
        <div>
          <h1 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
            Yayım Cədvəli
          </h1>
          <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#94a3b8" }}>
            BTV-SRS v3.0 · Efir saatları, vMix / SRT / RTMP axınları və platforma paylanması
          </p>
        </div>
      </div>

      {/* Statistika */}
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Ümumi Blok</div>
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Canlı Efirdə</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#fca5a5",
              marginTop: "4px",
            }}
          >
            {stats.live}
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Planlaşdırılıb</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#7dd3fc",
              marginTop: "4px",
            }}
          >
            {stats.planned}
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Yayımlandı</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#6ee7b7",
              marginTop: "4px",
            }}
          >
            {stats.aired}
          </div>
        </div>
      </div>

      {/* Yeni yayım bloku formu */}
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
          value={programTitle}
          onChange={(e) => setProgramTitle(e.target.value)}
          placeholder="Proqram / Yayım bloku adı *"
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
          value={airDate}
          onChange={(e) => setAirDate(e.target.value)}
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
          value={timeSlot}
          onChange={(e) => setTimeSlot(e.target.value)}
          placeholder="Saat intervalı (məs. 14:00 - 14:45)"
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
          value={protocol}
          onChange={(e) => setProtocol(e.target.value as StreamProtocol)}
          style={{
            borderRadius: "8px",
            border: "1px solid rgba(148, 197, 255, 0.2)",
            backgroundColor: "#040e20",
            color: "#ffffff",
            padding: "8px 10px",
            fontSize: "12.5px",
          }}
        >
          <option value="SRT + RTMP Rezerv">SRT + RTMP Rezerv</option>
          <option value="vMix / SRT">vMix / SRT</option>
          <option value="vMix / RTMP">vMix / RTMP</option>
          <option value="Arxiv Yayım">Arxiv Yayım</option>
        </select>

        <select
          value={operatorName}
          onChange={(e) => setOperatorName(e.target.value)}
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
          value={targetPlatforms}
          onChange={(e) => setTargetPlatforms(e.target.value)}
          placeholder="Platformalar (YouTube, Bulud TV...)"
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
          placeholder="Texniki / redaksiya qeydi"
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
            placeholder="Proqram, protokol, operator və ya platforma üzrə axtar..."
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
          <option value="Canlı Efirdə">Canlı Efirdə</option>
          <option value="Planlaşdırılıb">Planlaşdırılıb</option>
          <option value="Yayımlandı">Yayımlandı</option>
        </select>
      </div>

      {/* Yayım blokları siyahısı */}
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {filtered.map((slot) => (
          <div
            key={slot.id}
            style={{
              padding: "16px 18px",
              borderRadius: "12px",
              backgroundColor: "rgba(10, 25, 52, 0.88)",
              border:
                slot.status === "Canlı Efirdə"
                  ? "1px solid rgba(239, 68, 68, 0.5)"
                  : "1px solid rgba(148, 197, 255, 0.16)",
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
                  {slot.id} · {slot.airDate} · {slot.timeSlot}
                </span>
                <span
                  style={{
                    ...broadcastBadgeStyle(slot.status),
                    fontSize: "11.5px",
                    fontWeight: 600,
                    padding: "2px 9px",
                    borderRadius: "999px",
                  }}
                >
                  {slot.status}
                </span>
                <span style={{ fontSize: "12px", color: "#93c5fd", fontWeight: 600 }}>
                  {slot.protocol}
                </span>
              </div>

              <div style={{ fontSize: "15px", fontWeight: 700, marginTop: "2px" }}>
                {slot.programTitle}
              </div>

              <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                Operator: <strong style={{ color: "#e2e8f0" }}>{slot.operatorName}</strong> · Platformalar: {slot.targetPlatforms}
              </div>

              <div style={{ fontSize: "12px", color: "#cbd5e1", marginTop: "2px" }}>
                {slot.note}
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              <button
                type="button"
                onClick={() => handleStatusChange(slot.id, "Canlı Efirdə")}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  padding: "6px 10px",
                  borderRadius: "8px",
                  border: "1px solid rgba(239, 68, 68, 0.4)",
                  backgroundColor: "rgba(239, 68, 68, 0.14)",
                  color: "#fca5a5",
                  fontSize: "12px",
                  cursor: "pointer",
                }}
              >
                <Tv size={14} />
                <span>Canlı Efir</span>
              </button>

              <button
                type="button"
                onClick={() => handleStatusChange(slot.id, "Yayımlandı")}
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
                <span>Yayımlandı</span>
              </button>

              <button
                type="button"
                onClick={() => handleDelete(slot.id)}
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
