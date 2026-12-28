"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  MessageSquarePlus,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  Trash2,
  RotateCcw,
} from "lucide-react";
import { usePortalRole } from "@/components/PortalChrome";
import { STAFF_MEMBERS } from "../../components/Sidebar";

type FeedbackType = "Təklif" | "Rəy" | "Təkmilləşdirmə";
type FeedbackStatus = "Yeni" | "Baxılır" | "Qəbul edildi";

interface FeedbackItem {
  id: string;
  title: string;
  feedbackType: FeedbackType;
  authorName: string;
  createdAt: string;
  description: string;
  status: FeedbackStatus;
}

const STORAGE_KEY = "btv_portal_feedback_v1";

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function statusBadgeStyle(status: FeedbackStatus): React.CSSProperties {
  switch (status) {
    case "Qəbul edildi":
      return {
        backgroundColor: "rgba(16, 185, 129, 0.16)",
        color: "#6ee7b7",
        border: "1px solid rgba(16, 185, 129, 0.35)",
      };
    case "Baxılır":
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

const INITIAL_FEEDBACK: FeedbackItem[] = [
  {
    id: "RYT-101",
    title: "Yayım cədvəli və çəkiliş bloklarının sürətli sinxronlaşdırılması",
    feedbackType: "Təkmilləşdirmə",
    authorName: "Mətin Abışov",
    createdAt: todayIso(),
    description:
      "Çəkiliş mərhələsi 'Hazırdır' olduqda efir planında uyğun blokun asanlıqla işarələnməsi iş axınını sürətləndirər.",
    status: "Baxılır",
  },
  {
    id: "RYT-102",
    title: "Gündəlik hesabatlarda sahə çəkilişi qeydlərinin ayrılması",
    feedbackType: "Təklif",
    authorName: "Nigar Ələsgərova",
    createdAt: todayIso(),
    description:
      "Reportaj və tərəfdaş materialları üzrə yekun qeydlərin ayrı seçilməsi həftəlik icmalları daha aydın edir.",
    status: "Qəbul edildi",
  },
];

export default function FeedbackProposalsPage() {
  const { selectedStaff } = usePortalRole();
  const [items, setItems] = useState<FeedbackItem[]>(INITIAL_FEEDBACK);
  const [hydrated, setHydrated] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const [title, setTitle] = useState("");
  const [feedbackType, setFeedbackType] = useState<FeedbackType>("Təklif");
  const [authorName, setAuthorName] = useState("Mətin Abışov");
  const [description, setDescription] = useState("");

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as FeedbackItem[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setItems(parsed);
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
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items, hydrated]);

  useEffect(() => {
    if (selectedStaff?.name) {
      setAuthorName(selectedStaff.name);
    }
  }, [selectedStaff?.name]);

  const stats = useMemo(() => {
    return {
      total: items.length,
      newCount: items.filter((i) => i.status === "Yeni").length,
      reviewCount: items.filter((i) => i.status === "Baxılır").length,
      acceptedCount: items.filter((i) => i.status === "Qəbul edildi").length,
    };
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((i) => {
      if (statusFilter !== "ALL" && i.status !== statusFilter) return false;
      if (!q) return true;
      return (
        i.id.toLowerCase().includes(q) ||
        i.title.toLowerCase().includes(q) ||
        i.feedbackType.toLowerCase().includes(q) ||
        i.authorName.toLowerCase().includes(q) ||
        i.description.toLowerCase().includes(q)
      );
    });
  }, [items, search, statusFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    const nextId = `RYT-${Date.now().toString().slice(-4)}`;
    setItems((prev) => [
      {
        id: nextId,
        title: title.trim(),
        feedbackType,
        authorName: authorName || selectedStaff?.name || "Mətin Abışov",
        createdAt: todayIso(),
        description: description.trim(),
        status: "Yeni",
      },
      ...prev,
    ]);

    setTitle("");
    setDescription("");
  };

  const handleStatusChange = (id: string, status: FeedbackStatus) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, status } : i))
    );
  };

  const handleDelete = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleResetDemo = () => {
    setItems(INITIAL_FEEDBACK);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_FEEDBACK));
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
            <MessageSquarePlus size={19} color="#38bdf8" />
          </div>
          <div style={{ minWidth: 0 }}>
            <h1 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
              Rəy və Təkliflər
            </h1>
            <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#94a3b8" }}>
              BTV-SRS v3.0 · Komanda təklifləri, iş axını rəyləri və təkmilləşdirmə qeydləri
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleResetDemo}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            padding: "7px 11px",
            borderRadius: "8px",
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

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(145px, 1fr))",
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Ümumi Qeyd</div>
          <div style={{ fontSize: "22px", fontWeight: 700, color: "#38bdf8", marginTop: "4px" }}>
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Yeni</div>
          <div style={{ fontSize: "22px", fontWeight: 700, color: "#fcd34d", marginTop: "4px" }}>
            {stats.newCount}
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Baxılır</div>
          <div style={{ fontSize: "22px", fontWeight: 700, color: "#7dd3fc", marginTop: "4px" }}>
            {stats.reviewCount}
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Qəbul Edildi</div>
          <div style={{ fontSize: "22px", fontWeight: 700, color: "#6ee7b7", marginTop: "4px" }}>
            {stats.acceptedCount}
          </div>
        </div>
      </div>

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
            placeholder="Rəy və ya təklifin başlığı *"
            required
            style={{
              borderRadius: "8px",
              border: "1px solid rgba(148, 197, 255, 0.2)",
              backgroundColor: "#040e20",
              color: "#ffffff",
              padding: "8px 10px",
              fontSize: "12.5px",
              minWidth: 0,
            }}
          />

          <select
            value={feedbackType}
            onChange={(e) => setFeedbackType(e.target.value as FeedbackType)}
            style={{
              borderRadius: "8px",
              border: "1px solid rgba(148, 197, 255, 0.2)",
              backgroundColor: "#040e20",
              color: "#ffffff",
              padding: "8px 10px",
              fontSize: "12.5px",
              minWidth: 0,
            }}
          >
            <option value="Təklif">Təklif</option>
            <option value="Rəy">Rəy</option>
            <option value="Təkmilləşdirmə">Təkmilləşdirmə</option>
          </select>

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
              minWidth: 0,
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
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ətraflı izahat və ya təklif mətni *"
            required
            style={{
              flex: "1 1 260px",
              borderRadius: "8px",
              border: "1px solid rgba(148, 197, 255, 0.2)",
              backgroundColor: "#040e20",
              color: "#ffffff",
              padding: "8px 10px",
              fontSize: "12.5px",
              minWidth: 0,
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
            <span>Göndər</span>
          </button>
        </div>
      </form>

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
            minWidth: 0,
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
            placeholder="Başlıq, növ, müəllif və ya mətn üzrə axtar..."
            style={{
              width: "100%",
              background: "transparent",
              border: "none",
              color: "#ffffff",
              fontSize: "12.5px",
              outline: "none",
              minWidth: 0,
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
          <option value="Yeni">Yeni</option>
          <option value="Baxılır">Baxılır</option>
          <option value="Qəbul edildi">Qəbul edildi</option>
        </select>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {filtered.length === 0 ? (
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
            Filtrə uyğun rəy və ya təklif tapılmadı.
          </div>
        ) : (
          filtered.map((item) => (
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
              <div style={{ display: "flex", flexDirection: "column", gap: "4px", minWidth: 0, flex: "1 1 320px" }}>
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
                    {item.id} · {item.feedbackType}
                  </span>
                  <span
                    style={{
                      ...statusBadgeStyle(item.status),
                      fontSize: "11.5px",
                      fontWeight: 600,
                      padding: "2px 9px",
                      borderRadius: "999px",
                    }}
                  >
                    {item.status}
                  </span>
                  <span style={{ fontSize: "12px", color: "#94a3b8" }}>
                    {item.createdAt}
                  </span>
                </div>

                <div style={{ fontSize: "15px", fontWeight: 700, marginTop: "2px", wordBreak: "break-word" }}>
                  {item.title}
                </div>

                <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                  Müəllif: <strong style={{ color: "#e2e8f0" }}>{item.authorName}</strong>
                </div>

                <div style={{ fontSize: "12.5px", color: "#cbd5e1", marginTop: "2px", wordBreak: "break-word" }}>
                  {item.description}
                </div>
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                <button
                  type="button"
                  onClick={() => handleStatusChange(item.id, "Baxılır")}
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
                  <span>Baxılır</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleStatusChange(item.id, "Qəbul edildi")}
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
                  <span>Qəbul et</span>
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
          ))
        )}
      </div>
    </div>
  );
}
