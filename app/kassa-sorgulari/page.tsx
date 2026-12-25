"use client";

import React, { useMemo, useState } from "react";
import {
  Wallet,
  Plus,
  Search,
  CheckCircle2,
  XCircle,
  Trash2,
} from "lucide-react";
import { usePortalRole } from "@/components/PortalChrome";
import { STAFF_MEMBERS } from "../../components/Sidebar";

type CashRequestCategory =
  | "Yayım & Şəbəkə"
  | "Çəkiliş & Sahə"
  | "Ofis & Təsərrüfat"
  | "Avans / Tədbir";

type CashRequestStatus = "Gözləmədə" | "Təsdiqləndi" | "İmtina edildi";

interface CashRequestItem {
  id: string;
  title: string;
  amountAzn: number;
  category: CashRequestCategory;
  requesterName: string;
  requestDate: string;
  purpose: string;
  status: CashRequestStatus;
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function cashBadgeStyle(status: CashRequestStatus): React.CSSProperties {
  switch (status) {
    case "Təsdiqləndi":
      return {
        backgroundColor: "rgba(16, 185, 129, 0.16)",
        color: "#6ee7b7",
        border: "1px solid rgba(16, 185, 129, 0.35)",
      };
    case "İmtina edildi":
      return {
        backgroundColor: "rgba(239, 68, 68, 0.16)",
        color: "#fca5a5",
        border: "1px solid rgba(239, 68, 68, 0.35)",
      };
    default:
      return {
        backgroundColor: "rgba(245, 158, 11, 0.16)",
        color: "#fcd34d",
        border: "1px solid rgba(245, 158, 11, 0.35)",
      };
  }
}

const INITIAL_CASH_REQUESTS: CashRequestItem[] = [
  {
    id: "KSS-101",
    title: "Studiyanın SRT/RTMP Bağlantısı və Kabel Ehtiyatları",
    amountAzn: 145,
    category: "Yayım & Şəbəkə",
    requesterName: STAFF_MEMBERS[0]?.name || "Mətin Abışov",
    requestDate: todayIso(),
    purpose: "Efir xəttinin kəsintisiz işləməsi üçün ehtiyat naqil və adapter təminatı.",
    status: "Təsdiqləndi",
  },
  {
    id: "KSS-102",
    title: "Sahə Çəkilişi və Reportaj Nəqliyyat Xərci",
    amountAzn: 85,
    category: "Çəkiliş & Sahə",
    requesterName: STAFF_MEMBERS[1]?.name || "Nigar Ələsgərova",
    requestDate: todayIso(),
    purpose: "Tərəfdaş qurum çəkilişi və materialların operativ çatdırılması.",
    status: "Gözləmədə",
  },
];

export default function CashRequestsPage() {
  const { selectedStaff } = usePortalRole();
  const [requests, setRequests] =
    useState<CashRequestItem[]>(INITIAL_CASH_REQUESTS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const [title, setTitle] = useState("");
  const [amountAzn, setAmountAzn] = useState("50");
  const [category, setCategory] =
    useState<CashRequestCategory>("Yayım & Şəbəkə");
  const [requesterName, setRequesterName] = useState(
    selectedStaff?.name || "Mətin Abışov"
  );
  const [requestDate, setRequestDate] = useState(todayIso());
  const [purpose, setPurpose] = useState("");

  const stats = useMemo(() => {
    const approvedSum = requests
      .filter((r) => r.status === "Təsdiqləndi")
      .reduce((acc, r) => acc + r.amountAzn, 0);
    const pendingSum = requests
      .filter((r) => r.status === "Gözləmədə")
      .reduce((acc, r) => acc + r.amountAzn, 0);

    return {
      totalCount: requests.length,
      approvedCount: requests.filter((r) => r.status === "Təsdiqləndi").length,
      approvedSum,
      pendingSum,
    };
  }, [requests]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return requests.filter((r) => {
      if (statusFilter !== "ALL" && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.id.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.requesterName.toLowerCase().includes(q) ||
        r.purpose.toLowerCase().includes(q) ||
        String(r.amountAzn).includes(q)
      );
    });
  }, [requests, search, statusFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amountAzn);
    if (!title.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      return;
    }

    setRequests((prev) => [
      {
        id: `KSS-${Math.floor(200 + Math.random() * 799)}`,
        title: title.trim(),
        amountAzn: numericAmount,
        category,
        requesterName: requesterName || selectedStaff?.name || "Mətin Abışov",
        requestDate: requestDate || todayIso(),
        purpose: purpose.trim() || "Xidməti xərc sorğusu.",
        status: "Gözləmədə",
      },
      ...prev,
    ]);

    setTitle("");
    setAmountAzn("50");
    setPurpose("");
  };

  const handleStatusChange = (id: string, status: CashRequestStatus) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r))
    );
  };

  const handleDelete = (id: string) => {
    setRequests((prev) => prev.filter((r) => r.id !== id));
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
          <Wallet size={19} color="#38bdf8" />
        </div>
        <div>
          <h1 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
            Kassa Sorğuları
          </h1>
          <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#94a3b8" }}>
            BTV-SRS v3.0 · Xidməti xərc sorğuları, məbləğ nəzarəti və təsdiq statusu
          </p>
        </div>
      </div>

      {/* Statistika */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Ümumi Sorğu</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#38bdf8",
              marginTop: "4px",
            }}
          >
            {stats.totalCount}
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Təsdiqlənmiş Məbləğ</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#6ee7b7",
              marginTop: "4px",
            }}
          >
            {stats.approvedSum} AZN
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Gözləyən Məbləğ</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#fcd34d",
              marginTop: "4px",
            }}
          >
            {stats.pendingSum} AZN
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Təsdiq Sayı</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#a5b4fc",
              marginTop: "4px",
            }}
          >
            {stats.approvedCount}
          </div>
        </div>
      </div>

      {/* Yeni kassa sorğusu formu */}
      <form
        onSubmit={handleCreate}
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(155px, 1fr))",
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
          placeholder="Xərc / Sorğu adı *"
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
          type="number"
          min="1"
          step="0.01"
          value={amountAzn}
          onChange={(e) => setAmountAzn(e.target.value)}
          placeholder="Məbləğ (AZN) *"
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
          onChange={(e) => setCategory(e.target.value as CashRequestCategory)}
          style={{
            borderRadius: "8px",
            border: "1px solid rgba(148, 197, 255, 0.2)",
            backgroundColor: "#040e20",
            color: "#ffffff",
            padding: "8px 10px",
            fontSize: "12.5px",
          }}
        >
          <option value="Yayım & Şəbəkə">Yayım & Şəbəkə</option>
          <option value="Çəkiliş & Sahə">Çəkiliş & Sahə</option>
          <option value="Ofis & Təsərrüfat">Ofis & Təsərrüfat</option>
          <option value="Avans / Tədbir">Avans / Tədbir</option>
        </select>

        <select
          value={requesterName}
          onChange={(e) => setRequesterName(e.target.value)}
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
          type="date"
          value={requestDate}
          onChange={(e) => setRequestDate(e.target.value)}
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
          value={purpose}
          onChange={(e) => setPurpose(e.target.value)}
          placeholder="Təyinat və əsaslandırma"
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
          <span>Sorğu yarat</span>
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
            placeholder="Başlıq, kateqoriya, müraciətçi, məbləğ və ya təyinat üzrə axtar..."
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
          <option value="Gözləmədə">Gözləmədə</option>
          <option value="Təsdiqləndi">Təsdiqləndi</option>
          <option value="İmtina edildi">İmtina edildi</option>
        </select>
      </div>

      {/* Sorğular siyahısı */}
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {filtered.map((req) => (
          <div
            key={req.id}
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
                  {req.id} · {req.category} · {req.requestDate}
                </span>
                <span
                  style={{
                    ...cashBadgeStyle(req.status),
                    fontSize: "11.5px",
                    fontWeight: 600,
                    padding: "2px 9px",
                    borderRadius: "999px",
                  }}
                >
                  {req.status}
                </span>
                <span
                  style={{
                    fontSize: "13px",
                    fontWeight: 800,
                    color: "#6ee7b7",
                  }}
                >
                  {req.amountAzn} AZN
                </span>
              </div>

              <div style={{ fontSize: "15px", fontWeight: 700, marginTop: "2px" }}>
                {req.title}
              </div>

              <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                Müraciətçi: <strong style={{ color: "#e2e8f0" }}>{req.requesterName}</strong>
              </div>

              <div style={{ fontSize: "12.5px", color: "#cbd5e1", marginTop: "2px" }}>
                {req.purpose}
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              <button
                type="button"
                onClick={() => handleStatusChange(req.id, "Təsdiqləndi")}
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
                <span>Təsdiqlə</span>
              </button>

              <button
                type="button"
                onClick={() => handleStatusChange(req.id, "İmtina edildi")}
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
                <XCircle size={14} />
                <span>İmtina</span>
              </button>

              <button
                type="button"
                onClick={() => handleDelete(req.id)}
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
