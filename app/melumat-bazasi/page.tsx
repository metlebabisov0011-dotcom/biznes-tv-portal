"use client";

import React, { useMemo, useState } from "react";
import {
  BookOpen,
  Plus,
  Search,
  CheckCircle2,
  FileText,
  Trash2,
} from "lucide-react";
import { usePortalRole } from "@/components/PortalChrome";
import { STAFF_MEMBERS } from "../../components/Sidebar";

type KbCategory =
  | "Yayım & vMix"
  | "Şəbəkə & Təhlükəsizlik"
  | "Prosedur & Qaydalar"
  | "Kontent & Arxiv";

type KbStatus = "Aktuallıdır" | "Yenilənir";

interface KnowledgeArticle {
  id: string;
  title: string;
  category: KbCategory;
  authorName: string;
  updatedAt: string;
  summary: string;
  stepsOrBody: string;
  status: KbStatus;
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

const INITIAL_ARTICLES: KnowledgeArticle[] = [
  {
    id: "KB-101",
    title: "vMix Canlı Yayım və SRT / RTMP Ehtiyat Keçid Qaydası",
    category: "Yayım & vMix",
    authorName: STAFF_MEMBERS[0]?.name || "Mətin Abışov",
    updatedAt: todayIso(),
    summary: "Efir zamanı əsas və rezerv yayım axınlarının nəzarətdə saxlanılması.",
    stepsOrBody:
      "1. Efirdən əvvəl SRT və RTMP axınlarının bitreyting və paket itkisini yoxla. 2. Səs və kadr sinxronluğunu nəzarətdə saxla. 3. Ehtiyat çıxışın hazır olduğundan əmin ol.",
    status: "Aktuallıdır",
  },
  {
    id: "KB-102",
    title: "Çəkiliş və Reportaj Materiallarının Qəbul və Qeydiyyat Standartı",
    category: "Kontent & Arxiv",
    authorName: STAFF_MEMBERS[1]?.name || "Nigar Ələsgərova",
    updatedAt: todayIso(),
    summary: "Sahə çəkilişlərindən sonra faylların adlandırılması və ötürülməsi.",
    stepsOrBody:
      "1. Çəkiliş tarixi və layihə adını qeyd et. 2. Montaj və efir üçün lazım olan kadrları seç. 3. Yekun vəziyyəti gündəlik hesabat və çəkiliş siyahısında qeyd et.",
    status: "Aktuallıdır",
  },
];

export default function KnowledgeBasePage() {
  const { selectedStaff } = usePortalRole();
  const [articles, setArticles] = useState<KnowledgeArticle[]>(INITIAL_ARTICLES);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<KbCategory>("Yayım & vMix");
  const [authorName, setAuthorName] = useState(
    selectedStaff?.name || "Mətin Abışov"
  );
  const [summary, setSummary] = useState("");
  const [stepsOrBody, setStepsOrBody] = useState("");

  const stats = useMemo(() => {
    return {
      total: articles.length,
      current: articles.filter((a) => a.status === "Aktuallıdır").length,
      updating: articles.filter((a) => a.status === "Yenilənir").length,
    };
  }, [articles]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return articles.filter((a) => {
      if (categoryFilter !== "ALL" && a.category !== categoryFilter)
        return false;
      if (!q) return true;
      return (
        a.id.toLowerCase().includes(q) ||
        a.title.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.authorName.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.stepsOrBody.toLowerCase().includes(q)
      );
    });
  }, [articles, search, categoryFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !stepsOrBody.trim()) return;

    setArticles((prev) => [
      {
        id: `KB-${Math.floor(200 + Math.random() * 799)}`,
        title: title.trim(),
        category,
        authorName: authorName || selectedStaff?.name || "Mətin Abışov",
        updatedAt: todayIso(),
        summary: summary.trim() || "Daxili təlimat və məlumat qeydi.",
        stepsOrBody: stepsOrBody.trim(),
        status: "Aktuallıdır",
      },
      ...prev,
    ]);

    setTitle("");
    setSummary("");
    setStepsOrBody("");
  };

  const handleStatusChange = (id: string, status: KbStatus) => {
    setArticles((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status, updatedAt: todayIso() } : a))
    );
  };

  const handleDelete = (id: string) => {
    setArticles((prev) => prev.filter((a) => a.id !== id));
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
          <BookOpen size={19} color="#38bdf8" />
        </div>
        <div>
          <h1 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
            Məlumat Bazası
          </h1>
          <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#94a3b8" }}>
            BTV-SRS v3.0 · Daxili təlimatlar, texniki qaydalar və iş standartları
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Ümumi Material</div>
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Aktuallıdır</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#6ee7b7",
              marginTop: "4px",
            }}
          >
            {stats.current}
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
          <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>Yenilənir</div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#fcd34d",
              marginTop: "4px",
            }}
          >
            {stats.updating}
          </div>
        </div>
      </div>

      {/* Yeni məlumat qeydi formu */}
      <form
        onSubmit={handleCreate}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "10px",
          padding: "14px 16px",
          borderRadius: "12px",
          backgroundColor: "rgba(10, 25, 52, 0.75)",
          border: "1px solid rgba(148, 197, 255, 0.14)",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
            gap: "10px",
          }}
        >
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Təlimat / Məqalə başlığı *"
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
            onChange={(e) => setCategory(e.target.value as KbCategory)}
            style={{
              borderRadius: "8px",
              border: "1px solid rgba(148, 197, 255, 0.2)",
              backgroundColor: "#040e20",
              color: "#ffffff",
              padding: "8px 10px",
              fontSize: "12.5px",
            }}
          >
            <option value="Yayım & vMix">Yayım & vMix</option>
            <option value="Şəbəkə & Təhlükəsizlik">Şəbəkə & Təhlükəsizlik</option>
            <option value="Prosedur & Qaydalar">Prosedur & Qaydalar</option>
            <option value="Kontent & Arxiv">Kontent & Arxiv</option>
          </select>

          <select
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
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
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Qısa xülasə"
            style={{
              borderRadius: "8px",
              border: "1px solid rgba(148, 197, 255, 0.2)",
              backgroundColor: "#040e20",
              color: "#ffffff",
              padding: "8px 10px",
              fontSize: "12.5px",
            }}
          />
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
          <input
            type="text"
            value={stepsOrBody}
            onChange={(e) => setStepsOrBody(e.target.value)}
            placeholder="Addımlar və ətraflı məlumat *"
            style={{
              flex: "1 1 260px",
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
              padding: "8px 14px",
              fontSize: "12.5px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <Plus size={15} />
            <span>Əlavə et</span>
          </button>
        </div>
      </form>

      {/* Axtarış və kateqoriya filtri */}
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
            placeholder="Başlıq, kateqoriya, müəllif və ya təlimat mətni üzrə axtar..."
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
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          style={{
            borderRadius: "9px",
            border: "1px solid rgba(148, 197, 255, 0.2)",
            backgroundColor: "#061124",
            color: "#f8fafc",
            padding: "7px 10px",
            fontSize: "12.5px",
          }}
        >
          <option value="ALL">Bütün kateqoriyalar</option>
          <option value="Yayım & vMix">Yayım & vMix</option>
          <option value="Şəbəkə & Təhlükəsizlik">Şəbəkə & Təhlükəsizlik</option>
          <option value="Prosedur & Qaydalar">Prosedur & Qaydalar</option>
          <option value="Kontent & Arxiv">Kontent & Arxiv</option>
        </select>
      </div>

      {/* Məqalələr siyahısı */}
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {filtered.map((art) => (
          <div
            key={art.id}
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
                  {art.id} · {art.category}
                </span>
                <span
                  style={{
                    fontSize: "11px",
                    fontWeight: 600,
                    padding: "2px 9px",
                    borderRadius: "999px",
                    backgroundColor:
                      art.status === "Aktuallıdır"
                        ? "rgba(16, 185, 129, 0.16)"
                        : "rgba(245, 158, 11, 0.16)",
                    color: art.status === "Aktuallıdır" ? "#6ee7b7" : "#fcd34d",
                    border:
                      art.status === "Aktuallıdır"
                        ? "1px solid rgba(16, 185, 129, 0.35)"
                        : "1px solid rgba(245, 158, 11, 0.35)",
                  }}
                >
                  {art.status}
                </span>
                <span style={{ fontSize: "12px", color: "#94a3b8" }}>
                  Yeniləndi: {art.updatedAt}
                </span>
              </div>

              <div style={{ fontSize: "15px", fontWeight: 700, marginTop: "2px" }}>
                {art.title}
              </div>

              <div style={{ fontSize: "12px", color: "#93c5fd" }}>
                {art.summary} · Müəllif: <strong style={{ color: "#e2e8f0" }}>{art.authorName}</strong>
              </div>

              <div style={{ fontSize: "12.5px", color: "#cbd5e1", marginTop: "2px" }}>
                {art.stepsOrBody}
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              <button
                type="button"
                onClick={() => handleStatusChange(art.id, "Aktuallıdır")}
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
                <span>Aktual</span>
              </button>

              <button
                type="button"
                onClick={() => handleStatusChange(art.id, "Yenilənir")}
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
                <FileText size={14} />
                <span>Yenilənir</span>
              </button>

              <button
                type="button"
                onClick={() => handleDelete(art.id)}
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
