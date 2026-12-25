"use client";

import React, { useMemo, useState } from "react";
import {
  Briefcase,
  Plus,
  Search,
  CheckCircle2,
  PhoneCall,
  Trash2,
} from "lucide-react";
import { usePortalRole } from "@/components/PortalChrome";
import { STAFF_MEMBERS } from "../../components/Sidebar";

type PartnerCategory = "Sponsor" | "Media Tərəfdaş" | "Forum / Qurum" | "Reklam Müştərisi";
type CrmStatus = "Aktiv" | "Danışıqda" | "Təsdiq gözləyir";

interface CrmPartnerItem {
  id: string;
  organization: string;
  contactPerson: string;
  phoneOrEmail: string;
  category: PartnerCategory;
  ownerName: string;
  status: CrmStatus;
  note: string;
}

function crmBadgeStyle(status: CrmStatus): React.CSSProperties {
  switch (status) {
    case "Aktiv":
      return {
        backgroundColor: "rgba(16, 185, 129, 0.16)",
        color: "#6ee7b7",
        border: "1px solid rgba(16, 185, 129, 0.35)",
      };
    case "Danışıqda":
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

const INITIAL_CRM: CrmPartnerItem[] = [
  {
    id: "CRM-101",
    organization: "Beynəlxalq Aqro Biznes Forum",
    contactPerson: "Layihə Koordinasiya Qrupu",
    phoneOrEmail: "info@agrobiznesforum.az",
    category: "Forum / Qurum",
    ownerName: STAFF_MEMBERS[1]?.name || "Nigar Ələsgərova",
    status: "Aktiv",
    note: "Tərəfdaş bazası, media materialları və yayım dəstəyi üzrə daimi əlaqə.",
  },
  {
    id: "CRM-102",
    organization: "Rəqəmsal Yayım və Media Tərəfdaşı",
    contactPerson: "Texniki Əlaqə Şöbəsi",
    phoneOrEmail: "+994 12 000 00 00",
    category: "Media Tərəfdaş",
    ownerName: STAFF_MEMBERS[0]?.name || "Mətin Abışov",
    status: "Danışıqda",
    note: "SRT/RTMP axın keyfiyyəti və paylaşım qrafikləri razılaşdırılır.",
  },
];

export default function CrmPartnersPage() {
  const { selectedStaff } = usePortalRole();
  const [partners, setPartners] = useState<CrmPartnerItem[]>(INITIAL_CRM);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const [organization, setOrganization] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [phoneOrEmail, setPhoneOrEmail] = useState("");
  const [category, setCategory] = useState<PartnerCategory>("Sponsor");
  const [ownerName, setOwnerName] = useState(
    selectedStaff?.name || "Nigar Ələsgərova"
  );
  const [note, setNote] = useState("");

  const stats = useMemo(() => {
    return {
      total: partners.length,
      active: partners.filter((p) => p.status === "Aktiv").length,
      negotiating: partners.filter((p) => p.status === "Danışıqda").length,
      pending: partners.filter((p) => p.status === "Təsdiq gözləyir").length,
    };
  }, [partners]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return partners.filter((p) => {
      if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.id.toLowerCase().includes(q) ||
        p.organization.toLowerCase().includes(q) ||
        p.contactPerson.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.ownerName.toLowerCase().includes(q) ||
        p.note.toLowerCase().includes(q)
      );
    });
  }, [partners, search, statusFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!organization.trim()) return;

    setPartners((prev) => [
      {
        id: `CRM-${Math.floor(200 + Math.random() * 799)}`,
        organization: organization.trim(),
        contactPerson: contactPerson.trim() || "Əlaqəli şəxs",
        phoneOrEmail: phoneOrEmail.trim() || "Qeyd edilməyib",
        category,
        ownerName: ownerName || selectedStaff?.name || "Nigar Ələsgərova",
        status: "Danışıqda",
        note: note.trim() || "Yeni əlaqə qeydi əlavə edildi.",
      },
      ...prev,
    ]);

    setOrganization("");
    setContactPerson("");
    setPhoneOrEmail("");
    setNote("");
  };

  const handleStatusChange = (id: string, status: CrmStatus) => {
    setPartners((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status } : p))
    );
  };

  const handleDelete = (id: string) => {
    setPartners((prev) => prev.filter((p) => p.id !== id));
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
          <Briefcase size={19} color="#38bdf8" />
        </div>
        <div>
          <h1 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
            CRM — Tərəfdaş və Əlaqələr
          </h1>
          <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#94a3b8" }}>
            BTV-SRS v3.0 · Qurumlar, sponsorlar, media tərəfdaşları və danışıq statusu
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Ümumi Qurum</div>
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Aktiv</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#6ee7b7",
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Danışıqda</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#7dd3fc",
              marginTop: "4px",
            }}
          >
            {stats.negotiating}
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Təsdiq Gözləyir</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#fcd34d",
              marginTop: "4px",
            }}
          >
            {stats.pending}
          </div>
        </div>
      </div>

      {/* Yeni tərəfdaş əlavə etmə formu */}
      <form
        onSubmit={handleCreate}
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
          value={organization}
          onChange={(e) => setOrganization(e.target.value)}
          placeholder="Qurum / Tərəfdaş adı *"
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
          value={contactPerson}
          onChange={(e) => setContactPerson(e.target.value)}
          placeholder="Əlaqəli şəxs"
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
          value={phoneOrEmail}
          onChange={(e) => setPhoneOrEmail(e.target.value)}
          placeholder="Telefon və ya e-poçt"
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
          onChange={(e) => setCategory(e.target.value as PartnerCategory)}
          style={{
            borderRadius: "8px",
            border: "1px solid rgba(148, 197, 255, 0.2)",
            backgroundColor: "#040e20",
            color: "#ffffff",
            padding: "8px 10px",
            fontSize: "12.5px",
          }}
        >
          <option value="Sponsor">Sponsor</option>
          <option value="Media Tərəfdaş">Media Tərəfdaş</option>
          <option value="Forum / Qurum">Forum / Qurum</option>
          <option value="Reklam Müştərisi">Reklam Müştərisi</option>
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
            placeholder="Qurum, əlaqəli şəxs, kateqoriya və ya qeyd üzrə axtar..."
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
          <option value="Aktiv">Aktiv</option>
          <option value="Danışıqda">Danışıqda</option>
          <option value="Təsdiq gözləyir">Təsdiq gözləyir</option>
        </select>
      </div>

      {/* CRM siyahısı */}
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {filtered.map((item) => (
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
                  {item.id} · {item.category}
                </span>
                <span
                  style={{
                    ...crmBadgeStyle(item.status),
                    fontSize: "11.5px",
                    fontWeight: 600,
                    padding: "2px 9px",
                    borderRadius: "999px",
                  }}
                >
                  {item.status}
                </span>
              </div>

              <div style={{ fontSize: "15px", fontWeight: 700, marginTop: "2px" }}>
                {item.organization}
              </div>

              <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                Əlaqə: <strong style={{ color: "#e2e8f0" }}>{item.contactPerson}</strong> · {item.phoneOrEmail} · Məsul: {item.ownerName}
              </div>

              <div style={{ fontSize: "12px", color: "#cbd5e1", marginTop: "2px" }}>
                {item.note}
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              <button
                type="button"
                onClick={() => handleStatusChange(item.id, "Danışıqda")}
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
                <PhoneCall size={14} />
                <span>Danışıqda</span>
              </button>

              <button
                type="button"
                onClick={() => handleStatusChange(item.id, "Aktiv")}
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
                <span>Aktiv et</span>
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
        ))}
      </div>
    </div>
  );
}
