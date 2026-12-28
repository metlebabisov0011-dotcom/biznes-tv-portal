"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CheckSquare,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  Trash2,
  RotateCcw,
} from "lucide-react";
import { usePortalRole } from "@/components/PortalChrome";
import { STAFF_MEMBERS } from "../../components/Sidebar";

type TaskStatus = "Gözləmədə" | "İcrada" | "Tamamlandı";
type TaskPriority = "Yüksək" | "Orta" | "Aşağı";

interface TaskItem {
  id: string;
  title: string;
  assignee: string;
  department: string;
  dueDate: string;
  priority: TaskPriority;
  status: TaskStatus;
  note: string;
}

const STORAGE_KEY = "btv_portal_tasks_v1";

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function statusBadgeStyle(status: TaskStatus): React.CSSProperties {
  switch (status) {
    case "Tamamlandı":
      return {
        backgroundColor: "rgba(16, 185, 129, 0.16)",
        color: "#6ee7b7",
        border: "1px solid rgba(16, 185, 129, 0.35)",
      };
    case "İcrada":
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

const INITIAL_TASKS: TaskItem[] = [
  {
    id: "TSK-101",
    title: "vMix yayım axınlarının və SRT/RTMP keçidlərinin yoxlanması",
    assignee: "Mətin Abışov",
    department: "İT və Yayım Texnologiyaları",
    dueDate: todayIso(),
    priority: "Yüksək",
    status: "İcrada",
    note: "Canlı efir və rezerv kanalların gecikmə səviyyəsi nəzarətdə saxlanılır.",
  },
  {
    id: "TSK-102",
    title: "Aqro Biznes və iqtisadi materialların redaksiya təsdiqi",
    assignee: "Nigar Ələsgərova",
    department: "İstehsal və Redaksiya",
    dueDate: todayIso(),
    priority: "Orta",
    status: "Gözləmədə",
    note: "Günlük buraxılış üçün reportaj və müsahibə siyahısı dəqiqləşdirilir.",
  },
];

export default function TasksPage() {
  const { selectedStaff } = usePortalRole();
  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS);
  const [hydrated, setHydrated] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const [title, setTitle] = useState("");
  const [assignee, setAssignee] = useState("Mətin Abışov");
  const [department, setDepartment] = useState("İT və Yayım Texnologiyaları");
  const [dueDate, setDueDate] = useState(todayIso());
  const [priority, setPriority] = useState<TaskPriority>("Yüksək");
  const [note, setNote] = useState("");

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as TaskItem[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setTasks(parsed);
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
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Quota və ya privacy rejimi
    }
  }, [tasks, hydrated]);

  useEffect(() => {
    if (selectedStaff?.name) {
      setAssignee(selectedStaff.name);
    }
  }, [selectedStaff?.name]);

  const stats = useMemo(() => {
    return {
      total: tasks.length,
      inProgress: tasks.filter((t) => t.status === "İcrada").length,
      completed: tasks.filter((t) => t.status === "Tamamlandı").length,
      pending: tasks.filter((t) => t.status === "Gözləmədə").length,
    };
  }, [tasks]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((t) => {
      if (statusFilter !== "ALL" && t.status !== statusFilter) return false;
      if (!q) return true;
      return (
        t.id.toLowerCase().includes(q) ||
        t.title.toLowerCase().includes(q) ||
        t.assignee.toLowerCase().includes(q) ||
        t.department.toLowerCase().includes(q) ||
        t.note.toLowerCase().includes(q)
      );
    });
  }, [tasks, search, statusFilter]);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const nextId = `TSK-${Date.now().toString().slice(-4)}`;
    setTasks((prev) => [
      {
        id: nextId,
        title: title.trim(),
        assignee: assignee || selectedStaff?.name || "Mətin Abışov",
        department: department.trim() || "Ümumi",
        dueDate: dueDate || todayIso(),
        priority,
        status: "Gözləmədə",
        note: note.trim() || "Əlavə qeyd daxil edilməyib.",
      },
      ...prev,
    ]);

    setTitle("");
    setNote("");
  };

  const handleStatusChange = (id: string, status: TaskStatus) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  };

  const handleDelete = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const handleResetDemo = () => {
    setTasks(INITIAL_TASKS);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_TASKS));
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
            <CheckSquare size={19} color="#38bdf8" />
          </div>
          <div style={{ minWidth: 0 }}>
            <h1 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
              Tapşırıqlarım
            </h1>
            <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#94a3b8" }}>
              BTV-SRS v3.0 · Gündəlik tapşırıqlar, icra mərhələləri və prioritetlər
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Ümumi Tapşırıq</div>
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>İcrada</div>
          <div style={{ fontSize: "22px", fontWeight: 700, color: "#7dd3fc", marginTop: "4px" }}>
            {stats.inProgress}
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
          <div style={{ fontSize: "22px", fontWeight: 700, color: "#6ee7b7", marginTop: "4px" }}>
            {stats.completed}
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Gözləmədə</div>
          <div style={{ fontSize: "22px", fontWeight: 700, color: "#fcd34d", marginTop: "4px" }}>
            {stats.pending}
          </div>
        </div>
      </div>

      <form
        onSubmit={handleAddTask}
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
          placeholder="Tapşırığın adı *"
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
          value={assignee}
          onChange={(e) => setAssignee(e.target.value)}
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

        <input
          type="text"
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          placeholder="Şöbə"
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

        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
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
          value={priority}
          onChange={(e) => setPriority(e.target.value as TaskPriority)}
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
          <option value="Yüksək">Yüksək prioritet</option>
          <option value="Orta">Orta prioritet</option>
          <option value="Aşağı">Aşağı prioritet</option>
        </select>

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
            placeholder="Tapşırıq, icraçı, şöbə və ya qeyd üzrə axtar..."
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
          <option value="Gözləmədə">Gözləmədə</option>
          <option value="İcrada">İcrada</option>
          <option value="Tamamlandı">Tamamlandı</option>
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
            Filtrə uyğun tapşırıq tapılmadı.
          </div>
        ) : (
          filtered.map((task) => (
            <div
              key={task.id}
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
                    {task.id} · {task.priority}
                  </span>
                  <span
                    style={{
                      ...statusBadgeStyle(task.status),
                      fontSize: "11.5px",
                      fontWeight: 600,
                      padding: "2px 9px",
                      borderRadius: "999px",
                    }}
                  >
                    {task.status}
                  </span>
                  <span style={{ fontSize: "12px", color: "#94a3b8" }}>
                    Son tarix: {task.dueDate}
                  </span>
                </div>

                <div style={{ fontSize: "15px", fontWeight: 700, marginTop: "2px", wordBreak: "break-word" }}>
                  {task.title}
                </div>

                <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                  İcraçı: <strong style={{ color: "#e2e8f0" }}>{task.assignee}</strong> · {task.department}
                </div>

                <div style={{ fontSize: "12px", color: "#cbd5e1", marginTop: "2px" }}>
                  {task.note}
                </div>
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                <button
                  type="button"
                  onClick={() => handleStatusChange(task.id, "İcrada")}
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
                  <span>İcrada</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleStatusChange(task.id, "Tamamlandı")}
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
                  onClick={() => handleDelete(task.id)}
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
