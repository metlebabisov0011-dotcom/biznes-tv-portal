"use client";

import React, { useMemo, useState } from "react";
import {
  Package,
  Plus,
  Search,
  CheckCircle2,
  Wrench,
  Trash2,
} from "lucide-react";
import { usePortalRole } from "@/components/PortalChrome";
import { STAFF_MEMBERS } from "../../components/Sidebar";

type InventoryStatus = "Aktiv / İşlək" | "Texniki baxışda" | "Ehtiyatda";
type InventoryCategory =
  | "Yayım & Studiya"
  | "Server & Şəbəkə"
  | "Kompüter & İş yeri"
  | "Kamera & Audio";

interface InventoryItem {
  id: string;
  name: string;
  serialOrCode: string;
  category: InventoryCategory;
  assigneeName: string;
  location: string;
  status: InventoryStatus;
  note: string;
}

function inventoryBadgeStyle(status: InventoryStatus): React.CSSProperties {
  switch (status) {
    case "Aktiv / İşlək":
      return {
        backgroundColor: "rgba(16, 185, 129, 0.16)",
        color: "#6ee7b7",
        border: "1px solid rgba(16, 185, 129, 0.35)",
      };
    case "Texniki baxışda":
      return {
        backgroundColor: "rgba(245, 158, 11, 0.16)",
        color: "#fcd34d",
        border: "1px solid rgba(245, 158, 11, 0.35)",
      };
    default:
      return {
        backgroundColor: "rgba(56, 189, 248, 0.16)",
        color: "#7dd3fc",
        border: "1px solid rgba(56, 189, 248, 0.35)",
      };
  }
}

const INITIAL_INVENTORY: InventoryItem[] = [
  {
    id: "INV-101",
    name: "Efir və Yayım İş Stansiyası (vMix / SRT / RTMP)",
    serialOrCode: "BTV-ST-01",
    category: "Yayım & Studiya",
    assigneeName: STAFF_MEMBERS[0]?.name || "Mətin Abışov",
    location: "BİZNES TV Studiya / Aparat",
    status: "Aktiv / İşlək",
    note: "Canlı yayım axınları və rezerv keçidlər üçün əsas iş stansiyası.",
  },
  {
    id: "INV-102",
    name: "Şəbəkə Marşrutlaşdırıcısı və Giriş Nəzarət Qovşağı",
    serialOrCode: "BTV-NET-04",
    category: "Server & Şəbəkə",
    assigneeName: STAFF_MEMBERS[0]?.name || "Mətin Abışov",
    location: "Server Otağı / Ofis",
    status: "Aktiv / İşlək",
    note: "Şəbəkə trafikinin paylanması, təhlükəsizlik və davamiyyət xətləri.",
  },
  {
    id: "INV-103",
    name: "Sahə Çəkiliş Dəsti və Portativ Kamera",
    serialOrCode: "BTV-CAM-07",
    category: "Kamera & Audio",
    assigneeName: STAFF_MEMBERS[1]?.name || "Nigar Ələsgərova",
    location: "İstehsal / Sahə",
    status: "Ehtiyatda",
    note: "Reportaj və tədbir çəkilişləri üçün hazır saxlanılır.",
  },
];

export default function InventoryPage() {
  const { selectedStaff } = usePortalRole();
  const [items, setItems] = useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const [name, setName] = useState("");
  const [serialOrCode, setSerialOrCode] = useState("");
  const [category, setCategory] = useState<InventoryCategory>("Yayım & Studiya");
  const [assigneeName, setAssigneeName] = useState(
    selectedStaff?.name || "Mətin Abışov"
  );
  const [location, setLocation] = useState("BİZNES TV Ofis");
  const [note, setNote] = useState("");

  const stats = useMemo(() => {
    return {
      total: items.length,
      active: items.filter((i) => i.status === "Aktiv / İşlək").length,
      maintenance: items.filter((i) => i.status === "Texniki baxışda").length,
      reserve: items.filter((i) => i.status === "Ehtiyatda").length,
    };
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((i) => {
      if (statusFilter !== "ALL" && i.status !== statusFilter) return false;
      if (!q) return true;
      return (
        i.id.toLowerCase().includes(q) ||
        i.name.toLowerCase().includes(q) ||
        i.serialOrCode.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q) ||
        i.assigneeName.toLowerCase().includes(q) ||
        i.location.toLowerCase().includes(q)
      );
    });
  }, [items, search, statusFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setItems((prev) => [
      {
        id: `INV-${Math.floor(200 + Math.random() * 799)}`,
        name: name.trim(),
        serialOrCode:
          serialOrCode.trim() || `BTV-${Math.floor(100 + Math.random() * 899)}`,
        category,
        assigneeName: assigneeName || selectedStaff?.name || "Mətin Abışov",
        location: location.trim() || "Ofis",
        status: "Aktiv / İşlək",
        note: note.trim() || "Yeni inventar qeydi əlavə edildi.",
      },
      ...prev,
    ]);

    setName("");
    setSerialOrCode("");
    setNote("");
  };

  const handleStatusChange = (id: string, status: InventoryStatus) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, status } : i))
    );
  };

  const handleDelete = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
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
          <Package size={19} color="#38bdf8" />
        </div>
        <div>
          <h1 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
            İnventar və Avadanlıqlar
          </h1>
          <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#94a3b8" }}>
            BTV-SRS v3.0 · Texnika uçotu, məsul şəxslər və avadanlıqların vəziyyəti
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Ümumi Say</div>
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Aktiv / İşlək</div>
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Texniki Baxışda</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#fcd34d",
              marginTop: "4px",
            }}
          >
            {stats.maintenance}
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Ehtiyatda</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#7dd3fc",
              marginTop: "4px",
            }}
          >
            {stats.reserve}
          </div>
        </div>
      </div>

      {/* Yeni inventar formu */}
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
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Avadanlıq / Texnika adı *"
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
          value={serialOrCode}
          onChange={(e) => setSerialOrCode(e.target.value)}
          placeholder="İnventar kodu (məs. BTV-05)"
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
          onChange={(e) => setCategory(e.target.value as InventoryCategory)}
          style={{
            borderRadius: "8px",
            border: "1px solid rgba(148, 197, 255, 0.2)",
            backgroundColor: "#040e20",
            color: "#ffffff",
            padding: "8px 10px",
            fontSize: "12.5px",
          }}
        >
          <option value="Yayım & Studiya">Yayım & Studiya</option>
          <option value="Server & Şəbəkə">Server & Şəbəkə</option>
          <option value="Kompüter & İş yeri">Kompüter & İş yeri</option>
          <option value="Kamera & Audio">Kamera & Audio</option>
        </select>

        <select
          value={assigneeName}
          onChange={(e) => setAssigneeName(e.target.value)}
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
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Yerləşdiyi məkan"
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
            placeholder="Avadanlıq adı, kod, məsul şəxs və ya məkan üzrə axtar..."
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
          <option value="Aktiv / İşlək">Aktiv / İşlək</option>
          <option value="Texniki baxışda">Texniki baxışda</option>
          <option value="Ehtiyatda">Ehtiyatda</option>
        </select>
      </div>

      {/* İnventar siyahısı */}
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
                  {item.id} · {item.serialOrCode} · {item.category}
                </span>
                <span
                  style={{
                    ...inventoryBadgeStyle(item.status),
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
                {item.name}
              </div>

              <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                Məsul: <strong style={{ color: "#e2e8f0" }}>{item.assigneeName}</strong> · Məkan: {item.location}
              </div>

              <div style={{ fontSize: "12px", color: "#cbd5e1", marginTop: "2px" }}>
                {item.note}
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              <button
                type="button"
                onClick={() => handleStatusChange(item.id, "Aktiv / İşlək")}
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
                <span>İşlək</span>
              </button>

              <button
                type="button"
                onClick={() => handleStatusChange(item.id, "Texniki baxışda")}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  padding: "6px 10px",
                  borderRadius: "8px",
                  border: "1px solid rgba(245, 158, 11, 0.35)",
                  backgroundColor: "rgba(245, 158, 11, 0.14)",
                  color: "#fcd34d",
                  fontSize: "12px",
                  cursor: "pointer",
                }}
              >
                <Wrench size={14} />
                <span>Baxış</span>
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
