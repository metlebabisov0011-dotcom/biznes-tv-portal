"use client";

import React, { useMemo, useState } from "react";
import { FileText, Plus, Search } from "lucide-react";
import { usePortalRole } from "@/components/PortalChrome";

type DocStatus = "Qüvvədədir" | "Yoxlamada" | "Arxiv";

interface DocumentItem {
  id: string;
  title: string;
  docType: string;
  owner: string;
  updatedAt: string;
  status: DocStatus;
}

const INITIAL_DOCS: DocumentItem[] = [
  {
    id: "DOC-01",
    title: "BTV-SRS v3.0 — Portal Texniki və Əməliyyat Reqlamenti",
    docType: "Reqlament",
    owner: "Mətin Abışov",
    updatedAt: "2026-12-17",
    status: "Qüvvədədir",
  },
  {
    id: "DOC-02",
    title: "Çəkiliş və Yayım Təhvil-Təslim Qaydaları",
    docType: "Təlimat",
    owner: "Nigar Ələsgərova",
    updatedAt: "2026-12-15",
    status: "Qüvvədədir",
  },
];

export default function DocumentsPage() {
  const { selectedStaff } = usePortalRole();
  const [docs, setDocs] = useState<DocumentItem[]>(INITIAL_DOCS);
  const [search, setSearch] = useState("");
  const [title, setTitle] = useState("");
  const [docType, setDocType] = useState("Reqlament");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return docs;
    return docs.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.docType.toLowerCase().includes(q) ||
        d.owner.toLowerCase().includes(q)
    );
  }, [docs, search]);

  const handleAddDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const today = new Date().toISOString().slice(0, 10);
    setDocs((prev) => [
      {
        id: `DOC-${Math.floor(10 + Math.random() * 89)}`,
        title: title.trim(),
        docType: docType.trim() || "Sənəd",
        owner: selectedStaff?.name || "Mətin Abışov",
        updatedAt: today,
        status: "Qüvvədədir",
      },
      ...prev,
    ]);
    setTitle("");
  };

  const handleStatusChange = (id: string, status: DocStatus) => {
    setDocs((prev) => prev.map((d) => (d.id === id ? { ...d, status } : d)));
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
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
        <FileText size={20} color="#38bdf8" />
        <div>
          <h1 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
            Sənədlər və Reqlamentlər
          </h1>
          <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#94a3b8" }}>
            Daxili sənədlər, təlimatlar və status nəzarəti
          </p>
        </div>
      </div>

      <form
        onSubmit={handleAddDoc}
        style={{
          display: "flex",
          flexWrap: "wrap",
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
          placeholder="Sənədin adı *"
          style={{
            flex: "1 1 240px",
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
          value={docType}
          onChange={(e) => setDocType(e.target.value)}
          placeholder="Növ (məs. Reqlament)"
          style={{
            width: "180px",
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
          <span>Sənəd əlavə et</span>
        </button>
      </form>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          backgroundColor: "#061124",
          border: "1px solid rgba(148, 197, 255, 0.2)",
          borderRadius: "10px",
          padding: "8px 12px",
        }}
      >
        <Search size={15} color="#94a3b8" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Sənəd adı, növü və ya məsul şəxs üzrə axtar..."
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

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {filtered.map((doc) => (
          <div
            key={doc.id}
            style={{
              padding: "15px 18px",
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
            <div>
              <div style={{ fontSize: "15px", fontWeight: 700 }}>
                {doc.title}{" "}
                <span style={{ fontSize: "12px", color: "#38bdf8" }}>({doc.id})</span>
              </div>
              <div style={{ fontSize: "12px", color: "#94a3b8", marginTop: "3px" }}>
                {doc.docType} · Məsul: {doc.owner} · Yenilənmə: {doc.updatedAt}
              </div>
            </div>

            <select
              value={doc.status}
              onChange={(e) => handleStatusChange(doc.id, e.target.value as DocStatus)}
              style={{
                borderRadius: "8px",
                border: "1px solid rgba(148, 197, 255, 0.22)",
                backgroundColor: "#040e20",
                color: "#ffffff",
                padding: "7px 10px",
                fontSize: "12px",
              }}
            >
              <option value="Qüvvədədir">Qüvvədədir</option>
              <option value="Yoxlamada">Yoxlamada</option>
              <option value="Arxiv">Arxiv</option>
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}
