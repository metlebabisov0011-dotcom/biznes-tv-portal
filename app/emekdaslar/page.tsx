"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Archive,
  CheckCircle2,
  ChevronRight,
  Lock,
  Search,
  ShieldAlert,
  Unlock,
  X,
} from "lucide-react";
import { RoleGuard } from "@/components/RoleGuard";
import { ThemeToggle } from "@/components/ThemeToggle";
import { PortalRole, getRoleLabel, DEPARTMENTS } from "@/lib/permissions";
import {
  AUDIT_STORAGE_KEY,
  EMPLOYEES_STORAGE_KEY,
  AccountStatus,
} from "@/lib/account-guard";
import {
  PortalProfileDetails,
  getUsers,
  setUserApprovalStatus,
} from "@/lib/auth";
import "./emekdaslar.css";

interface Complaint {
  id: string;
  title: string;
  text: string;
  date: string;
  status: "open" | "closed";
  reply?: string;
}

interface Employee {
  id: string;
  fullName: string;
  email: string;
  role: PortalRole;
  position: string;
  department?: string;
  schedule?: string;
  activeTasks?: number;
  completedTasks?: number;
  status: AccountStatus;
  statusReason?: string;
  complaints: Complaint[];
  profile?: Partial<PortalProfileDetails>;
}

interface AuditItem {
  id: string;
  who: string;
  action: string;
  reason?: string;
  time: string;
}

const ROLE_OPTIONS: { value: PortalRole; label: string }[] = [
  { value: "bas_admin", label: "Baş direktor / İT rəhbər" },
  { value: "bas_direktor", label: "Baş direktor" },
  { value: "departament_rehberi", label: "Departament rəhbəri" },
  { value: "koordinator", label: "Koordinator" },
  { value: "emekdas", label: "Əməkdaş" },
];

const DEFAULT_EMPLOYEES: Employee[] = [
  {
    id: "1",
    fullName: "Nigar Ələsgərova",
    email: "nigar@biznestv.az",
    role: "departament_rehberi",
    position: "Departament Rəhbəri",
    department: "Rəhbərlik",
    schedule: "09:30 - 18:30",
    activeTasks: 3,
    completedTasks: 24,
    status: "active",
    complaints: [],
  },
  {
    id: "2",
    fullName: "Xəyal Məmmədov",
    email: "xayal@biznestv.az",
    role: "koordinator",
    position: "Koordinator",
    department: "Redaksiya",
    schedule: "10:00 - 19:00",
    activeTasks: 5,
    completedTasks: 19,
    status: "active",
    complaints: [
      {
        id: "c1",
        title: "Efir gecikməsi",
        text: "Qonaq siyahısı gec gəlir.",
        date: "18.12.2026",
        status: "open",
      },
    ],
  },
  {
    id: "3",
    fullName: "Reyhan Quliyeva",
    email: "reyhan@biznestv.az",
    role: "emekdas",
    position: "Müxbir",
    department: "Müxbir Qrupu",
    schedule: "-",
    activeTasks: 2,
    completedTasks: 11,
    status: "suspended",
    statusReason: "Müvəqqəti bloklanıb",
    complaints: [
      {
        id: "c2",
        title: "Ezamiyyət ödənişi",
        text: "Sənədlər verilib, ödəniş gözlənilir.",
        date: "16.12.2026",
        status: "open",
      },
    ],
  },
];

function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0] || "")
    .join("")
    .toUpperCase();
}

function mergeWithRegisteredUsers(baseList: Employee[]): Employee[] {
  const merged = [...baseList];
  const registeredUsers = getUsers();

  for (const u of registeredUsers) {
    const emailLower = (u.email || "").trim().toLowerCase();
    const existingIdx = merged.findIndex(
      (item) =>
        item.id === u.id ||
        (emailLower && item.email.trim().toLowerCase() === emailLower)
    );

    const mappedStatus: AccountStatus =
      u.status === "active"
        ? "active"
        : u.status === "archived"
          ? "archived"
          : "suspended";

    if (existingIdx === -1) {
      merged.unshift({
        id: u.id,
        fullName: u.fullName,
        email: u.email,
        role: u.role,
        position: u.position || "Əməkdaş",
        department: u.department || "Ümumi",
        schedule: "-",
        activeTasks: 0,
        completedTasks: 0,
        status: mappedStatus,
        statusReason:
          u.status === "pending"
            ? "Yeni qeydiyyat — təsdiq gözləyir"
            : mappedStatus === "active"
              ? undefined
              : mappedStatus === "archived"
                ? "Arxivə atılıb"
                : "Giriş bağlıdır",
        complaints: [],
        profile: u.profile,
      });
    } else {
      merged[existingIdx] = {
        ...merged[existingIdx],
        fullName: u.fullName || merged[existingIdx].fullName,
        department: u.department || merged[existingIdx].department,
        position: u.position || merged[existingIdx].position,
        profile: u.profile || merged[existingIdx].profile,
      };
    }
  }

  return merged;
}

export default function EmekdaslarPage() {
  const [employees, setEmployees] = useState<Employee[]>(DEFAULT_EMPLOYEES);
  const [audits, setAudits] = useState<AuditItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    "list" | "attendance" | "status" | "complaints" | "archive" | "audit"
  >("list");
  const [search, setSearch] = useState("");
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    try {
      const e = localStorage.getItem(EMPLOYEES_STORAGE_KEY);
      const a = localStorage.getItem(AUDIT_STORAGE_KEY);

      let baseList: Employee[] = DEFAULT_EMPLOYEES;
      if (e) {
        const parsed = JSON.parse(e) as Employee[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          baseList = parsed;
        }
      }

      const synced = mergeWithRegisteredUsers(baseList);
      setEmployees(synced);

      if (a) {
        const parsedAudit = JSON.parse(a) as AuditItem[];
        if (Array.isArray(parsedAudit)) {
          setAudits(parsedAudit);
        }
      }
    } catch {
      // ignore storage read errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(EMPLOYEES_STORAGE_KEY, JSON.stringify(employees));
      localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(audits));
    } catch {
      // ignore storage write errors
    }
  }, [employees, audits, hydrated]);

  const selected = useMemo(
    () => employees.find((x) => x.id === selectedId) || null,
    [employees, selectedId]
  );

  const activeCount = useMemo(
    () => employees.filter((x) => x.status !== "archived").length,
    [employees]
  );

  const archivedCount = useMemo(
    () => employees.filter((x) => x.status === "archived").length,
    [employees]
  );

  const visibleList = useMemo(() => {
    return employees.filter((x) => {
      if (activeTab === "archive") {
        if (x.status !== "archived") return false;
      } else {
        if (x.status === "archived") return false;
      }

      if (activeTab === "status" && x.status === "active") return false;
      if (activeTab === "complaints" && x.complaints.length === 0) return false;

      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        x.fullName.toLowerCase().includes(q) ||
        x.email.toLowerCase().includes(q) ||
        x.position.toLowerCase().includes(q) ||
        (x.department || "").toLowerCase().includes(q) ||
        (x.profile?.finCode || "").toLowerCase().includes(q)
      );
    });
  }, [employees, search, activeTab]);

  function addAudit(who: string, action: string, r?: string) {
    setAudits((prev) => [
      {
        id: String(Date.now()),
        who,
        action,
        reason: r,
        time: new Date().toLocaleString("az-AZ"),
      },
      ...prev,
    ]);
  }

  function setStatus(nextStatus: AccountStatus) {
    if (!selected) return;
    if (nextStatus !== "active" && !reason.trim()) {
      setMsg("Girişi bağlamaq və ya arxivə atmaq üçün səbəb yaz.");
      return;
    }

    const nextReason = nextStatus === "active" ? undefined : reason.trim();

    setEmployees((prev) =>
      prev.map((x) =>
        x.id === selected.id
          ? { ...x, status: nextStatus, statusReason: nextReason }
          : x
      )
    );

    setUserApprovalStatus(selected.email, nextStatus, selected.role);

    const label =
      nextStatus === "suspended"
        ? "Giriş bağlandı"
        : nextStatus === "archived"
          ? "Arxivə atıldı"
          : "Giriş açıldı";
    addAudit(selected.fullName, label, nextReason);
    setReason("");
    setMsg(`${selected.fullName}: ${label}`);

    if (nextStatus === "archived" && activeTab !== "archive") {
      setSelectedId(null);
    }
  }

  function approveRegistration() {
    if (!selected) return;
    setEmployees((prev) =>
      prev.map((x) =>
        x.id === selected.id
          ? { ...x, status: "active", statusReason: undefined }
          : x
      )
    );
    setUserApprovalStatus(selected.email, "active", selected.role);
    addAudit(
      selected.fullName,
      `Qeydiyyat təsdiqləndi (${getRoleLabel(selected.role)})`
    );
    setReason("");
    setMsg(`${selected.fullName} üçün qeydiyyat təsdiqləndi və giriş açıldı.`);
  }

  function changeRole(emp: Employee, nextRole: PortalRole) {
    const nextRoleLabel = getRoleLabel(nextRole);
    setEmployees((prev) =>
      prev.map((x) =>
        x.id === emp.id ? { ...x, role: nextRole, position: nextRoleLabel } : x
      )
    );
    setUserApprovalStatus(emp.email, emp.status, nextRole);
    addAudit(emp.fullName, `Rol -> ${nextRoleLabel}`);
    setMsg(`${emp.fullName}: rol dəyişdirildi (${nextRoleLabel})`);
  }

  function changeDepartment(emp: Employee, nextDepartment: string) {
    setEmployees((prev) =>
      prev.map((x) => (x.id === emp.id ? { ...x, department: nextDepartment } : x))
    );
    addAudit(emp.fullName, `Departament -> ${nextDepartment}`);
    setMsg(`${emp.fullName}: departament dəyişdirildi (${nextDepartment})`);
  }

  function closeComplaint(complaintId: string) {
    if (!selected) return;
    setEmployees((prev) =>
      prev.map((x) =>
        x.id === selected.id
          ? {
              ...x,
              complaints: x.complaints.map((c) =>
                c.id === complaintId
                  ? { ...c, status: "closed", reply: note.trim() || c.reply }
                  : c
              ),
            }
          : x
      )
    );
    addAudit(selected.fullName, "Şikayət bağlandı", note.trim() || undefined);
    setNote("");
    setMsg("Şikayət bağlandı.");
  }

  return (
    <RoleGuard role="bas_admin" requiredLevel="full">
      <div className="emp-page">
        <div className="emp-header">
          <div className="emp-header-top" style={{ flexWrap: "wrap", gap: 12 }}>
            <div>
              <h1 className="emp-title">Əməkdaşlar</h1>
              <p className="emp-subtitle">
                {activeCount} aktiv · {archivedCount} arxiv · Baş Direktor / İT rəhbər
              </p>
            </div>
            <div className="emp-actions" style={{ flexWrap: "wrap" }}>
              <ThemeToggle />
              <div className="emp-search-wrap">
                <Search size={14} className="emp-search-icon" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Ad, vəzifə və ya FİN..."
                  className="emp-search"
                />
              </div>
            </div>
          </div>

          <div className="emp-tabs" style={{ overflowX: "auto", flexWrap: "nowrap" }}>
            {[
              ["list", `Siyahı (${activeCount})`],
              ["attendance", "Davamiyyət"],
              ["status", "Hesabat statusu"],
              ["complaints", "Şikayətlər"],
              ["archive", `Arxiv (${archivedCount})`],
              ["audit", "Audit"],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key as typeof activeTab)}
                className={`emp-tab ${activeTab === key ? "active" : ""}`}
                style={{ whiteSpace: "nowrap" }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="emp-body">
          {msg && (
            <div className="emp-toast">
              <span>{msg}</span>
              <button
                type="button"
                onClick={() => setMsg("")}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "inherit",
                }}
              >
                <X size={14} />
              </button>
            </div>
          )}

          {activeTab === "audit" ? (
            <div className="emp-card">
              {audits.length === 0 ? (
                <div
                  style={{
                    padding: 24,
                    fontSize: 13,
                    color: "var(--text-secondary, #64748b)",
                  }}
                >
                  Hələ audit qeydi yoxdur.
                </div>
              ) : (
                audits.map((a) => (
                  <div key={a.id} className="emp-audit-row">
                    <div>
                      <strong>{a.who}</strong> — {a.action}
                      {a.reason && (
                        <span
                          style={{
                            marginLeft: 8,
                            color: "var(--warn-text, #b45309)",
                            fontSize: 12,
                          }}
                        >
                          ({a.reason})
                        </span>
                      )}
                    </div>
                    <span
                      style={{
                        color: "var(--text-secondary, #64748b)",
                        fontSize: 12,
                      }}
                    >
                      {a.time}
                    </span>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="emp-card" style={{ overflowX: "auto" }}>
              {visibleList.length === 0 ? (
                <div
                  style={{
                    padding: 24,
                    fontSize: 13,
                    color: "var(--text-secondary, #64748b)",
                    textAlign: "center",
                  }}
                >
                  {activeTab === "archive"
                    ? "Arxivdə əməkdaş yoxdur."
                    : "Axtarışa uyğun əməkdaş tapılmadı."}
                </div>
              ) : (
                <table className="emp-table" style={{ minWidth: 680 }}>
                  <thead>
                    <tr>
                      <th>Əməkdaş</th>
                      <th>Rol</th>
                      <th>Departament</th>
                      <th>Bu gün</th>
                      <th>İş yükü</th>
                      <th style={{ textAlign: "right" }}>Ətraflı</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleList.map((emp) => {
                      const totalTasks = Math.max(
                        1,
                        (emp.activeTasks || 0) + (emp.completedTasks || 0)
                      );
                      const pct = Math.min(
                        100,
                        Math.round(((emp.completedTasks || 0) / totalTasks) * 100)
                      );
                      return (
                        <tr key={emp.id}>
                          <td>
                            <div className="emp-user">
                              <div className="emp-avatar">
                                {initials(emp.fullName)}
                              </div>
                              <div>
                                <div className="emp-name">{emp.fullName}</div>
                                <div className="emp-meta">
                                  <span>{emp.position}</span>
                                  {emp.status !== "active" && (
                                    <span className="emp-badge-danger">
                                      {emp.status === "suspended"
                                        ? "Təsdiq / Giriş bağlı"
                                        : "Arxiv"}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <select
                              value={emp.role}
                              onChange={(e) =>
                                changeRole(emp, e.target.value as PortalRole)
                              }
                              className="emp-select"
                              style={{ minWidth: 165, padding: "5px 8px", fontSize: 12 }}
                            >
                              {ROLE_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td>
                            <select
                              value={emp.department || DEPARTMENTS[0]}
                              onChange={(e) => changeDepartment(emp, e.target.value)}
                              className="emp-select"
                              style={{ minWidth: 165, padding: "5px 8px", fontSize: 12 }}
                            >
                              {DEPARTMENTS.map((d) => (
                                <option key={d} value={d}>
                                  {d}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td
                            style={{
                              color: "var(--text-secondary, #64748b)",
                              fontSize: 12,
                              fontWeight: 500,
                            }}
                          >
                            {activeTab === "attendance"
                              ? emp.schedule && emp.schedule !== "-"
                                ? `Qeyd: ${emp.schedule}`
                                : "Giriş qeydi yoxdur"
                              : emp.schedule || "-"}
                          </td>
                          <td>
                            <div className="emp-workload">
                              <span className="emp-active-cnt">
                                {emp.activeTasks || 0} AKTİV
                              </span>
                              <div className="emp-bar">
                                <div
                                  className="emp-bar-fill"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <span className="emp-done-cnt">
                                {emp.completedTasks || 0} BİTMİŞ
                              </span>
                            </div>
                          </td>
                          <td style={{ textAlign: "right" }}>
                            <button
                              type="button"
                              onClick={() => setSelectedId(emp.id)}
                              className="emp-link-btn"
                            >
                              Ətraflı bax
                              <ChevronRight size={14} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>

        {selected && (
          <div
            className="emp-drawer-overlay"
            onClick={() => setSelectedId(null)}
          >
            <div className="emp-drawer" onClick={(e) => e.stopPropagation()}>
              <div className="emp-drawer-head">
                <div>
                  <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
                    {selected.fullName}
                  </h2>
                  <p
                    style={{
                      margin: "4px 0 0",
                      fontSize: 12,
                      color: "var(--text-secondary, #64748b)",
                    }}
                  >
                    {selected.email}
                  </p>
                  {selected.statusReason && (
                    <div
                      style={{
                        marginTop: 8,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        background: "var(--warn-bg, rgba(245, 158, 11, 0.16))",
                        color: "var(--warn-text, #b45309)",
                        padding: "4px 8px",
                        borderRadius: 6,
                        fontSize: 12,
                      }}
                    >
                      <ShieldAlert size={14} /> {selected.statusReason}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="emp-btn-outline"
                  style={{ padding: 6 }}
                >
                  <X size={16} />
                </button>
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: 12,
                    fontWeight: 600,
                    marginBottom: 6,
                  }}
                >
                  Vəzifə / Rol
                </label>
                <select
                  value={selected.role}
                  onChange={(e) =>
                    changeRole(selected, e.target.value as PortalRole)
                  }
                  className="emp-select"
                >
                  {ROLE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="emp-box">
                <div style={{ fontSize: 12, fontWeight: 600 }}>
                  Qeydiyyat təsdiqi, giriş və arxiv
                </div>
                <button
                  type="button"
                  onClick={approveRegistration}
                  className="emp-btn-primary"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                  }}
                >
                  <CheckCircle2 size={14} /> Qeydiyyatı təsdiqlə
                </button>
                <input
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Bağlama / arxivləmə səbəbi..."
                  className="emp-input"
                />
                <div className="emp-btn-grid">
                  <button
                    type="button"
                    onClick={() => setStatus("suspended")}
                    className="emp-btn-suspend"
                  >
                    <Lock
                      size={13}
                      style={{ verticalAlign: "middle", marginRight: 4 }}
                    />{" "}
                    Bağla
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus("archived")}
                    className="emp-btn-archive"
                  >
                    <Archive
                      size={13}
                      style={{ verticalAlign: "middle", marginRight: 4 }}
                    />{" "}
                    Arxiv
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus("active")}
                    className="emp-btn-open"
                  >
                    <Unlock
                      size={13}
                      style={{ verticalAlign: "middle", marginRight: 4 }}
                    />{" "}
                    Aç
                  </button>
                </div>
              </div>

              {selected.profile && (
                <div className="emp-box" style={{ fontSize: 12 }}>
                  <div style={{ fontWeight: 700 }}>Şəxsi anket məlumatları</div>
                  <div>
                    <strong>Doğum tarixi:</strong>{" "}
                    {selected.profile.birthDate || "-"}
                  </div>
                  <div>
                    <strong>FİN kod:</strong> {selected.profile.finCode || "-"}
                  </div>
                  <div>
                    <strong>Vəsiqə:</strong>{" "}
                    {selected.profile.idSerialNumber || "-"}
                  </div>
                  <div>
                    <strong>Telefon:</strong> {selected.profile.phone || "-"}
                  </div>
                  <div>
                    <strong>Təhsil:</strong>{" "}
                    {selected.profile.educationLevel || "-"}{" "}
                    {selected.profile.universityOrSchool
                      ? `(${selected.profile.universityOrSchool})`
                      : ""}
                  </div>
                  <div>
                    <strong>Uşaqlar:</strong>{" "}
                    {selected.profile.children &&
                    selected.profile.children.length > 0
                      ? selected.profile.children
                          .map(
                            (c) =>
                              `${c.fullName || "Ad yoxdur"} (${c.birthDate || "-"})`
                          )
                          .join(", ")
                      : "Yoxdur"}
                  </div>
                </div>
              )}

              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ fontSize: 12, fontWeight: 600 }}>
                  Şikayətlər ({selected.complaints.length})
                </div>
                {selected.complaints.length === 0 ? (
                  <div
                    className="emp-box"
                    style={{
                      color: "var(--text-secondary, #64748b)",
                      fontSize: 12,
                    }}
                  >
                    Şikayət yoxdur.
                  </div>
                ) : (
                  selected.complaints.map((c) => (
                    <div key={c.id} className="emp-box">
                      <div style={{ fontWeight: 600, fontSize: 13 }}>
                        {c.title} ({c.status})
                      </div>
                      <div
                        style={{
                          color: "var(--text-secondary, #64748b)",
                          fontSize: 12,
                        }}
                      >
                        {c.text}
                      </div>
                      <input
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Direktor cavabı..."
                        className="emp-input"
                      />
                      <button
                        type="button"
                        onClick={() => closeComplaint(c.id)}
                        className="emp-btn-primary"
                      >
                        Cavabla və bağla
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </RoleGuard>
  );
}
