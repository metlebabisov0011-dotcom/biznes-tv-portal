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
  Pencil,
  History,
  X,
} from "lucide-react";
import { usePortalRole } from "@/components/PortalChrome";
import { STAFF_MEMBERS } from "../../components/Sidebar";
import { ROLE_CAPABILITIES, DEPARTMENTS } from "@/lib/permissions";

type TaskStatus = "Gözləmədə" | "İcrada" | "Tamamlandı";
type TaskPriority = "Yüksək" | "Orta" | "Aşağı";

interface TaskEditLogEntry {
  by: string;
  byRole: string;
  at: string;
  change: string;
}

interface TaskItem {
  id: string;
  title: string;
  assignee: string;
  department: string;
  dueDate: string;
  priority: TaskPriority;
  status: TaskStatus;
  note: string;
  createdAt: string;
  createdBy: string;
  editLog: TaskEditLogEntry[];
}

function nowStamp() {
  return new Date().toLocaleString("az-AZ", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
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
        color: "#047857",
        border: "1px solid rgba(16, 185, 129, 0.35)",
      };
    case "İcrada":
      return {
        backgroundColor: "rgba(56, 189, 248, 0.16)",
        color: "#0369a1",
        border: "1px solid rgba(56, 189, 248, 0.35)",
      };
    default:
      return {
        backgroundColor: "rgba(245, 158, 11, 0.16)",
        color: "#b45309",
        border: "1px solid rgba(245, 158, 11, 0.35)",
      };
  }
}

const INITIAL_TASKS: TaskItem[] = [
  {
    id: "TSK-101",
    title: "vMix yayım axınlarının və SRT/RTMP keçidlərinin yoxlanması",
    assignee: "Mətin Abışov",
    department: "İT",
    dueDate: todayIso(),
    priority: "Yüksək",
    status: "İcrada",
    note: "Canlı efir və rezerv kanalların gecikmə səviyyəsi nəzarətdə saxlanılır.",
    createdAt: nowStamp(),
    createdBy: "Mətin Abışov",
    editLog: [],
  },
  {
    id: "TSK-102",
    title: "Aqro Biznes və iqtisadi materialların redaksiya təsdiqi",
    assignee: "Nigar Ələsgərova",
    department: "Redaksiya",
    dueDate: todayIso(),
    priority: "Orta",
    status: "Gözləmədə",
    note: "Günlük buraxılış üçün reportaj və müsahibə siyahısı dəqiqləşdirilir.",
    createdAt: nowStamp(),
    createdBy: "Nigar Ələsgərova",
    editLog: [],
  },
];

export default function TasksPage() {
  const { role, selectedStaff, userName } = usePortalRole();
  const canEditTasks = ROLE_CAPABILITIES[role]?.canAssignTasks ?? false;
  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS);
  const [hydrated, setHydrated] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [historyTask, setHistoryTask] = useState<TaskItem | null>(null);

  const [title, setTitle] = useState("");
  const [assignee, setAssignee] = useState("Mətin Abışov");
  const [department, setDepartment] = useState<string>(DEPARTMENTS[0]);
  const [dueDate, setDueDate] = useState(todayIso());
  const [priority, setPriority] = useState<TaskPriority>("Yüksək");
  const [note, setNote] = useState("");

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<TaskItem>[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Köhnə yadda saxlanmış tapşırıqlarda yeni sahələr (yaradılma tarixi,
          // müəllif, redaktə tarixçəsi) olmaya bilər — onları burada tamamlayırıq.
          setTasks(
            parsed.map((t) => ({
              id: t.id || `TSK-${Date.now()}`,
              title: t.title || "",
              assignee: t.assignee || "Mətin Abışov",
              department: t.department || DEPARTMENTS[0],
              dueDate: t.dueDate || todayIso(),
              priority: t.priority || "Orta",
              status: t.status || "Gözləmədə",
              note: t.note || "",
              createdAt: t.createdAt || nowStamp(),
              createdBy: t.createdBy || "Naməlum",
              editLog: Array.isArray(t.editLog) ? t.editLog : [],
            }))
          );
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
    const creator = userName || selectedStaff?.name || "Naməlum";
    setTasks((prev) => [
      {
        id: nextId,
        title: title.trim(),
        assignee: assignee || selectedStaff?.name || "Mətin Abışov",
        department: department || DEPARTMENTS[0],
        dueDate: dueDate || todayIso(),
        priority,
        status: "Gözləmədə",
        note: note.trim() || "Əlavə qeyd daxil edilməyib.",
        createdAt: nowStamp(),
        createdBy: creator,
        editLog: [],
      },
      ...prev,
    ]);

    setTitle("");
    setNote("");
  };

  // Statusu yalnız icraçının özü və ya tam səlahiyyətli rollar dəyişə bilər —
  // bu, sadə icra qeydidir, redaktə sayılmır və tarixçəyə yazılmır.
  const handleStatusChange = (id: string, status: TaskStatus) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  };

  const handleDelete = (id: string) => {
    if (!canEditTasks) return;
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  function logChange(task: TaskItem, before: TaskItem, after: TaskItem): TaskEditLogEntry[] {
    const changed: string[] = [];
    if (before.title !== after.title) changed.push(`ad: "${before.title}" → "${after.title}"`);
    if (before.assignee !== after.assignee) changed.push(`icraçı: ${before.assignee} → ${after.assignee}`);
    if (before.department !== after.department) changed.push(`şöbə: ${before.department} → ${after.department}`);
    if (before.dueDate !== after.dueDate) changed.push(`son tarix: ${before.dueDate} → ${after.dueDate}`);
    if (before.priority !== after.priority) changed.push(`prioritet: ${before.priority} → ${after.priority}`);
    if (before.note !== after.note) changed.push(`qeyd dəyişdirildi`);
    if (changed.length === 0) return task.editLog;
    return [
      {
        by: userName || selectedStaff?.name || "Naməlum",
        byRole: role,
        at: nowStamp(),
        change: changed.join("; "),
      },
      ...task.editLog,
    ];
  }

  const handleSaveEdit = (updated: TaskItem) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === updated.id ? { ...updated, editLog: logChange(t, t, updated) } : t))
    );
    setEditingTask(null);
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
          backgroundColor: "#ffffff",
          border: "1px solid #e2e8f0",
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
            <CheckSquare size={19} color="#0369a1" />
          </div>
          <div style={{ minWidth: 0 }}>
            <h1 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
              Tapşırıqlarım
            </h1>
            <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#64748b" }}>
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
            border: "1px solid #e2e8f0",
            backgroundColor: "#ffffff",
            color: "#334155",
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
            backgroundColor: "#ffffff",
            border: "1px solid #e2e8f0",
          }}
        >
          <div style={{ fontSize: "11.5px", color: "#64748b" }}>Ümumi Tapşırıq</div>
          <div style={{ fontSize: "22px", fontWeight: 700, color: "#0369a1", marginTop: "4px" }}>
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
          <div style={{ fontSize: "11.5px", color: "#64748b" }}>İcrada</div>
          <div style={{ fontSize: "22px", fontWeight: 700, color: "#0369a1", marginTop: "4px" }}>
            {stats.inProgress}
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
          <div style={{ fontSize: "11.5px", color: "#64748b" }}>Tamamlandı</div>
          <div style={{ fontSize: "22px", fontWeight: 700, color: "#047857", marginTop: "4px" }}>
            {stats.completed}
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
          <div style={{ fontSize: "11.5px", color: "#64748b" }}>Gözləmədə</div>
          <div style={{ fontSize: "22px", fontWeight: 700, color: "#b45309", marginTop: "4px" }}>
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
          backgroundColor: "#ffffff",
          border: "1px solid #e2e8f0",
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
            border: "1px solid #e2e8f0",
            backgroundColor: "#ffffff",
            color: "#001a4d",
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
            border: "1px solid #e2e8f0",
            backgroundColor: "#ffffff",
            color: "#001a4d",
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

        <select
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          style={{
            borderRadius: "8px",
            border: "1px solid #e2e8f0",
            backgroundColor: "#ffffff",
            color: "#001a4d",
            padding: "8px 10px",
            fontSize: "12.5px",
            minWidth: 0,
          }}
        >
          {DEPARTMENTS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          style={{
            borderRadius: "8px",
            border: "1px solid #e2e8f0",
            backgroundColor: "#ffffff",
            color: "#001a4d",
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
            border: "1px solid #e2e8f0",
            backgroundColor: "#ffffff",
            color: "#001a4d",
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
            border: "1px solid #e2e8f0",
            backgroundColor: "#ffffff",
            color: "#001a4d",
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
            minWidth: 0,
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
            placeholder="Tapşırıq, icraçı, şöbə və ya qeyd üzrə axtar..."
            style={{
              width: "100%",
              background: "transparent",
              border: "none",
              color: "#001a4d",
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
            border: "1px solid #e2e8f0",
            backgroundColor: "#ffffff",
            color: "#001a4d",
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
              color: "#64748b",
              fontSize: "13px",
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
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
                backgroundColor: "#ffffff",
                border: "1px solid #e2e8f0",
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
                      color: "#0369a1",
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
                  <span style={{ fontSize: "12px", color: "#64748b" }}>
                    Son tarix: {task.dueDate}
                  </span>
                </div>

                <div style={{ fontSize: "15px", fontWeight: 700, marginTop: "2px", wordBreak: "break-word" }}>
                  {task.title}
                </div>

                <div style={{ fontSize: "12px", color: "#64748b" }}>
                  İcraçı: <strong style={{ color: "#001a4d" }}>{task.assignee}</strong> · {task.department}
                </div>

                <div style={{ fontSize: "12px", color: "#334155", marginTop: "2px" }}>
                  {task.note}
                </div>

                <div style={{ fontSize: "11px", color: "#94a3b8", marginTop: "2px" }}>
                  Yaradılıb: {task.createdAt} · <strong style={{ color: "#64748b" }}>{task.createdBy}</strong>
                  {task.editLog.length > 0 ? ` · ${task.editLog.length} dəfə redaktə olunub` : ""}
                </div>
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {canEditTasks && (
                  <button
                    type="button"
                    onClick={() => setEditingTask(task)}
                    className="btv-hover-pop"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "4px",
                      padding: "6px 10px",
                      borderRadius: "8px",
                      border: "1px solid rgba(100, 116, 139, 0.35)",
                      backgroundColor: "rgba(100, 116, 139, 0.1)",
                      color: "#334155",
                      fontSize: "12px",
                      cursor: "pointer",
                    }}
                  >
                    <Pencil size={13} />
                    <span>Redaktə</span>
                  </button>
                )}

                {canEditTasks && task.editLog.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setHistoryTask(task)}
                    className="btv-hover-pop"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "4px",
                      padding: "6px 10px",
                      borderRadius: "8px",
                      border: "1px solid rgba(100, 116, 139, 0.35)",
                      backgroundColor: "rgba(100, 116, 139, 0.1)",
                      color: "#334155",
                      fontSize: "12px",
                      cursor: "pointer",
                    }}
                  >
                    <History size={13} />
                    <span>Tarixçə</span>
                  </button>
                )}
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
                    color: "#0369a1",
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
                    color: "#047857",
                    fontSize: "12px",
                    cursor: "pointer",
                  }}
                >
                  <CheckCircle2 size={14} />
                  <span>Tamamla</span>
                </button>

                {canEditTasks && (
                  <button
                    type="button"
                    onClick={() => handleDelete(task.id)}
                    className="btv-hover-pop"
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
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {editingTask && (
        <TaskEditModal
          task={editingTask}
          onClose={() => setEditingTask(null)}
          onSave={handleSaveEdit}
        />
      )}

      {historyTask && (
        <TaskHistoryModal task={historyTask} onClose={() => setHistoryTask(null)} />
      )}
    </div>
  );
}

function modalOverlayStyle(): React.CSSProperties {
  return {
    position: "fixed",
    inset: 0,
    backgroundColor: "rgba(15, 23, 42, 0.45)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "16px",
    zIndex: 60,
  };
}

function modalCardStyle(): React.CSSProperties {
  return {
    width: "100%",
    maxWidth: "480px",
    maxHeight: "86vh",
    overflowY: "auto",
    backgroundColor: "#ffffff",
    borderRadius: "14px",
    border: "1px solid #e2e8f0",
    padding: "18px 20px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  };
}

function modalInputStyle(): React.CSSProperties {
  return {
    borderRadius: "8px",
    border: "1px solid #e2e8f0",
    backgroundColor: "#ffffff",
    color: "#001a4d",
    padding: "8px 10px",
    fontSize: "12.5px",
    width: "100%",
  };
}

function TaskEditModal({
  task,
  onClose,
  onSave,
}: {
  task: TaskItem;
  onClose: () => void;
  onSave: (updated: TaskItem) => void;
}) {
  const [form, setForm] = useState<TaskItem>(task);

  return (
    <div style={modalOverlayStyle()} onClick={onClose}>
      <div style={modalCardStyle()} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontSize: "15px", fontWeight: 700 }}>Tapşırığı redaktə et</div>
          <button
            type="button"
            onClick={onClose}
            style={{ background: "transparent", border: "none", cursor: "pointer", color: "#64748b" }}
          >
            <X size={16} />
          </button>
        </div>

        <label style={{ fontSize: "11.5px", color: "#64748b" }}>Tapşırığın adı</label>
        <input
          style={modalInputStyle()}
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />

        <label style={{ fontSize: "11.5px", color: "#64748b" }}>İcraçı</label>
        <select
          style={modalInputStyle()}
          value={form.assignee}
          onChange={(e) => setForm({ ...form, assignee: e.target.value })}
        >
          {STAFF_MEMBERS.map((m) => (
            <option key={m.id} value={m.name}>
              {m.name}
            </option>
          ))}
        </select>

        <label style={{ fontSize: "11.5px", color: "#64748b" }}>Şöbə</label>
        <select
          style={modalInputStyle()}
          value={form.department}
          onChange={(e) => setForm({ ...form, department: e.target.value })}
        >
          {DEPARTMENTS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
          <div>
            <label style={{ fontSize: "11.5px", color: "#64748b" }}>Son tarix</label>
            <input
              type="date"
              style={modalInputStyle()}
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            />
          </div>
          <div>
            <label style={{ fontSize: "11.5px", color: "#64748b" }}>Prioritet</label>
            <select
              style={modalInputStyle()}
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value as TaskPriority })}
            >
              <option value="Yüksək">Yüksək</option>
              <option value="Orta">Orta</option>
              <option value="Aşağı">Aşağı</option>
            </select>
          </div>
        </div>

        <label style={{ fontSize: "11.5px", color: "#64748b" }}>Qeyd</label>
        <input
          style={modalInputStyle()}
          value={form.note}
          onChange={(e) => setForm({ ...form, note: e.target.value })}
        />

        <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "4px" }}>
          <button
            type="button"
            onClick={onClose}
            className="btv-hover-pop"
            style={{
              padding: "8px 14px",
              borderRadius: "8px",
              border: "1px solid #e2e8f0",
              backgroundColor: "#ffffff",
              color: "#334155",
              fontSize: "12.5px",
              cursor: "pointer",
            }}
          >
            Ləğv et
          </button>
          <button
            type="button"
            onClick={() => onSave(form)}
            className="btv-hover-pop"
            style={{
              padding: "8px 14px",
              borderRadius: "8px",
              border: "none",
              backgroundColor: "#2563eb",
              color: "#ffffff",
              fontSize: "12.5px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Yadda saxla
          </button>
        </div>
      </div>
    </div>
  );
}

function TaskHistoryModal({ task, onClose }: { task: TaskItem; onClose: () => void }) {
  return (
    <div style={modalOverlayStyle()} onClick={onClose}>
      <div style={modalCardStyle()} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontSize: "15px", fontWeight: 700 }}>Redaktə tarixçəsi · {task.id}</div>
          <button
            type="button"
            onClick={onClose}
            style={{ background: "transparent", border: "none", cursor: "pointer", color: "#64748b" }}
          >
            <X size={16} />
          </button>
        </div>
        <div style={{ fontSize: "12px", color: "#64748b" }}>
          Yaradılıb: {task.createdAt} · <strong style={{ color: "#001a4d" }}>{task.createdBy}</strong>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {task.editLog.length === 0 ? (
            <div style={{ fontSize: "12.5px", color: "#94a3b8" }}>Hələ heç bir redaktə edilməyib.</div>
          ) : (
            task.editLog.map((entry, i) => (
              <div
                key={i}
                style={{
                  padding: "10px 12px",
                  borderRadius: "8px",
                  border: "1px solid #e2e8f0",
                  backgroundColor: "#f8fafc",
                }}
              >
                <div style={{ fontSize: "12px", fontWeight: 600, color: "#001a4d" }}>
                  {entry.by} <span style={{ fontWeight: 400, color: "#64748b" }}>({entry.byRole})</span>
                </div>
                <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>{entry.at}</div>
                <div style={{ fontSize: "12.5px", color: "#334155", marginTop: "3px" }}>{entry.change}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
