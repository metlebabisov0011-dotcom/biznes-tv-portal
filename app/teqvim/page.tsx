"use client";

import React, { useMemo, useState } from "react";
import {
  Calendar,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  Trash2,
} from "lucide-react";
import { usePortalRole } from "@/components/PortalChrome";
import { STAFF_MEMBERS } from "../../components/Sidebar";

type EventCategory = "Efir & Yayım" | "Çəkiliş" | "İclas" | "Tədbir / Forum";
type EventStatus = "Planlaşdırılıb" | "Davam edir" | "Tamamlandı";

interface CalendarEventItem {
  id: string;
  title: string;
  eventDate: string;
  startTime: string;
  category: EventCategory;
  ownerName: string;
  location: string;
  status: EventStatus;
  note: string;
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function eventBadgeStyle(status: EventStatus): React.CSSProperties {
  switch (status) {
    case "Tamamlandı":
      return {
        backgroundColor: "rgba(16, 185, 129, 0.16)",
        color: "#6ee7b7",
        border: "1px solid rgba(16, 185, 129, 0.35)",
      };
    case "Davam edir":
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

const INITIAL_EVENTS: CalendarEventItem[] = [
  {
    id: "TQV-101",
    title: "Canlı Yayım Axınlarının Texniki Yoxlanışı və Rezerv Testi",
    eventDate: todayIso(),
    startTime: "10:30",
    category: "Efir & Yayım",
    ownerName: STAFF_MEMBERS[0]?.name || "Mətin Abışov",
    location: "BİZNES TV Studiya / Aparat",
    status: "Davam edir",
    note: "vMix, SRT və RTMP axınlarının sabitliyi nəzarətdə saxlanılır.",
  },
  {
    id: "TQV-102",
    title: "Layihə və Reportaj Planlaması üzrə İşçi Görüş",
    eventDate: todayIso(),
    startTime: "15:00",
    category: "İclas",
    ownerName: STAFF_MEMBERS[1]?.name || "Nigar Ələsgərova",
    location: "Redaksiya / Ofis",
    status: "Planlaşdırılıb",
    note: "Yaxın günlərin çəkiliş qrafiki və tərəfdaş materialları dəqiqləşdirilir.",
  },
];

export default function CalendarPage() {
  const { selectedStaff } = usePortalRole();
  const [events, setEvents] = useState<CalendarEventItem[]>(INITIAL_EVENTS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const [title, setTitle] = useState("");
  const [eventDate, setEventDate] = useState(todayIso());
  const [startTime, setStartTime] = useState("11:00");
  const [category, setCategory] = useState<EventCategory>("Efir & Yayım");
  const [ownerName, setOwnerName] = useState(
    selectedStaff?.name || "Mətin Abışov"
  );
  const [location, setLocation] = useState("BİZNES TV Ofis");
  const [note, setNote] = useState("");

  const stats = useMemo(() => {
    return {
      total: events.length,
      planned: events.filter((e) => e.status === "Planlaşdırılıb").length,
      active: events.filter((e) => e.status === "Davam edir").length,
      done: events.filter((e) => e.status === "Tamamlandı").length,
    };
  }, [events]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((e) => {
      if (statusFilter !== "ALL" && e.status !== statusFilter) return false;
      if (!q) return true;
      return (
        e.id.toLowerCase().includes(q) ||
        e.title.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q) ||
        e.ownerName.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q) ||
        e.note.toLowerCase().includes(q)
      );
    });
  }, [events, search, statusFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setEvents((prev) => [
      {
        id: `TQV-${Math.floor(200 + Math.random() * 799)}`,
        title: title.trim(),
        eventDate: eventDate || todayIso(),
        startTime: startTime || "10:00",
        category,
        ownerName: ownerName || selectedStaff?.name || "Mətin Abışov",
        location: location.trim() || "Ofis",
        status: "Planlaşdırılıb",
        note: note.trim() || "Təqvim hadisəsi əlavə edildi.",
      },
      ...prev,
    ]);

    setTitle("");
    setNote("");
  };

  const handleStatusChange = (id: string, status: EventStatus) => {
    setEvents((prev) =>
      prev.map((e) => (e.id === id ? { ...e, status } : e))
    );
  };

  const handleDelete = (id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id));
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
          <Calendar size={19} color="#38bdf8" />
        </div>
        <div>
          <h1 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
            Təqvim
          </h1>
          <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#94a3b8" }}>
            BTV-SRS v3.0 · Görüşlər, yayım planları, çəkiliş və tədbir cədvəli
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Ümumi Hadisə</div>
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Planlaşdırılıb</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#fcd34d",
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Davam Edir</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#7dd3fc",
              marginTop: "4px",
            }}
          >
            {stats.active}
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Tamamlandı</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#6ee7b7",
              marginTop: "4px",
            }}
          >
            {stats.done}
          </div>
        </div>
      </div>

      {/* Yeni hadisə formu */}
      <form
        onSubmit={handleCreate}
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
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
          placeholder="Hadisə / Plan adı *"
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
          value={eventDate}
          onChange={(e) => setEventDate(e.target.value)}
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
          type="time"
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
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
          onChange={(e) => setCategory(e.target.value as EventCategory)}
          style={{
            borderRadius: "8px",
            border: "1px solid rgba(148, 197, 255, 0.2)",
            backgroundColor: "#040e20",
            color: "#ffffff",
            padding: "8px 10px",
            fontSize: "12.5px",
          }}
        >
          <option value="Efir & Yayım">Efir & Yayım</option>
          <option value="Çəkiliş">Çəkiliş</option>
          <option value="İclas">İclas</option>
          <option value="Tədbir / Forum">Tədbir / Forum</option>
        </select>

        <select
          value={ownerName}
          onChange={(e) => setOwnerName(e.target.value)}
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
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Məkan"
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
          placeholder="Qeyd"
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
            placeholder="Hadisə adı, kateqoriya, məsul şəxs və ya məkan üzrə axtar..."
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
          <option value="Planlaşdırılıb">Planlaşdırılıb</option>
          <option value="Davam edir">Davam edir</option>
          <option value="Tamamlandı">Tamamlandı</option>
        </select>
      </div>

      {/* Hadisələr siyahısı */}
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {filtered.map((ev) => (
          <div
            key={ev.id}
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
                  {ev.id} · {ev.eventDate} · {ev.startTime}
                </span>
                <span
                  style={{
                    ...eventBadgeStyle(ev.status),
                    fontSize: "11.5px",
                    fontWeight: 600,
                    padding: "2px 9px",
                    borderRadius: "999px",
                  }}
                >
                  {ev.status}
                </span>
                <span style={{ fontSize: "12px", color: "#93c5fd" }}>
                  {ev.category}
                </span>
              </div>

              <div style={{ fontSize: "15px", fontWeight: 700, marginTop: "2px" }}>
                {ev.title}
              </div>

              <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                Məsul: <strong style={{ color: "#e2e8f0" }}>{ev.ownerName}</strong> · Məkan: {ev.location}
              </div>

              <div style={{ fontSize: "12px", color: "#cbd5e1", marginTop: "2px" }}>
                {ev.note}
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              <button
                type="button"
                onClick={() => handleStatusChange(ev.id, "Davam edir")}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  padding: "6px 10px",
                  borderRadius: "8px",
                  border: "1px solid rgba(56, 189, 248, 0.35)",
                  backgroundColor: "rgba(56, 189, 248, 0.14)",
                  color: "#7dd3fc",
                  fontSize: "12px",
                  cursor: "pointer",
                }}
              >
                <Clock size={14} />
                <span>Davam edir</span>
              </button>

              <button
                type="button"
                onClick={() => handleStatusChange(ev.id, "Tamamlandı")}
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
                <span>Tamamla</span>
              </button>

              <button
                type="button"
                onClick={() => handleDelete(ev.id)}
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
