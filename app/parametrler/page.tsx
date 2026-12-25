"use client";

import React, { useMemo, useState } from "react";
import {
  Settings,
  Shield,
  CheckCircle2,
  RotateCcw,
  Users,
} from "lucide-react";
import { usePortalRole } from "@/components/PortalChrome";
import { STAFF_MEMBERS } from "../../components/Sidebar";

type RoleKey = "bas_direktor" | "layihe_rehberi" | "koordinator" | "emekdas";

interface StaffMemberLike {
  id: string;
  name: string;
  roleLabel?: string;
  role?: RoleKey;
  roleKey?: RoleKey;
}

interface PortalRoleContextLike {
  role?: RoleKey;
  selectedStaff?: StaffMemberLike | null;
  setRole?: (role: RoleKey) => void;
  setSelectedStaff?: (staff: StaffMemberLike) => void;
}

interface RolePermissionRow {
  roleKey: RoleKey;
  roleTitle: string;
  description: string;
  canManageRbac: boolean;
  canApproveRequests: boolean;
  canExportCsv: boolean;
  canEditBroadcast: boolean;
}

const ROLE_PERMISSIONS: RolePermissionRow[] = [
  {
    roleKey: "bas_direktor",
    roleTitle: "Baş direktor / Rəhbərlik",
    description:
      "Bütün modullara, RBAC parametrlərinə və təsdiq axınına tam nəzarət.",
    canManageRbac: true,
    canApproveRequests: true,
    canExportCsv: true,
    canEditBroadcast: true,
  },
  {
    roleKey: "layihe_rehberi",
    roleTitle: "Layihə rəhbəri",
    description:
      "Layihələr, çəkilişlər, tərəfdaş bazası və sorğuların koordinasiyası.",
    canManageRbac: false,
    canApproveRequests: true,
    canExportCsv: true,
    canEditBroadcast: true,
  },
  {
    roleKey: "koordinator",
    roleTitle: "Koordinator",
    description:
      "Tapşırıqlar, təqvim, davamiyyət və gündəlik hesabatların idarə olunması.",
    canManageRbac: false,
    canApproveRequests: false,
    canExportCsv: true,
    canEditBroadcast: false,
  },
  {
    roleKey: "emekdas",
    roleTitle: "Əməkdaş",
    description:
      "Şəxsi hesabatlar, tapşırıqlar, qeydlər və daxili mesajlaşma.",
    canManageRbac: false,
    canApproveRequests: false,
    canExportCsv: false,
    canEditBroadcast: false,
  },
];

function extractMemberRole(member: StaffMemberLike): RoleKey | undefined {
  return member.role ?? member.roleKey;
}

export default function SettingsRbacPage() {
  const roleContext = usePortalRole() as unknown as PortalRoleContextLike;
  const staffList = STAFF_MEMBERS as unknown as StaffMemberLike[];

  const [localRole, setLocalRole] = useState<RoleKey>("bas_direktor");
  const [localStaffId, setLocalStaffId] = useState<string>(
    roleContext.selectedStaff?.id ?? staffList[0]?.id ?? "staff-1"
  );

  const [portalTitle, setPortalTitle] = useState("BİZNES TV · BTV-SRS v3.0");
  const [defaultTimezone, setDefaultTimezone] = useState(
    "Asia/Baku (UTC+04:00)"
  );
  const [requireApprovalNote, setRequireApprovalNote] = useState(true);
  const [autoCsvBom, setAutoCsvBom] = useState(true);
  const [savedToast, setSavedToast] = useState<string | null>(null);

  const activeStaffId = roleContext.selectedStaff?.id ?? localStaffId;

  const activeRoleKey: RoleKey = useMemo(() => {
    if (roleContext.role) return roleContext.role;
    const fromSelected = roleContext.selectedStaff
      ? extractMemberRole(roleContext.selectedStaff)
      : undefined;
    if (fromSelected) return fromSelected;
    return localRole;
  }, [roleContext.role, roleContext.selectedStaff, localRole]);

  const activeRoleInfo = useMemo(() => {
    return (
      ROLE_PERMISSIONS.find((r) => r.roleKey === activeRoleKey) ??
      ROLE_PERMISSIONS[0]
    );
  }, [activeRoleKey]);

  const handleSelectMember = (member: StaffMemberLike) => {
    setLocalStaffId(member.id);
    roleContext.setSelectedStaff?.(member);

    const memberRole = extractMemberRole(member);
    if (memberRole) {
      setLocalRole(memberRole);
      roleContext.setRole?.(memberRole);
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedToast("Portal parametrləri bu sessiya üçün yadda saxlanıldı.");
    setTimeout(() => setSavedToast(null), 3500);
  };

  const handleResetDefaults = () => {
    setPortalTitle("BİZNES TV · BTV-SRS v3.0");
    setDefaultTimezone("Asia/Baku (UTC+04:00)");
    setRequireApprovalNote(true);
    setAutoCsvBom(true);

    const first = staffList[0];
    if (first) {
      handleSelectMember(first);
    }
    setLocalRole("bas_direktor");
    roleContext.setRole?.("bas_direktor");

    setSavedToast("Standart parametrlər bərpa edildi.");
    setTimeout(() => setSavedToast(null), 3500);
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
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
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
            <Settings size={19} color="#38bdf8" />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
              Parametrlər və RBAC
            </h1>
            <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#94a3b8" }}>
              BTV-SRS v3.0 · Sistem sazlamaları, aktiv əməkdaş seçimi və rol
              səlahiyyətləri
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleResetDefaults}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            padding: "8px 12px",
            borderRadius: "9px",
            border: "1px solid rgba(148, 197, 255, 0.25)",
            backgroundColor: "rgba(6, 17, 36, 0.9)",
            color: "#e2e8f0",
            fontSize: "12px",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          <RotateCcw size={14} />
          <span>Standartlara qaytar</span>
        </button>
      </div>

      {savedToast && (
        <div
          style={{
            padding: "11px 16px",
            borderRadius: "10px",
            backgroundColor: "rgba(16, 185, 129, 0.16)",
            border: "1px solid rgba(16, 185, 129, 0.4)",
            color: "#6ee7b7",
            fontSize: "12.5px",
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <CheckCircle2 size={16} />
          <span>{savedToast}</span>
        </div>
      )}

      {/* Aktiv Rol və Əməkdaş Seçimi */}
      <div
        style={{
          padding: "16px 18px",
          borderRadius: "12px",
          backgroundColor: "rgba(10, 25, 52, 0.85)",
          border: "1px solid rgba(148, 197, 255, 0.16)",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <Users size={16} color="#38bdf8" />
          <strong style={{ fontSize: "14px" }}>Aktiv Sessiya İstifadəçisi</strong>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "10px",
          }}
        >
          {staffList.map((member) => {
            const isSelected = activeStaffId === member.id;
            return (
              <button
                key={member.id}
                type="button"
                onClick={() => handleSelectMember(member)}
                style={{
                  textAlign: "left",
                  padding: "12px 14px",
                  borderRadius: "10px",
                  backgroundColor: isSelected
                    ? "rgba(37, 99, 235, 0.25)"
                    : "#040e20",
                  border: isSelected
                    ? "1px solid rgba(96, 165, 250, 0.7)"
                    : "1px solid rgba(148, 197, 255, 0.18)",
                  color: "#f8fafc",
                  cursor: "pointer",
                }}
              >
                <div style={{ fontSize: "13.5px", fontWeight: 700 }}>
                  {member.name}
                </div>
                <div
                  style={{
                    fontSize: "11.5px",
                    color: "#93c5fd",
                    marginTop: "2px",
                  }}
                >
                  {member.roleLabel ?? "Əməkdaş"}
                </div>
              </button>
            );
          })}
        </div>

        <div style={{ fontSize: "12px", color: "#cbd5e1" }}>
          Cari rol:{" "}
          <strong style={{ color: "#38bdf8" }}>
            {activeRoleInfo.roleTitle}
          </strong>{" "}
          — {activeRoleInfo.description}
        </div>
      </div>

      {/* Ümumi Parametrlər Formu */}
      <form
        onSubmit={handleSaveSettings}
        style={{
          padding: "16px 18px",
          borderRadius: "12px",
          backgroundColor: "rgba(10, 25, 52, 0.85)",
          border: "1px solid rgba(148, 197, 255, 0.16)",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "12px",
          }}
        >
          <label
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "5px",
              fontSize: "12px",
              color: "#94a3b8",
            }}
          >
            Portal Adı
            <input
              type="text"
              value={portalTitle}
              onChange={(e) => setPortalTitle(e.target.value)}
              style={{
                borderRadius: "8px",
                border: "1px solid rgba(148, 197, 255, 0.2)",
                backgroundColor: "#040e20",
                color: "#ffffff",
                padding: "8px 10px",
                fontSize: "12.5px",
              }}
            />
          </label>

          <label
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "5px",
              fontSize: "12px",
              color: "#94a3b8",
            }}
          >
            Saat Qurşağı
            <input
              type="text"
              value={defaultTimezone}
              onChange={(e) => setDefaultTimezone(e.target.value)}
              style={{
                borderRadius: "8px",
                border: "1px solid rgba(148, 197, 255, 0.2)",
                backgroundColor: "#040e20",
                color: "#ffffff",
                padding: "8px 10px",
                fontSize: "12.5px",
              }}
            />
          </label>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "18px",
            fontSize: "12.5px",
          }}
        >
          <label
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "7px",
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              checked={requireApprovalNote}
              onChange={(e) => setRequireApprovalNote(e.target.checked)}
            />
            <span>Sorğu təsdiqində qeyd tələb et</span>
          </label>

          <label
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "7px",
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              checked={autoCsvBom}
              onChange={(e) => setAutoCsvBom(e.target.checked)}
            />
            <span>CSV ixracında UTF-8 BOM aktiv olsun</span>
          </label>
        </div>

        <div>
          <button
            type="submit"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "9px 16px",
              borderRadius: "9px",
              border: "none",
              backgroundColor: "#2563eb",
              color: "#ffffff",
              fontSize: "12.5px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <CheckCircle2 size={15} />
            <span>Parametrləri saxla</span>
          </button>
        </div>
      </form>

      {/* Rol Matrisi */}
      <div
        style={{
          padding: "16px 18px",
          borderRadius: "12px",
          backgroundColor: "rgba(10, 25, 52, 0.85)",
          border: "1px solid rgba(148, 197, 255, 0.16)",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <Shield size={16} color="#38bdf8" />
          <strong style={{ fontSize: "14px" }}>RBAC Səlahiyyət Cədvəli</strong>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "12.5px",
            }}
          >
            <thead>
              <tr
                style={{
                  borderBottom: "1px solid rgba(148, 197, 255, 0.16)",
                  color: "#94a3b8",
                }}
              >
                <th style={{ textAlign: "left", padding: "8px 10px" }}>Rol</th>
                <th style={{ textAlign: "center", padding: "8px 10px" }}>
                  RBAC
                </th>
                <th style={{ textAlign: "center", padding: "8px 10px" }}>
                  Təsdiq
                </th>
                <th style={{ textAlign: "center", padding: "8px 10px" }}>
                  CSV İxrac
                </th>
                <th style={{ textAlign: "center", padding: "8px 10px" }}>
                  Efir / Yayım
                </th>
              </tr>
            </thead>
            <tbody>
              {ROLE_PERMISSIONS.map((row) => (
                <tr
                  key={row.roleKey}
                  style={{
                    borderBottom: "1px solid rgba(148, 197, 255, 0.08)",
                    backgroundColor:
                      row.roleKey === activeRoleKey
                        ? "rgba(56, 189, 248, 0.08)"
                        : "transparent",
                  }}
                >
                  <td style={{ padding: "10px", fontWeight: 600 }}>
                    {row.roleTitle}
                  </td>
                  <td style={{ padding: "10px", textAlign: "center" }}>
                    {row.canManageRbac ? "Tam" : "—"}
                  </td>
                  <td style={{ padding: "10px", textAlign: "center" }}>
                    {row.canApproveRequests ? "Bəli" : "Xeyr"}
                  </td>
                  <td style={{ padding: "10px", textAlign: "center" }}>
                    {row.canExportCsv ? "Bəli" : "Xeyr"}
                  </td>
                  <td style={{ padding: "10px", textAlign: "center" }}>
                    {row.canEditBroadcast ? "Bəli" : "Oxumaq"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
