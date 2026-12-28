"use client";

import React, { useMemo, useState } from "react";
import {
  StickyNote,
  Plus,
  Search,
  Pin,
  Trash2,
} from "lucide-react";
import { usePortalRole } from "@/components/PortalChrome";
import { STAFF_MEMBERS } from "../../components/Sidebar";

type NoteTag = "Efir & Yayım" | "Şəbəkə & İT" | "Layihə & Çəkiliş" | "Xatırlatma";

interface NoteItem {
  id: string;
  title: string;
  content: string;
  tag: NoteTag;
  ownerName: string;
  updatedAt: string;
  pinned: boolean;
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

const INITIAL_NOTES: NoteItem[] = [
  {
    id: "QYD-101",
    title: "vMix və Yayım Axınları üzrə Yoxlama Qeydi",
    content:
      "Canlı yayım və rezerv axın keçidlərindən əvvəl audio səviyyələri, kadr sürəti və şəbəkə sabitliyini yoxla.",
    tag: "Efir & Yayım",
    ownerName: STAFF_MEMBERS[0]?.name || "Mətin Abışov",
    updatedAt: todayIso(),
    pinned: true,
  },
  {
    id: "QYD-102",
    title: "Çəkiliş və Reportaj Materiallarının Təhvil Qrafiki",
    content:
      "Sahə çəkilişlərindən sonra ilkin kadrlar və montaj qeydləri vaxtında redaksiya və yayım qovluğuna yerləşdirilməlidir.",
    tag: "Layihə & Çəkiliş",
    ownerName: STAFF_MEMBERS[1]?.name || "Nigar Ələsgərova",
    updatedAt: todayIso(),
    pinned: false,
  },
];

export default function NotesPage() {
  const { selectedStaff } = usePortalRole();
  const [notes, setNotes] = useState<NoteItem[]>(INITIAL_NOTES);
  const [search, setSearch] = useState("");
  const [tagFilter, setTagFilter] = useState<string>("ALL");

  const [title, setTitle] = useState("");
  const [tag, setTag] = useState<NoteTag>("Şəbəkə & İT");
  const [ownerName, setOwnerName] = useState(
    selectedStaff?.name || "Mətin Abışov"
  );
  const [content, setContent] = useState("");

  const stats = useMemo(() => {
    return {
      total: notes.length,
      pinned: notes.filter((n) => n.pinned).length,
      reminders: notes.filter((n) => n.tag === "Xatırlatma").length,
    };
  }, [notes]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = notes.filter((n) => {
      if (tagFilter !== "ALL" && n.tag !== tagFilter) return false;
      if (!q) return true;
      return (
        n.id.toLowerCase().includes(q) ||
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.tag.toLowerCase().includes(q) ||
        n.ownerName.toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) => Number(b.pinned) - Number(a.pinned));
  }, [notes, search, tagFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    setNotes((prev) => [
      {
        id: `QYD-${Math.floor(200 + Math.random() * 799)}`,
        title: title.trim(),
        content: content.trim(),
        tag,
        ownerName: ownerName || selectedStaff?.name || "Mətin Abışov",
        updatedAt: todayIso(),
        pinned: false,
      },
      ...prev,
    ]);

    setTitle("");
    setContent("");
  };

  const togglePin = (id: string) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n))
    );
  };

  const handleDelete = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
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
          <StickyNote size={19} color="#0369a1" />
        </div>
        <div>
          <h1 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
            Qeydlər
          </h1>
          <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#64748b" }}>
            BTV-SRS v3.0 · İş qeydləri, xatırlatmalar və bərkidilmiş vacib məlumatlar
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
          <div style={{ fontSize: "11.5px", color: "#64748b" }}>Ümumi Qeyd</div>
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
          <div style={{ fontSize: "11.5px", color: "#64748b" }}>Bərkidilmiş</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#047857",
              marginTop: "4px",
            }}
          >
            {stats.pinned}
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
          <div style={{ fontSize: "11.5px", color: "#64748b" }}>Xatırlatmalar</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#b45309",
              marginTop: "4px",
            }}
          >
            {stats.reminders}
          </div>
        </div>
      </div>

      {/* Yeni qeyd formu */}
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
            gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
            gap: "10px",
          }}
        >
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Qeydin başlığı *"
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
            value={tag}
            onChange={(e) => setTag(e.target.value as NoteTag)}
            style={{
              borderRadius: "8px",
              border: "1px solid #e2e8f0",
              backgroundColor: "#ffffff",
              color: "#001a4d",
              padding: "8px 10px",
              fontSize: "12.5px",
            }}
          >
            <option value="Şəbəkə & İT">Şəbəkə & İT</option>
            <option value="Efir & Yayım">Efir & Yayım</option>
            <option value="Layihə & Çəkiliş">Layihə & Çəkiliş</option>
            <option value="Xatırlatma">Xatırlatma</option>
          </select>

          <select
            value={ownerName}
            onChange={(e) => setOwnerName(e.target.value)}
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
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
          <input
            type="text"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Qeyd mətni *"
            style={{
              flex: "1 1 260px",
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
            <span>Qeyd saxla</span>
          </button>
        </div>
      </form>

      {/* Axtarış və etiket filtri */}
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
            placeholder="Başlıq, mətn, etiket və ya müəllif üzrə axtar..."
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
          value={tagFilter}
          onChange={(e) => setTagFilter(e.target.value)}
          style={{
            borderRadius: "9px",
            border: "1px solid #e2e8f0",
            backgroundColor: "#ffffff",
            color: "#001a4d",
            padding: "7px 10px",
            fontSize: "12.5px",
          }}
        >
          <option value="ALL">Bütün etiketlər</option>
          <option value="Şəbəkə & İT">Şəbəkə & İT</option>
          <option value="Efir & Yayım">Efir & Yayım</option>
          <option value="Layihə & Çəkiliş">Layihə & Çəkiliş</option>
          <option value="Xatırlatma">Xatırlatma</option>
        </select>
      </div>

      {/* Qeydlər siyahısı */}
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {filtered.map((note) => (
          <div
            key={note.id}
            style={{
              padding: "16px 18px",
              borderRadius: "12px",
              backgroundColor: "#ffffff",
              border: note.pinned
                ? "1px solid rgba(56, 189, 248, 0.45)"
                : "1px solid #e2e8f0",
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
                  {note.id} · {note.tag}
                </span>
                {note.pinned && (
                  <span
                    style={{
                      fontSize: "11px",
                      fontWeight: 600,
                      color: "#047857",
                      backgroundColor: "rgba(16, 185, 129, 0.14)",
                      border: "1px solid rgba(16, 185, 129, 0.35)",
                      padding: "2px 8px",
                      borderRadius: "999px",
                    }}
                  >
                    Bərkidilib
                  </span>
                )}
                <span style={{ fontSize: "12px", color: "#64748b" }}>
                  {note.updatedAt}
                </span>
              </div>

              <div style={{ fontSize: "15px", fontWeight: 700, marginTop: "2px" }}>
                {note.title}
              </div>

              <div style={{ fontSize: "12.5px", color: "#334155", marginTop: "2px" }}>
                {note.content}
              </div>

              <div style={{ fontSize: "11.5px", color: "#64748b", marginTop: "2px" }}>
                Müəllif: {note.ownerName}
              </div>
            </div>

            <div style={{ display: "flex", gap: "8px" }}>
              <button
                type="button"
                onClick={() => togglePin(note.id)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  padding: "6px 10px",
                  borderRadius: "8px",
                  border: "1px solid rgba(56, 189, 248, 0.35)",
                  backgroundColor: "rgba(56, 189, 248, 0.14)",
                  color: "#0369a1",
                  fontSize: "12px",
                  cursor: "pointer",
                }}
              >
                <Pin size={13} />
                <span>{note.pinned ? "Ayır" : "Bərkit"}</span>
              </button>

              <button
                type="button"
                onClick={() => handleDelete(note.id)}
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
