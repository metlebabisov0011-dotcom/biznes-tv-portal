"use client";

import React, { useMemo, useState } from "react";
import {
  CalendarCheck,
  Plus,
  Search,
  CheckCircle2,
  XCircle,
  Trash2,
} from "lucide-react";
import { usePortalRole } from "../../components/PortalChrome";
import { STAFF_MEMBERS } from "../../components/Sidebar";
import {
  DEPARTMENTS,
  ApprovalStage,
  getApprovalStageLabel,
  canActOnApprovalStage,
  nextApprovalStage,
} from "@/lib/permissions";

type LeaveType =
  | "Saatlıq icazə"
  | "Gündəlik icazə"
  | "Əmək məzuniyyəti"
  | "Sahə / ezamiyyət";
type LeaveStatus = ApprovalStage | "İmtina edildi";

interface LeaveRequestItem {
  id: string;
  staffName: string;
  roleLabel: string;
  department: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
  status: LeaveStatus;
}

function leaveStatusLabel(status: LeaveStatus): string {
  if (status === "İmtina edildi") return status;
  return getApprovalStageLabel(status as ApprovalStage);
}

const ROLE_LABELS: Record<string, string> = {
  bas_admin: "Baş admin",
  bas_direktor: "Baş direktor / İT rəhbər",
  departament_rehberi: "İstehsal və Departament rəhbəri",
  koordinator: "Koordinator",
  emekdas: "Əməkdaş",
};

function getStaffRoleLabel(member: unknown, fallback = "Əməkdaş"): string {
  if (!member || typeof member !== "object") return fallback;
  const rec = member as { roleLabel?: unknown; role?: unknown };
  if (typeof rec.roleLabel === "string" && rec.roleLabel.trim()) {
    return rec.roleLabel;
  }
  if (typeof rec.role === "string" && ROLE_LABELS[rec.role]) {
    return ROLE_LABELS[rec.role];
  }
  return fallback;
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function leaveBadgeStyle(status: LeaveStatus): React.CSSProperties {
  switch (status) {
    case "APPROVED":
      return {
        backgroundColor: "rgba(16, 185, 129, 0.16)",
        color: "#047857",
        border: "1px solid rgba(16, 185, 129, 0.35)",
      };
    case "İmtina edildi":
      return {
        backgroundColor: "rgba(239, 68, 68, 0.16)",
        color: "#b91c1c",
        border: "1px solid rgba(239, 68, 68, 0.35)",
      };
    default:
      return {
        backgroundColor: "rgba(245, 158, 11, 0.16)",
        color: "#b45309",
        border: "1px solid rgba(245, 158, 11, 0.35)",
      };
  }
}

const INITIAL_LEAVES: LeaveRequestItem[] = [
  {
    id: "ICZ-101",
    staffName: STAFF_MEMBERS[1]?.name || "Nigar Ələsgərova",
    roleLabel: getStaffRoleLabel(
      STAFF_MEMBERS[1],
      "İstehsal və Departament rəhbəri"
    ),
    department: DEPARTMENTS[1],
    leaveType: "Sahə / ezamiyyət",
    startDate: todayIso(),
    endDate: todayIso(),
    reason:
      "Tərəfdaş qurumla görüş və layihə materiallarının yerində razılaşdırılması.",
    status: "APPROVED",
  },
  {
    id: "ICZ-102",
    staffName: STAFF_MEMBERS[2]?.name || "Əməliyyat Koordinatoru",
    roleLabel: getStaffRoleLabel(STAFF_MEMBERS[2], "Koordinator"),
    department: DEPARTMENTS[5],
    leaveType: "Saatlıq icazə",
    startDate: todayIso(),
    endDate: todayIso(),
    reason:
      "Şəxsi sənədlərin rəsmiləşdirilməsi üçün günün ikinci yarısında 2 saatlıq icazə.",
    status: "PENDING_DEPARTMENT",
  },
];

export default function LeaveRequestsPage() {
  const { selectedStaff, role, department: myDepartment } = usePortalRole();
  const [requests, setRequests] = useState<LeaveRequestItem[]>(INITIAL_LEAVES);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const [staffName, setStaffName] = useState(
    selectedStaff?.name || "Mətin Abışov"
  );
  const [department, setDepartment] = useState<string>(myDepartment || DEPARTMENTS[0]);
  const [leaveType, setLeaveType] = useState<LeaveType>("Saatlıq icazə");
  const [startDate, setStartDate] = useState(todayIso());
  const [endDate, setEndDate] = useState(todayIso());
  const [reason, setReason] = useState("");

  const stats = useMemo(() => {
    return {
      total: requests.length,
      pending: requests.filter((r) => r.status !== "APPROVED" && r.status !== "İmtina edildi").length,
      approved: requests.filter((r) => r.status === "APPROVED").length,
      rejected: requests.filter((r) => r.status === "İmtina edildi").length,
    };
  }, [requests]);

  const canDecide = (r: LeaveRequestItem) =>
    r.status !== "İmtina edildi" &&
    canActOnApprovalStage(role, r.status as ApprovalStage, myDepartment || undefined, r.department);

  const handleApprove = (r: LeaveRequestItem) => {
    handleStatusChange(r.id, nextApprovalStage(role, r.status as ApprovalStage));
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return requests.filter((r) => {
      if (statusFilter !== "ALL" && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.id.toLowerCase().includes(q) ||
        r.staffName.toLowerCase().includes(q) ||
        r.leaveType.toLowerCase().includes(q) ||
        r.reason.toLowerCase().includes(q)
      );
    });
  }, [requests, search, statusFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;

    const matched = STAFF_MEMBERS.find((m) => m.name === staffName);

    setRequests((prev) => [
      {
        id: `ICZ-${Math.floor(200 + Math.random() * 799)}`,
        staffName: staffName || selectedStaff?.name || "Mətin Abışov",
        roleLabel: getStaffRoleLabel(
          matched ?? selectedStaff,
          "Əməkdaş"
        ),
        department,
        leaveType,
        startDate: startDate || todayIso(),
        endDate: endDate || startDate || todayIso(),
        reason: reason.trim(),
        status: "PENDING_DEPARTMENT",
      },
      ...prev,
    ]);

    setReason("");
  };

  const handleStatusChange = (id: string, status: LeaveStatus) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r))
    );
  };

  const handleDelete = (id: string) => {
    setRequests((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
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
          <CalendarCheck size={19} color="#0369a1" />
        </div>
        <div>
          <h1 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
            İcazə Sorğuları
          </h1>
          <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#64748b" }}>
            BTV-SRS v3.0 · Saatlıq/gündəlik icazələr, məzuniyyət və təsdiq axını
          </p>
        </div>
      </div>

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
          <div style={{ fontSize: "11.5px", color: "#64748b" }}>Ümumi Sorğu</div>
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
          <div style={{ fontSize: "11.5px", color: "#64748b" }}>Gözləmədə</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#b45309",
              marginTop: "4px",
            }}
          >
            {stats.pending}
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
          <div style={{ fontSize: "11.5px", color: "#64748b" }}>Təsdiqlənib</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#047857",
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
            backgroundColor: "#ffffff",
            border: "1px solid #e2e8f0",
          }}
        >
          <div style={{ fontSize: "11.5px", color: "#64748b" }}>İmtina Edilib</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#b91c1c",
              marginTop: "4px",
            }}
          >
            {stats.rejected}
          </div>
        </div>
      </div>

      <form
        onSubmit={handleCreate}
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(155px, 1fr))",
          gap: "10px",
          padding: "14px 16px",
          borderRadius: "12px",
          backgroundColor: "#ffffff",
          border: "1px solid #e2e8f0",
        }}
      >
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
          }}
        >
          {DEPARTMENTS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <select
          value={leaveType}
          onChange={(e) => setLeaveType(e.target.value as LeaveType)}
          style={{
            borderRadius: "8px",
            border: "1px solid #e2e8f0",
            backgroundColor: "#ffffff",
            color: "#001a4d",
            padding: "8px 10px",
            fontSize: "12.5px",
          }}
        >
          <option value="Saatlıq icazə">Saatlıq icazə</option>
          <option value="Gündəlik icazə">Gündəlik icazə</option>
          <option value="Əmək məzuniyyəti">Əmək məzuniyyəti</option>
          <option value="Sahə / ezamiyyət">Sahə / ezamiyyət</option>
        </select>

        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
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
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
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
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="İcazə səbəbi və ya vaxt qeydi *"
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
          <span>Sorğu göndər</span>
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
            placeholder="Əməkdaş, icazə növü və ya səbəb üzrə axtar..."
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
          <option value="PENDING_DEPARTMENT">Departament rəhbərini gözləyir</option>
          <option value="PENDING_DIRECTOR">Baş direktoru gözləyir</option>
          <option value="APPROVED">Təsdiqləndi</option>
          <option value="İmtina edildi">İmtina edildi</option>
        </select>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {filtered.map((req) => (
          <div
            key={req.id}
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
                  {req.id} · {req.leaveType}
                </span>
                <span
                  style={{
                    ...leaveBadgeStyle(req.status),
                    fontSize: "11.5px",
                    fontWeight: 600,
                    padding: "2px 9px",
                    borderRadius: "999px",
                  }}
                >
                  {leaveStatusLabel(req.status)}
                </span>
                <span style={{ fontSize: "12px", color: "#64748b" }}>
                  {req.startDate === req.endDate
                    ? req.startDate
                    : `${req.startDate} → ${req.endDate}`}
                </span>
              </div>

              <div style={{ fontSize: "15px", fontWeight: 700, marginTop: "2px" }}>
                {req.staffName}
              </div>

              <div style={{ fontSize: "12px", color: "#64748b" }}>
                {req.roleLabel} · {req.department}
              </div>

              <div style={{ fontSize: "12.5px", color: "#334155", marginTop: "2px" }}>
                {req.reason}
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {canDecide(req) && (
                <button
                  type="button"
                  onClick={() => handleApprove(req)}
                  className="btv-hover-pop"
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
                  <span>
                    {req.status === "PENDING_DEPARTMENT"
                      ? "Departament olaraq təsdiqlə"
                      : "Son təsdiq"}
                  </span>
                </button>
              )}

              {canDecide(req) && (
                <button
                  type="button"
                  onClick={() => handleStatusChange(req.id, "İmtina edildi")}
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
                  <XCircle size={14} />
                  <span>İmtina</span>
                </button>
              )}

              <button
                type="button"
                className="btv-hover-pop"
                onClick={() => handleDelete(req.id)}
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
