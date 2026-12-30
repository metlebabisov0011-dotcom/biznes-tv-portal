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
import {
  DEPARTMENTS,
  ApprovalStage,
  getApprovalStageLabel,
  canActOnApprovalStage,
  nextApprovalStage,
} from "@/lib/permissions";

type CashRequestCategory =
  | "Yayım & Şəbəkə"
  | "Çəkiliş & Sahə"
  | "Ofis & Təsərrüfat"
  | "Avans / Tədbir";

type CashRequestStatus = ApprovalStage | "İmtina edildi";

interface CashRequestItem {
  id: string;
  title: string;
  amountAzn: number;
  category: CashRequestCategory;
  department: string;
  requesterName: string;
  requestDate: string;
  purpose: string;
  status: CashRequestStatus;
}

function cashStatusLabel(status: CashRequestStatus): string {
  if (status === "İmtina edildi") return status;
  return getApprovalStageLabel(status as ApprovalStage);
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function cashBadgeStyle(status: CashRequestStatus): React.CSSProperties {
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

const INITIAL_CASH_REQUESTS: CashRequestItem[] = [
  {
    id: "KSS-101",
    title: "Studiyanın SRT/RTMP Bağlantısı və Kabel Ehtiyatları",
    amountAzn: 145,
    category: "Yayım & Şəbəkə",
    department: DEPARTMENTS[4],
    requesterName: STAFF_MEMBERS[0]?.name || "Mətin Abışov",
    requestDate: todayIso(),
    purpose: "Efir xəttinin kəsintisiz işləməsi üçün ehtiyat naqil və adapter təminatı.",
    status: "APPROVED",
  },
  {
    id: "KSS-102",
    title: "Sahə Çəkilişi və Reportaj Nəqliyyat Xərci",
    amountAzn: 85,
    category: "Çəkiliş & Sahə",
    department: DEPARTMENTS[1],
    requesterName: STAFF_MEMBERS[1]?.name || "Nigar Ələsgərova",
    requestDate: todayIso(),
    purpose: "Tərəfdaş qurum çəkilişi və materialların operativ çatdırılması.",
    status: "PENDING_DEPARTMENT",
  },
];

export default function CashRequestsPage() {
  const { selectedStaff, role, department: myDepartment } = usePortalRole();
  const [requests, setRequests] =
    useState<CashRequestItem[]>(INITIAL_CASH_REQUESTS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const [title, setTitle] = useState("");
  const [amountAzn, setAmountAzn] = useState("50");
  const [category, setCategory] =
    useState<CashRequestCategory>("Yayım & Şəbəkə");
  const [department, setDepartment] = useState<string>(myDepartment || DEPARTMENTS[0]);
  const [requesterName, setRequesterName] = useState(
    selectedStaff?.name || "Mətin Abışov"
  );
  const [requestDate, setRequestDate] = useState(todayIso());
  const [purpose, setPurpose] = useState("");

  const stats = useMemo(() => {
    const approvedSum = requests
      .filter((r) => r.status === "APPROVED")
      .reduce((acc, r) => acc + r.amountAzn, 0);
    const pendingSum = requests
      .filter((r) => r.status !== "APPROVED" && r.status !== "İmtina edildi")
      .reduce((acc, r) => acc + r.amountAzn, 0);

    return {
      totalCount: requests.length,
      approvedCount: requests.filter((r) => r.status === "APPROVED").length,
      approvedSum,
      pendingSum,
    };
  }, [requests]);

  const canDecide = (r: CashRequestItem) =>
    r.status !== "İmtina edildi" &&
    canActOnApprovalStage(role, r.status as ApprovalStage, myDepartment || undefined, r.department);

  const handleApprove = (r: CashRequestItem) => {
    handleStatusChange(r.id, nextApprovalStage(role, r.status as ApprovalStage));
  };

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
        department,
        requesterName: requesterName || selectedStaff?.name || "Mətin Abışov",
        requestDate: requestDate || todayIso(),
        purpose: purpose.trim() || "Xidməti xərc sorğusu.",
        status: "PENDING_DEPARTMENT",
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
          <Wallet size={19} color="#0369a1" />
        </div>
        <div>
          <h1 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
            Kassa Sorğuları
          </h1>
          <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#64748b" }}>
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
            {stats.totalCount}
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
          <div style={{ fontSize: "11.5px", color: "#64748b" }}>Təsdiqlənmiş Məbləğ</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#047857",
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
            backgroundColor: "#ffffff",
            border: "1px solid #e2e8f0",
          }}
        >
          <div style={{ fontSize: "11.5px", color: "#64748b" }}>Gözləyən Məbləğ</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#b45309",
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
            backgroundColor: "#ffffff",
            border: "1px solid #e2e8f0",
          }}
        >
          <div style={{ fontSize: "11.5px", color: "#64748b" }}>Təsdiq Sayı</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#4338ca",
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
          backgroundColor: "#ffffff",
          border: "1px solid #e2e8f0",
        }}
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Xərc / Sorğu adı *"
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
          type="number"
          min="1"
          step="0.01"
          value={amountAzn}
          onChange={(e) => setAmountAzn(e.target.value)}
          placeholder="Məbləğ (AZN) *"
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
          value={category}
          onChange={(e) => setCategory(e.target.value as CashRequestCategory)}
          style={{
            borderRadius: "8px",
            border: "1px solid #e2e8f0",
            backgroundColor: "#ffffff",
            color: "#001a4d",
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
          value={requesterName}
          onChange={(e) => setRequesterName(e.target.value)}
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
          type="date"
          value={requestDate}
          onChange={(e) => setRequestDate(e.target.value)}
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
          value={purpose}
          onChange={(e) => setPurpose(e.target.value)}
          placeholder="Təyinat və əsaslandırma"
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
            placeholder="Başlıq, kateqoriya, müraciətçi, məbləğ və ya təyinat üzrə axtar..."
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

      {/* Sorğular siyahısı */}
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
                  {cashStatusLabel(req.status)}
                </span>
                <span
                  style={{
                    fontSize: "13px",
                    fontWeight: 800,
                    color: "#047857",
                  }}
                >
                  {req.amountAzn} AZN
                </span>
              </div>

              <div style={{ fontSize: "15px", fontWeight: 700, marginTop: "2px" }}>
                {req.title}
              </div>

              <div style={{ fontSize: "12px", color: "#64748b" }}>
                Müraciətçi: <strong style={{ color: "#001a4d" }}>{req.requesterName}</strong> · {req.department}
              </div>

              <div style={{ fontSize: "12.5px", color: "#334155", marginTop: "2px" }}>
                {req.purpose}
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
