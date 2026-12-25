"use client";

import React, { useMemo, useState } from "react";
import {
  Network,
  Search,
  Users,
  Layers,
  UserCheck,
} from "lucide-react";
import { usePortalRole } from "@/components/PortalChrome";
import { STAFF_MEMBERS } from "../../components/Sidebar";

interface OrgUnitMember {
  id: string;
  name: string;
  title: string;
  department: string;
  parentGroup: "Rəhbərlik" | "İstehsal və Layihələr" | "İT və Yayım" | "Əməliyyat və Redaksiya";
  responsibilities: string;
}

const INITIAL_ORG_MEMBERS: OrgUnitMember[] = [
  {
    id: "ORG-01",
    name: STAFF_MEMBERS[0]?.name || "Mətin Abışov",
    title: "İT Rəhbər / Sistem və Yayım İdarəetməsi",
    department: "İT, Server və Yayım Texnologiyaları",
    parentGroup: "İT və Yayım",
    responsibilities:
      "vMix canlı yayım axınları, SRT/RTMP keçidləri, şəbəkə və server infrastrukturu, portal inkişafı.",
  },
  {
    id: "ORG-02",
    name: STAFF_MEMBERS[1]?.name || "Nigar Ələsgərova",
    title: "Direktor / İstehsal və Layihə Rəhbəri",
    department: "İstehsal, Redaksiya və Layihələr",
    parentGroup: "İstehsal və Layihələr",
    responsibilities:
      "Layihələrin idarə olunması, çəkiliş və redaksiya planlaması, tərəfdaş və qurum əlaqələri.",
  },
  {
    id: "ORG-03",
    name: STAFF_MEMBERS[2]?.name || "Əməliyyat Koordinatoru",
    title: "Əməliyyat Koordinatoru",
    department: "Əməliyyat və Koordinasiya",
    parentGroup: "Əməliyyat və Redaksiya",
    responsibilities:
      "Gündəlik iş axınının koordinasiyası, çəkiliş qrafikləri, sorğular və sənəd dövriyyəsinin izlənməsi.",
  },
  {
    id: "ORG-04",
    name: STAFF_MEMBERS[3]?.name || "Portal Əməkdaşı",
    title: "Redaksiya və Kontent Əməkdaşı",
    department: "Kontent, Hesabat və Məlumat Bazası",
    parentGroup: "Əməliyyat və Redaksiya",
    responsibilities:
      "Gündəlik hesabatların hazırlanması, kontent yeniləmələri və daxili məlumat bazasının dəstəyi.",
  },
];

const GROUPS: Array<OrgUnitMember["parentGroup"]> = [
  "İT və Yayım",
  "İstehsal və Layihələr",
  "Əməliyyat və Redaksiya",
];

export default function OrganizationChartPage() {
  const { selectedStaff } = usePortalRole();
  const [members] = useState<OrgUnitMember[]>(INITIAL_ORG_MEMBERS);
  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState<string>("ALL");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      if (groupFilter !== "ALL" && m.parentGroup !== groupFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.title.toLowerCase().includes(q) ||
        m.department.toLowerCase().includes(q) ||
        m.responsibilities.toLowerCase().includes(q)
      );
    });
  }, [members, search, groupFilter]);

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
            <Network size={19} color="#38bdf8" />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
              Orqanoqramma və Struktur
            </h1>
            <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#94a3b8" }}>
              BTV-SRS v3.0 · BİZNES TV şöbələri, rollar və əsas məsuliyyət sahələri
            </p>
          </div>
        </div>

        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            padding: "6px 12px",
            borderRadius: "999px",
            backgroundColor: "rgba(56, 189, 248, 0.12)",
            border: "1px solid rgba(56, 189, 248, 0.3)",
            color: "#7dd3fc",
            fontSize: "12px",
            fontWeight: 600,
          }}
        >
          <UserCheck size={14} />
          <span>Aktiv baxış: {selectedStaff?.name || "Mətin Abışov"}</span>
        </div>
      </div>

      {/* Statistika */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Ümumi Üzv</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#38bdf8",
              marginTop: "4px",
            }}
          >
            {members.length}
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Əsas Qruplar</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#a5b4fc",
              marginTop: "4px",
            }}
          >
            {GROUPS.length}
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>İdarəetmə Modeli</div>
          <div
            style={{
              fontSize: "16px",
              fontWeight: 700,
              color: "#6ee7b7",
              marginTop: "8px",
            }}
          >
            RBAC Aktiv
          </div>
        </div>
      </div>

      {/* Axtarış və qrup filtri */}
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
            placeholder="Ad, vəzifə, şöbə və ya məsuliyyət üzrə axtar..."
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
          value={groupFilter}
          onChange={(e) => setGroupFilter(e.target.value)}
          style={{
            borderRadius: "9px",
            border: "1px solid rgba(148, 197, 255, 0.2)",
            backgroundColor: "#061124",
            color: "#f8fafc",
            padding: "7px 10px",
            fontSize: "12.5px",
          }}
        >
          <option value="ALL">Bütün struktur qrupları</option>
          {GROUPS.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </div>

      {/* Struktur kartları */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: "12px",
        }}
      >
        {filtered.map((member) => {
          const isCurrent = selectedStaff?.name === member.name;

          return (
            <div
              key={member.id}
              style={{
                padding: "16px 18px",
                borderRadius: "14px",
                backgroundColor: "rgba(10, 25, 52, 0.88)",
                border: isCurrent
                  ? "1px solid rgba(56, 189, 248, 0.5)"
                  : "1px solid rgba(148, 197, 255, 0.16)",
                display: "flex",
                flexDirection: "column",
                gap: "8px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "8px",
                }}
              >
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    fontSize: "11px",
                    fontWeight: 700,
                    color: "#38bdf8",
                    backgroundColor: "rgba(56, 189, 248, 0.12)",
                    padding: "3px 8px",
                    borderRadius: "999px",
                  }}
                >
                  <Layers size={12} />
                  <span>{member.parentGroup}</span>
                </span>
                <span style={{ fontSize: "11px", color: "#94a3b8" }}>
                  {member.id}
                </span>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  fontSize: "15.5px",
                  fontWeight: 700,
                }}
              >
                <Users size={16} color="#60a5fa" />
                <span>{member.name}</span>
              </div>

              <div style={{ fontSize: "12.5px", fontWeight: 600, color: "#93c5fd" }}>
                {member.title}
              </div>

              <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                Şöbə: {member.department}
              </div>

              <div
                style={{
                  fontSize: "12px",
                  color: "#cbd5e1",
                  lineHeight: 1.5,
                  marginTop: "2px",
                }}
              >
                {member.responsibilities}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
