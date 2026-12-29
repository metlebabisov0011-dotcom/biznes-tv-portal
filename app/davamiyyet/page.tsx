"use client";

import React, { useMemo, useState } from "react";
import {
  Clock,
  Plus,
  Search,
  CheckCircle2,
  AlertCircle,
  Trash2,
} from "lucide-react";
import { usePortalRole } from "../../components/PortalChrome";
import { STAFF_MEMBERS } from "../../components/Sidebar";

type AttendanceStatus = "Vaxtında" | "Gecikmə" | "İcazəli / Sahədə";

interface AttendanceRecord {
  id: string;
  date: string;
  staffName: string;
  roleLabel: string;
  checkIn: string;
  checkOut: string;
  workLocation: string;
  status: AttendanceStatus;
  note: string;
}

const ROLE_LABELS: Record<string, string> = {
  bas_admin: "Baş admin",
  bas_direktor: "Baş direktor / İT rəhbər",
  departament_rehberi: "Departament rəhbəri",
  koordinator: "Koordinator",
  emekdas: "Əməkdaş",
};

function resolveRoleLabel(member?: { role?: string } | null, fallback = "Əməkdaş"): string {
  const roleKey = member?.role;
  if (roleKey && ROLE_LABELS[roleKey]) return ROLE_LABELS[roleKey];
  return roleKey || fallback;
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function attendanceBadgeStyle(status: AttendanceStatus): React.CSSProperties {
  switch (status) {
    case "Vaxtında":
      return {
        backgroundColor: "rgba(16, 185, 129, 0.16)",
        color: "#047857",
        border: "1px solid rgba(16, 185, 129, 0.35)",
      };
    case "Gecikmə":
      return {
        backgroundColor: "rgba(239, 68, 68, 0.16)",
        color: "#b91c1c",
        border: "1px solid rgba(239, 68, 68, 0.35)",
      };
    default:
      return {
        backgroundColor: "rgba(56, 189, 248, 0.16)",
        color: "#0369a1",
        border: "1px solid rgba(56, 189, 248, 0.35)",
      };
  }
}

const INITIAL_ATTENDANCE: AttendanceRecord[] = [
  {
    id: "DAV-101",
    date: todayIso(),
    staffName: STAFF_MEMBERS[0]?.name || "Mətin Abışov",
    roleLabel: resolveRoleLabel(STAFF_MEMBERS[0], "Baş direktor"),
    checkIn: "09:50",
    checkOut: "18:30",
    workLocation: "BİZNES TV Ofis / Studiya",
    status: "Vaxtında",
    note: "Səhər yayım və şəbəkə yoxlanışı vaxtında icra olundu.",
  },
  {
    id: "DAV-102",
    date: todayIso(),
    staffName: STAFF_MEMBERS[1]?.name || "Nigar Ələsgərova",
    roleLabel: resolveRoleLabel(STAFF_MEMBERS[1], "İstehsal və Departament rəhbəri"),
    checkIn: "10:00",
    checkOut: "18:15",
    workLocation: "Sahə / Çəkiliş Görüşü",
    status: "İcazəli / Sahədə",
    note: "Tərəfdaş görüşü və çəkiliş koordinasiyası.",
  },
];

export default function AttendancePage() {
  const { selectedStaff } = usePortalRole();
  const [records, setRecords] = useState<AttendanceRecord[]>(INITIAL_ATTENDANCE);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const [date, setDate] = useState(todayIso());
  const [staffName, setStaffName] = useState(
    selectedStaff?.name || "Mətin Abışov"
  );
  const [checkIn, setCheckIn] = useState("09:55");
  const [checkOut, setCheckOut] = useState("18:00");
  const [workLocation, setWorkLocation] = useState("BİZNES TV Ofis");
  const [status, setStatus] = useState<AttendanceStatus>("Vaxtında");
  const [note, setNote] = useState("");

  const stats = useMemo(() => {
    return {
      total: records.length,
      onTime: records.filter((r) => r.status === "Vaxtında").length,
      late: records.filter((r) => r.status === "Gecikmə").length,
      fieldOrLeave: records.filter((r) => r.status === "İcazəli / Sahədə")
        .length,
    };
  }, [records]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((r) => {
      if (statusFilter !== "ALL" && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.id.toLowerCase().includes(q) ||
        r.staffName.toLowerCase().includes(q) ||
        r.workLocation.toLowerCase().includes(q) ||
        r.note.toLowerCase().includes(q) ||
        r.date.includes(q)
      );
    });
  }, [records, search, statusFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const matched = STAFF_MEMBERS.find((m) => m.name === staffName);

    setRecords((prev) => [
      {
        id: `DAV-${Math.floor(200 + Math.random() * 799)}`,
        date: date || todayIso(),
        staffName: staffName || selectedStaff?.name || "Mətin Abışov",
        roleLabel: resolveRoleLabel(matched ?? selectedStaff, "Əməkdaş"),
        checkIn: checkIn || "10:00",
        checkOut: checkOut || "18:00",
        workLocation: workLocation.trim() || "Ofis",
        status,
        note: note.trim() || "Gündəlik davamiyyət qeydi.",
      },
      ...prev,
    ]);

    setNote("");
  };

  const handleStatusChange = (id: string, nextStatus: AttendanceStatus) => {
    setRecords((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: nextStatus } : r))
    );
  };

  const handleDelete = (id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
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
          <Clock size={19} color="#0369a1" />
        </div>
        <div>
          <h1 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
            Davamiyyət
          </h1>
          <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#64748b" }}>
            BTV-SRS v3.0 · İşə giriş/çıxış saatları, sahə qeydləri və davamiyyət nəzarəti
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
          <div style={{ fontSize: "11.5px", color: "#64748b" }}>Vaxtında</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#047857",
              marginTop: "4px",
            }}
          >
            {stats.onTime}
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
          <div style={{ fontSize: "11.5px", color: "#64748b" }}>Gecikmə</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#b91c1c",
              marginTop: "4px",
            }}
          >
            {stats.late}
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
          <div style={{ fontSize: "11.5px", color: "#64748b" }}>Sahə / İcazə</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#0369a1",
              marginTop: "4px",
            }}
          >
            {stats.fieldOrLeave}
          </div>
        </div>
      </div>

      {/* Yeni davamiyyət qeydi formu */}
      <form
        onSubmit={handleCreate}
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
          gap: "10px",
          padding: "14px 16px",
          borderRadius: "12px",
          backgroundColor: "#ffffff",
          border: "1px solid #e2e8f0",
        }}
      >
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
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
          value={staffName}
          onChange={(e) => setStaffName(e.target.value)}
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

        <input
          type="time"
          value={checkIn}
          onChange={(e) => setCheckIn(e.target.value)}
          style={{
            borderRadius: "8px",
            border: "1px solid #e2e8f0",
            backgroundColor: "#ffffff",
            color: "#001a4d",
            padding: "8px 10px",
            fontSize: "12.5px",
          }}
        />

        <input
          type="time"
          value={checkOut}
          onChange={(e) => setCheckOut(e.target.value)}
          style={{
            borderRadius: "8px",
            border: "1px solid #e2e8f0",
            backgroundColor: "#ffffff",
            color: "#001a4d",
            padding: "8px 10px",
            fontSize: "12.5px",
          }}
        />

        <input
          type="text"
          value={workLocation}
          onChange={(e) => setWorkLocation(e.target.value)}
          placeholder="İş yeri / Məkan"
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
          value={status}
          onChange={(e) => setStatus(e.target.value as AttendanceStatus)}
          style={{
            borderRadius: "8px",
            border: "1px solid #e2e8f0",
            backgroundColor: "#ffffff",
            color: "#001a4d",
            padding: "8px 10px",
            fontSize: "12.5px",
          }}
        >
          <option value="Vaxtında">Vaxtında</option>
          <option value="Gecikmə">Gecikmə</option>
          <option value="İcazəli / Sahədə">İcazəli / Sahədə</option>
        </select>

        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Qeyd"
          style={{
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
            padding: "8px 12px",
            fontSize: "12.5px",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          <Plus size={15} />
          <span>Qeyd et</span>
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
            placeholder="Əməkdaş, məkan, tarix və ya qeyd üzrə axtar..."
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
          <option value="Vaxtında">Vaxtında</option>
          <option value="Gecikmə">Gecikmə</option>
          <option value="İcazəli / Sahədə">İcazəli / Sahədə</option>
        </select>
      </div>

      {/* Davamiyyət siyahısı */}
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {filtered.map((rec) => (
          <div
            key={rec.id}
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
                  {rec.id} · {rec.date}
                </span>
                <span
                  style={{
                    ...attendanceBadgeStyle(rec.status),
                    fontSize: "11.5px",
                    fontWeight: 600,
                    padding: "2px 9px",
                    borderRadius: "999px",
                  }}
                >
                  {rec.status}
                </span>
                <span style={{ fontSize: "12px", color: "#001a4d", fontWeight: 600 }}>
                  Giriş: {rec.checkIn} · Çıxış: {rec.checkOut}
                </span>
              </div>

              <div style={{ fontSize: "15px", fontWeight: 700, marginTop: "2px" }}>
                {rec.staffName}
              </div>

              <div style={{ fontSize: "12px", color: "#64748b" }}>
                {rec.roleLabel} · Məkan: {rec.workLocation}
              </div>

              <div style={{ fontSize: "12px", color: "#334155", marginTop: "2px" }}>
                {rec.note}
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              <button
                type="button"
                onClick={() => handleStatusChange(rec.id, "Vaxtında")}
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
                <span>Vaxtında</span>
              </button>

              <button
                type="button"
                onClick={() => handleStatusChange(rec.id, "Gecikmə")}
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
                <AlertCircle size={14} />
                <span>Gecikmə</span>
              </button>

              <button
                type="button"
                onClick={() => handleDelete(rec.id)}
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
